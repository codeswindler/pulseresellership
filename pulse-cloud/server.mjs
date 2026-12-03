import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { connectDatabase } from "./database.mjs";
import { interests, services, statuses } from "./services.mjs";
import { adminList, escapeHtml, leadDetail, loginPage, manualLead, servicePage } from "./views.mjs";
import { publicFiles } from "./web-assets.mjs";

const derive = promisify(scrypt);
const production = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";
const origin = new URL(process.env.PUBLIC_ORIGIN || "http://127.0.0.1:" + port);
if (origin.href !== origin.origin + "/" || !["http:", "https:"].includes(origin.protocol)
  || origin.username || origin.password || (production && origin.protocol !== "https:")) {
  throw new Error("PUBLIC_ORIGIN must be a site origin. Production requires HTTPS.");
}
if (production && (!["127.0.0.1", "::1"].includes(host) || !process.env.DB_PASSWORD)) {
  throw new Error("Production requires a loopback HOST and a database password.");
}

const user = process.env.ADMIN_USER;
const password = process.env.ADMIN_PASSWORD_HASH;
if (!user || !/^[a-f0-9]{32}:[a-f0-9]{128}$/i.test(password || "")) {
  throw new Error("Set ADMIN_USER and generate ADMIN_PASSWORD_HASH before starting.");
}
const [salt, expected] = password.split(":").map(part => Buffer.from(part, "hex"));
const database = connectDatabase();
const sitePages = new Map(services.map(service => ["/services/" + service.slug, service]));
const homepage = await readFile(new URL("./dist/index.html", import.meta.url), "utf8");
await database.query("SELECT id FROM leads LIMIT 0");

const sessions = new Map();
const limits = new Map();
const sessionSeconds = 8 * 60 * 60;
const cookieName = production ? "__Host-pulse_admin" : "pulse_admin";
const trustProxy = process.env.TRUST_PROXY === "1";
const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, expiry] of sessions) if (expiry <= now) sessions.delete(key);
  for (const [key, bucket] of limits) if (bucket.end <= now) limits.delete(key);
}, 60_000);
cleanup.unref();

function limit(key, count, duration) {
  const now = Date.now();
  let bucket = limits.get(key);
  if (!bucket || bucket.end <= now) {
    if (limits.size >= 20_000 && !limits.has(key)) return false;
    bucket = { hits: 0, end: now + duration };
    limits.set(key, bucket);
  }
  return ++bucket.hits <= count;
}

function clientIp(request) {
  if (trustProxy && typeof request.headers["x-forwarded-for"] === "string") {
    return request.headers["x-forwarded-for"].split(",").at(-1).trim();
  }
  return request.socket.remoteAddress;
}

function respond(response, status, type, body, head = false) {
  response.writeHead(status, { "Content-Type": type, "Content-Length": Buffer.byteLength(body) });
  response.end(head ? undefined : body);
}
const html = (res, code, body, head) => respond(res, code, "text/html; charset=utf-8", body, head);
const plain = (res, code, body, head) => respond(res, code, "text/plain; charset=utf-8", body, head);
const json = (res, code, body) => respond(res, code, "application/json; charset=utf-8", JSON.stringify(body));
function redirect(res, location, status = 303) {
  res.writeHead(status, { Location: location }).end();
}

function headers(response, sensitive) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  if (production) response.setHeader("Strict-Transport-Security", "max-age=31536000");
  if (!production || sensitive) response.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (sensitive) response.setHeader("Cache-Control", "no-store");
}

function sessionToken(req) {
  return req.headers.cookie?.split(";").map(value => value.trim()).find(value => value.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
}

function sessionCookie(token, maxAge) {
  return cookieName + "=" + token + "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + maxAge + (production ? "; Secure" : "");
}

async function readBody(req, format) {
  if (req.headers["content-type"]?.split(";")[0] !== format) {
    throw Object.assign(new Error("Unsupported request format."), { status: 415 });
  }
  const chunks = [];
  let bytes = 0;
  if (Number(req.headers["content-length"]) > 16384) {
    req.resume();
    throw Object.assign(new Error("The submission is too large."), { status: 413 });
  }
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > 16384) {
      req.resume();
      throw Object.assign(new Error("The submission is too large."), { status: 413 });
    }
    chunks.push(chunk);
  }
  const body = Buffer.concat(chunks).toString("utf8");
  if (format !== "application/json") return Object.fromEntries(new URLSearchParams(body));
  try {
    const value = JSON.parse(body);
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    return value;
  } catch {
    throw Object.assign(new Error("The submission is not valid JSON."), { status: 400 });
  }
}

const trimmed = value => typeof value === "string" ? value.trim() : "";

function validateLead(data) {
  const lead = Object.fromEntries(["name", "company", "email", "phone", "interest", "message"]
    .map(key => [key, trimmed(data[key])]));
  let error = "";
  if (!lead.name || lead.name.length > 120) error = "Enter a name up to 120 characters.";
  else if (lead.company.length > 120) error = "Enter a company name up to 120 characters.";
  else if (!lead.email && !lead.phone) error = "Enter an email address or phone number.";
  else if (lead.email && (lead.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email))) error = "Enter a valid email address.";
  else if (lead.phone && (lead.phone.length > 40 || !/^\+?[\d\s().-]+$/.test(lead.phone) || !/^\d{7,15}$/.test(lead.phone.replace(/\D/g, "")))) error = "Enter a valid phone number.";
  else if (!interests.includes(lead.interest)) error = "Choose a service.";
  else if (lead.message.length > 1000) error = "Keep your message under 1,000 characters.";
  return { lead, error };
}

async function insertLead(lead, requestId, source) {
  const [result] = await database.execute(
    `INSERT INTO leads (request_id, full_name, company, email, phone, interest, message, source)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,
    [requestId, lead.name, lead.company, lead.email, lead.phone, lead.interest, lead.message, source],
  );
  return result.insertId;
}

async function serveAdmin(req, res, url) {
  const {pathname, searchParams} = url;
  const token = sessionToken(req);
  const signedIn = Boolean(token && sessions.get(token) > Date.now());
  const get = req.method === "GET" || req.method === "HEAD";
  const head = req.method === "HEAD";
  if (get && pathname === "/admin/login") {
    return signedIn ? redirect(res, "/admin") : html(res, 200, loginPage(), head);
  }
  if (req.method === "POST" && pathname === "/admin/login") {
    if (!limit("login:" + clientIp(req), 8, 15 * 60_000) || !limit("login:global", 60, 15 * 60_000)) {
      return html(res, 429, loginPage("Too many sign-in attempts. Please try again later."));
    }
    const fields = await readBody(req, "application/x-www-form-urlencoded");
    const candidate = fields.password?.slice(0, 512) || "";
    const match = timingSafeEqual(await derive(candidate, salt, 64), expected);
    if (!match || fields.user !== user) return html(res, 401, loginPage("The username or password is incorrect."));
    if (sessions.size >= 5000) return html(res, 503, loginPage("Please try signing in again later."));
    if (token) sessions.delete(token);
    const session = randomBytes(32).toString("base64url");
    sessions.set(session, Date.now() + sessionSeconds * 1000);
    res.setHeader("Set-Cookie", sessionCookie(session, sessionSeconds));
    return redirect(res, "/admin");
  }
  if (!signedIn) return redirect(res, "/admin/login");

  if (req.method === "POST" && pathname === "/admin/logout") {
    sessions.delete(token);
    res.setHeader("Set-Cookie", sessionCookie("", 0));
    return redirect(res, "/admin/login");
  }
  if (get && pathname === "/admin") {
    const search = trimmed(searchParams.get("search")).slice(0, 100);
    const status = statuses.includes(searchParams.get("status")) ? searchParams.get("status") : "";
    const pageNumber = Math.min(2000, Math.max(1, Number.parseInt(searchParams.get("page"), 10) || 1));
    const offset = (pageNumber - 1) * 25;
    const [rows] = await database.execute(
      `SELECT id, full_name, company, interest, status, source, UNIX_TIMESTAMP(created_at) AS created_at_epoch FROM leads
       WHERE (?='' OR status=?) AND (?='' OR LOCATE(?, CONCAT_WS(' ', full_name, company, email, phone))>0)
       ORDER BY id DESC LIMIT 26 OFFSET ${offset}`,
      [status, status, search, search],
    );
    return html(res, 200, adminList({rows: rows.slice(0, 25), search, status, pageNumber, hasMore: rows.length > 25}), head);
  }
  if (pathname === "/admin/leads/new") {
    if (get) return html(res, 200, manualLead(), head);
    if (req.method === "POST") {
      const {lead, error} = validateLead(await readBody(req, "application/x-www-form-urlencoded"));
      if (error) return html(res, 400, manualLead(lead, error));
      const id = await insertLead(lead, randomUUID(), "Admin");
      return redirect(res, "/admin/leads/" + id + "?saved=1");
    }
  }
  const match = pathname.match(/^\/admin\/leads\/([1-9]\d{0,9})$/);
  if (match && (get || req.method === "POST")) {
    const id = Number(match[1]);
    const [[lead]] = await database.execute("SELECT leads.*, UNIX_TIMESTAMP(created_at) AS created_at_epoch FROM leads WHERE id=?", [id]);
    if (!lead) return plain(res, 404, "Lead not found.", head);
    if (get) return html(res, 200, leadDetail(lead, searchParams.get("saved") === "1"), head);
    const fields = await readBody(req, "application/x-www-form-urlencoded");
    const notes = trimmed(fields.notes);
    if (!statuses.includes(fields.status) || notes.length > 4000) {
      return html(res, 400, leadDetail(lead, false, "Choose a valid status and keep notes under 4,000 characters."));
    }
    await database.execute("UPDATE leads SET status=?, notes=? WHERE id=?", [fields.status, notes, id]);
    return redirect(res, "/admin/leads/" + id + "?saved=1");
  }
  return plain(res, 404, "Not found.", head);
}

async function handle(req, res) {
  const url = new URL(req.url, origin);
  const rawPath = url.pathname;
  const pathname = rawPath.length > 1 ? rawPath.replace(/\/+$/, "") : "/";
  const admin = pathname === "/admin" || pathname.startsWith("/admin/");
  const api = pathname.startsWith("/api/");
  const head = req.method === "HEAD";
  headers(res, admin || api);
  if (req.method === "POST" && req.headers.origin !== origin.origin) {
    return api ? json(res, 403, { error: "Please submit the form from the Pulse Cloud website." }) : plain(res, 403, "Request origin is not allowed.");
  }
  if (admin) return serveAdmin(req, res, Object.assign(url, {pathname}));

  if (pathname === "/api/leads" && req.method === "POST") {
    if (!limit("leads:" + clientIp(req), 12, 10 * 60_000) || !limit("leads:global", 300, 10 * 60_000)) {
      return json(res, 429, { error: "Too many attempts. Please try again later." });
    }
    const data = await readBody(req, "application/json");
    if (trimmed(data.website)) return json(res, 400, { error: "We could not accept that submission." });
    const {lead, error} = validateLead(data);
    if (error) return json(res, 400, {error});
    if (typeof data.requestId !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(data.requestId)) {
      return json(res, 400, {error: "Could not identify this submission. Refresh the page and try again."});
    }
    await insertLead(lead, data.requestId, "Website");
    return json(res, 201, { saved: true });
  }
  if (req.method !== "GET" && !head) return plain(res, 405, "Method not allowed.");
  if (pathname === "/healthz") {
    await database.query("SELECT id FROM leads LIMIT 0");
    return plain(res, 200, "ok\n", head);
  }
  if (pathname === "/robots.txt") {
    const rules = production ? `User-agent: *\nDisallow: /admin\nDisallow: /api/\nSitemap: ${origin.origin}/sitemap.xml\n` : "User-agent: *\nDisallow: /\n";
    return plain(res, 200, rules, head);
  }
  if (pathname === "/sitemap.xml") {
    if (!production) return plain(res, 404, "Sitemap is available on production.", head);
    const urls = ["/", ...sitePages.keys()].map(path => "<url><loc>" + escapeHtml(origin.origin + path) + "</loc></url>").join("");
    return respond(res, 200, "application/xml; charset=utf-8", '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls + "</urlset>", head);
  }
  if (pathname === "/index.html") return redirect(res, "/", 308);
  if (pathname === "/favicon.ico") return redirect(res, "/assets/favicon.png", 308);
  if (sitePages.has(pathname)) {
    if (pathname !== rawPath) return redirect(res, pathname, 308);
    return html(res, 200, servicePage(sitePages.get(pathname), production && origin.origin), head);
  }
  if (pathname === "/") {
    const canonical = production ? `<link rel="canonical" href="${escapeHtml(origin.origin)}/"><meta property="og:url" content="${escapeHtml(origin.origin)}/">` : "";
    return html(res, 200, homepage.replace("</head>", canonical + "</head>"), head);
  }
  const asset = publicFiles.get(pathname);
  if (!asset) return plain(res, 404, "Not found.", head);
  const [file, type] = asset;
  res.setHeader("Cache-Control", "public, max-age=300");
  return respond(res, 200, type, await readFile(new URL("./dist/" + file, import.meta.url)), head);
}

const server = createServer({ requestTimeout: 20_000 }, (req, res) => {
  handle(req, res).catch(error => {
    const status = error.status || 503;
    if (!error.status) console.error("Pulse Cloud request failed:", error.code || error.name);
    const message = error.status ? error.message : "This service is temporarily unavailable. Please try again.";
    if (res.headersSent || res.destroyed) return res.end();
    return req.url.startsWith("/api/") ? json(res, status, {error: message}) : plain(res, status, message);
  });
});
server.listen(port, host, () => console.log("Pulse Cloud listening on " + host + ":" + server.address().port));
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => server.close(() => database.end()));
}
