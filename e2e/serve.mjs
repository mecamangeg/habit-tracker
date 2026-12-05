import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const webDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "web");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};

// Pure: maps a request path to a file inside web/, or null.
export function resolvePath(urlPath) {
  if (typeof urlPath !== "string" || urlPath.includes("\0")) return null;
  let p = urlPath.split("?")[0].split("#")[0];
  try {
    p = decodeURIComponent(p);
  } catch {
    return null;
  }
  if (p.includes("\0")) return null;
  if (p === "") p = "/";
  if (p.split("/").includes("..")) return null;
  if (p === "/") p = "/index.html";
  const full = path.resolve(webDir, "." + p);
  const rel = path.relative(webDir, full);
  if (rel === "" || rel.startsWith("..") || path.isAbsolute(rel)) return null;
  return full;
}

function handler(req, res) {
  const file = resolvePath(req.url || "/");
  if (!file) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(file)] || "application/octet-stream",
    });
    res.end(data);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  http.createServer(handler).listen(Number(process.env.LAB_PREVIEW_PORT), "127.0.0.1");
}
