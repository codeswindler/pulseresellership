import { interests, services, statuses } from "./services.mjs";

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

const e = escapeHtml;
const brand = '<a class="brand" href="/" aria-label="Pulse Cloud home"><img src="/assets/pulse-mark.png" alt="" width="42" height="32"><span>Pulse <span class="brand-accent">Cloud</span></span></a>';

function page({ title, description, canonical, body, nav = "", admin = false }) {
  return `<!doctype html><html lang="en-KE"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${e(title)}</title>
  ${description ? `<meta name="description" content="${e(description)}"><meta property="og:description" content="${e(description)}"><meta property="og:title" content="${e(title)}"><meta property="og:type" content="website">` : ""}
  ${canonical ? `<link rel="canonical" href="${e(canonical)}"><meta property="og:url" content="${e(canonical)}">` : ""}
  <meta name="theme-color" content="#0a213c">
  <link rel="icon" href="/assets/favicon.png" sizes="96x96" type="image/png">
  <link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/secondary.css">
  ${admin ? '<meta name="robots" content="noindex, nofollow">' : ""}
  </head><body class="${admin ? "admin-page" : "service-page"}">
  <header class="header"><div class="wrap header-inner">${brand}${nav}</div></header>
  <main id="main">${body}</main><footer><div class="wrap footer-inner">${brand}<p>Pulse Cloud</p><a href="/#contact">Contact</a></div></footer></body></html>`;
}

export function servicePage(service, origin) {
  const title = service.title + " | Pulse Cloud";
  const enquiry = "/?interest=" + encodeURIComponent(service.interest) + "#contact";
  const external = service.external ? `<a class="button button-outline" href="${e(service.external[1])}" target="_blank" rel="noopener noreferrer">${e(service.external[0])}</a>` : "";
  return page({
    title, description: service.description, canonical: origin && origin + "/services/" + service.slug,
    nav: '<a class="secondary-nav" href="/#solutions">All services</a>',
    body: `<section class="service-intro" itemscope itemtype="https://schema.org/Service"><div class="wrap">
      <p class="eyebrow">Pulse Cloud services</p><h1 itemprop="name">${e(service.title)}</h1><p itemprop="description">${e(service.description)}</p>
      <span itemprop="provider" itemscope itemtype="https://schema.org/Organization"><meta itemprop="name" content="Pulse Cloud"></span>
      <div class="actions"><a class="button button-dark" href="${e(enquiry)}">Enquire about this service</a>${external}</div>
    </div></section>
    <section class="section"><div class="wrap"><h2>What this service covers</h2>
      <div class="service-detail-grid">${service.topics.map(([title, body]) => `<article><h3>${e(title)}</h3><p>${e(body)}</p></article>`).join("")}</div>
      <div class="service-prepare"><h2>What to bring to the conversation</h2><p>${e(service.prepare)}</p><a href="/${e(service.example)}">Explore the service walkthrough</a></div>
    </div></section>
    <section class="section service-more"><div class="wrap"><h2>Explore our other services</h2>
      <ul>${services.filter(other => other !== service).map(other => `<li><a href="/services/${e(other.slug)}">${e(other.title)}</a></li>`).join("")}</ul>
    </div></section>`,
  });
}

function options(items, current = "") {
  return items.map(item => `<option${item === current ? " selected" : ""}>${e(item)}</option>`).join("");
}

function notice(text, error = false) {
  return text ? `<p class="desk-notice${error ? " desk-error" : ""}" role="${error ? "alert" : "status"}">${e(text)}</p>` : "";
}

function adminPage(title, body, signedIn) {
  return page({
    title: title + " | Pulse Cloud Admin",
    body: `<div class="wrap desk">${body}</div>`,
    admin: true,
    nav: signedIn ? '<form action="/admin/logout" method="post"><button class="button button-secondary" type="submit">Sign out</button></form>' : "",
  });
}

export function loginPage(error = "") {
  return adminPage("Sign in", `<section class="desk-panel desk-login">
    <p class="eyebrow">Staff access</p><h1>Lead desk</h1>${notice(error, true)}
    <form method="post" action="/admin/login">
      <label for="user">Username</label><input name="user" id="user" autocomplete="username" required maxlength="120">
      <label for="password">Password</label><input name="password" id="password" type="password" autocomplete="current-password" required maxlength="512">
      <button class="button button-dark" type="submit">Sign in</button>
    </form></section>`, false);
}

export function adminList({ rows, search, status, pageNumber, hasMore }) {
  const changePage = number => "/admin?" + new URLSearchParams({ search, status, page: number });
  return adminPage("Leads", `<div class="desk-heading"><div><p class="eyebrow">Pulse Cloud admin</p><h1>Leads</h1></div><a class="button button-dark" href="/admin/leads/new">Add a lead</a></div>
    <form class="desk-filters" method="get" action="/admin" aria-label="Filter leads">
      <div><label for="search">Search leads</label><input type="search" id="search" name="search" maxlength="100" value="${e(search)}" placeholder="Name, company, email or phone"></div>
      <div><label for="status">Status</label><select id="status" name="status"><option value="">All statuses</option>${options(statuses, status)}</select></div>
      <button class="button button-secondary" type="submit">Filter</button>
    </form>
    ${rows.length ? `<div class="desk-table" role="region" aria-label="Lead results" tabindex="0"><table role="table"><thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Lead</th><th scope="col" role="columnheader">Service</th><th scope="col" role="columnheader">Status</th><th scope="col" role="columnheader">Source</th><th scope="col" role="columnheader">Received (EAT)</th></tr></thead>
    <tbody role="rowgroup">${rows.map(row => `<tr role="row">
      <th class="desk-lead-name" scope="row" role="rowheader"><a href="/admin/leads/${row.id}">${e(row.full_name)}</a>${row.company ? `<small>${e(row.company)}</small>` : ""}</th>
      <td class="desk-lead-service" role="cell">${e(row.interest)}</td>
      <td class="desk-lead-status" role="cell"><span class="desk-status">${e(row.status)}</span></td>
      <td class="desk-lead-source" role="cell"><span class="desk-cell-label" aria-hidden="true">Source</span>${e(row.source)}</td>
      <td class="desk-lead-date" role="cell"><span class="desk-cell-label" aria-hidden="true">Received (EAT)</span>${e(formatDate(row.created_at_epoch))}</td>
    </tr>`).join("")}</tbody></table></div>` : '<p class="desk-empty">No leads match these filters.</p>'}
    <nav class="desk-pages" aria-label="Lead pages">
      ${pageNumber > 1 ? `<a href="${e(changePage(pageNumber - 1))}">Previous page</a>` : ""}
      ${hasMore ? `<a href="${e(changePage(pageNumber + 1))}">Next page</a>` : ""}
    </nav>`, true);
}

const dateTime = new Intl.DateTimeFormat("en-KE", {dateStyle:"medium", timeStyle:"short", timeZone:"Africa/Nairobi"});
function formatDate(value) {
  return dateTime.format(new Date(Number(value) * 1000));
}

export function leadDetail(lead, saved, error = "") {
  return adminPage("Lead " + lead.id, `<a href="/admin">All leads</a>
    <div class="desk-heading"><div><p class="eyebrow">Lead #${lead.id}</p><h1>${e(lead.full_name)}</h1></div><span class="desk-status">${e(lead.status)}</span></div>
    ${notice(saved ? "Lead saved." : "")}${notice(error, true)}
    <div class="desk-detail">
      <section class="desk-panel"><h2>Enquiry</h2><dl>
        ${[["Company",lead.company],["Email",lead.email],["Phone",lead.phone],["Service",lead.interest],
          ["Source",lead.source],["Received (EAT)",formatDate(lead.created_at_epoch)]]
          .map(([name,value]) => `<dt>${e(name)}</dt><dd>${e(value || "Not provided")}</dd>`).join("")}</dl>
        <h3>Message</h3><p class="desk-message">${e(lead.message || "No message provided.")}</p>
      </section>
      <form class="desk-panel" method="post" action="/admin/leads/${lead.id}">
        <h2>Follow-up</h2><label for="lead-status">Status</label><select name="status" id="lead-status">${options(statuses, lead.status)}</select>
        <label for="notes">Internal notes</label><textarea id="notes" name="notes" rows="7" maxlength="4000">${e(lead.notes)}</textarea>
        <button class="button button-dark" type="submit">Save changes</button>
      </form></div>`, true);
}

export function manualLead(values = {}, error = "") {
  const input = (name, label, config = "") => `<div><label for="${name}">${label}</label><input name="${name}" id="${name}" value="${e(values[name])}" ${config}></div>`;
  return adminPage("Add a lead", `<a href="/admin">All leads</a><h1>Add a lead</h1>${notice(error, true)}
    <form class="desk-panel desk-manual" method="post" action="/admin/leads/new">
      <div class="form-row">${input("name","Name",'required maxlength="120"')}${input("company","Company",'maxlength="120"')}</div>
      <p>Enter an email address or phone number for follow-up.</p>
      <div class="form-row">${input("email","Email",'type="email" maxlength="254"')}${input("phone","Phone",'type="tel" maxlength="40"')}</div>
      <label for="interest">Service</label><select name="interest" id="interest" required><option value="">Choose a service</option>${options(interests,values.interest)}</select>
      <label for="message">Enquiry details</label><textarea id="message" name="message" rows="4" maxlength="1000">${e(values.message)}</textarea>
      <button class="button button-dark" type="submit">Create lead</button>
    </form>`, true);
}
