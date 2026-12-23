// Serves docs/ to preview the website; its demo needs a server, not file://.
//   pnpm site:serve
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname } from "node:path";

const DOCS = new URL("../docs/", import.meta.url);
const TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

createServer(async (request, response) => {
  const path = new URL(request.url, "http://localhost").pathname.replace(/\/$/, "/index.html");
  try {
    const body = await readFile(new URL(`.${path}`, DOCS));
    response.writeHead(200, { "content-type": TYPES[extname(path)] ?? "text/plain" }).end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
}).listen(8767, "127.0.0.1", () => console.log("http://127.0.0.1:8767/"));
