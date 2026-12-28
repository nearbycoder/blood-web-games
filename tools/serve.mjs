// Serves dist/ with the MIME types WebAssembly needs. `node serve.mjs [port] [base_path]`
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist", import.meta.url));
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain" };

export function serve(port = 0, base = "") {
  const server = createServer(async (req, res) => {
    let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (base && path.startsWith(`${base}/`)) path = path.slice(base.length);
    else if (base) path = "/outside-base-path";
    if (path.endsWith("/")) path += "index.html";
    try {
      const body = await readFile(join(root, path));
      res.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream" }).end(body);
    } catch {
      res.writeHead(404, { "content-type": types[".html"] }).end(await readFile(join(root, "404.html")).catch(() => "missing"));
    }
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok({ close: () => { server.close(); server.closeAllConnections(); }, url: `http://127.0.0.1:${server.address().port}${base}` })));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await serve(Number(process.argv[2] || 4173), process.argv[3]);
  console.log(url);
}
