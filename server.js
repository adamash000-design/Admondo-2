// Local server: serves the web app, the game builder and the gallery API.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { streamGeneration } from "./lib/generate.js";
import { safeHandleGames } from "./lib/api.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(here, "public");
const PORT = Number(process.env.PORT) || 3000;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 2_000_000) reject(Object.assign(new Error("body too large"), { status: 413 }));
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");

  if (url.pathname === "/api/generate" && req.method === "POST") {
    let body;
    try {
      body = JSON.parse(await readBody(req));
    } catch {
      res.writeHead(400, { "Content-Type": "application/json" }).end(JSON.stringify({ error: "bad request" }));
      return;
    }
    await streamGeneration(body, res);
    return;
  }

  if (url.pathname === "/api/games") {
    let body = null;
    if (req.method === "POST") {
      try {
        body = JSON.parse(await readBody(req));
      } catch {
        body = {};
      }
    }
    const { status, json } = await safeHandleGames(req.method, Object.fromEntries(url.searchParams), body);
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(json));
    return;
  }

  const urlPath = decodeURIComponent(url.pathname);
  const filePath = path.normalize(path.join(PUBLIC_DIR, urlPath === "/" ? "index.html" : urlPath));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403).end();
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      // SPA fallback
      fs.readFile(path.join(PUBLIC_DIR, "index.html"), (e2, html) => {
        if (e2) return res.writeHead(404).end("Not found");
        res.writeHead(200, { "Content-Type": MIME[".html"] }).end(html);
      });
      return;
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, () => console.log(`Arcade running at http://localhost:${PORT}`));
