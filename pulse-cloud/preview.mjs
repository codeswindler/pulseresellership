import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { publicFiles } from "./web-assets.mjs";
import { services } from "./services.mjs";
import { servicePage } from "./views.mjs";

const routes = new Map(publicFiles).set("/index.html", publicFiles.get("/"));

const server = createServer(async (request, response) => {
  if (!["GET", "HEAD"].includes(request.method)) {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  const path = new URL(request.url, "http://localhost").pathname;
  const service = services.find(item => path === "/services/" + item.slug);
  if (service) {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex" });
    response.end(request.method === "HEAD" ? undefined : servicePage(service));
    return;
  }
  const route = routes.get(path);
  if (!route) {
    response.writeHead(404).end("Not found");
    return;
  }
  const [file, type] = route;
  try {
    const contents = await readFile(new URL("./dist/" + file, import.meta.url));
    response.writeHead(200, { "Content-Type": type, "Content-Length": contents.length });
    response.end(request.method === "HEAD" ? undefined : contents);
  } catch (error) {
    console.error(error.message);
    response.writeHead(500).end("Could not read the preview asset");
  }
});

const port = Number(process.env.PULSE_PREVIEW_PORT || 4173);
server.listen(port, "127.0.0.1", () => {
  console.log("Pulse Cloud preview: http://127.0.0.1:" + server.address().port + "/");
});
