import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { networkInterfaces } from "node:os";

const root = resolve(".");
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || "0.0.0.0";

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8"
};

function requestedPath(url) {
  const parsed = new URL(url, `http://localhost:${port}`);
  const pathname = parsed.pathname === "/" ? "/index.html" : decodeURIComponent(parsed.pathname);
  const fullPath = normalize(join(root, pathname));
  return fullPath.startsWith(root) ? fullPath : join(root, "index.html");
}

const server = createServer(async (req, res) => {
  const filePath = requestedPath(req.url);
  try {
    const body = await readFile(filePath);
    res.writeHead(200, {
      "Content-Type": contentTypes[extname(filePath)] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
});

function localNetworkUrls() {
  return Object.values(networkInterfaces())
    .flat()
    .filter((item) => item && item.family === "IPv4" && !item.internal)
    .map((item) => `http://${item.address}:${port}`);
}

server.listen(port, host, () => {
  console.log("Payer Intelligence Engine is running.");
  console.log(`Local URL:   http://localhost:${port}`);
  for (const url of localNetworkUrls()) {
    console.log(`Network URL: ${url}`);
  }
  console.log("Keep this window open while using the engine.");
});
