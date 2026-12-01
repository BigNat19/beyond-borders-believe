// A tiny static server for out/, for local checks (Lighthouse, screenshots). It behaves like
// GitHub Pages: /info/ serves out/info/index.html, and a missing page gets out/404.html with a 404.
// Usage: npm run serve [-- --port 4173]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)), "out");
const port = Number(process.argv[process.argv.indexOf("--port") + 1]) || 4173;
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".txt": "text/plain", ".xml": "application/xml", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".ico": "image/x-icon",
};

async function file(p) {
  try { const s = await stat(p); return s.isFile() ? p : s.isDirectory() ? file(join(p, "index.html")) : null; } catch { return null; }
}

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  const found = (await file(join(root, path))) || (await file(join(root, path + ".html")));
  if (!found) {
    res.writeHead(404, { "content-type": types[".html"] });
    return res.end(await readFile(join(root, "404.html")).catch(() => "Not found"));
  }
  // gzip text files, as GitHub Pages does, so local Lighthouse runs see realistic transfer sizes
  const type = types[extname(found)] || "application/octet-stream";
  let body = await readFile(found);
  const headers = { "content-type": type, "cache-control": "no-cache" };
  if (/text|javascript|json|xml|svg/.test(type) && /gzip/.test(req.headers["accept-encoding"] || "")) {
    body = gzipSync(body);
    headers["content-encoding"] = "gzip";
  }
  res.writeHead(200, headers);
  res.end(body);
}).listen(port, "127.0.0.1", () => console.log(`Serving out/ at http://127.0.0.1:${port}/`));
