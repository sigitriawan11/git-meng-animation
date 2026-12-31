// Zero-dependency local static HTTP server for Three.js ES Modules on Windows/Mac/Linux
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = parseInt(process.env.PORT || "8765", 10);
const ROOT = __dirname;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".ico": "image/x-icon",
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const safeRel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(ROOT, safeRel);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    if (!urlPath.endsWith("/")) {
      const qs = (req.url || "").includes("?") ? "?" + req.url.split("?")[1] : "";
      res.writeHead(301, { Location: urlPath + "/" + qs });
      res.end();
      return;
    }
    filePath = path.join(filePath, "index.html");
  }

  if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 Not Found: " + urlPath);
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Cache-Control": "no-cache",
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("====================================================");
  console.log("  Server Lokal Three.js 2.5D Stickman AKTIF!");
  console.log(`  Video Player : http://localhost:${PORT}/video_tanah_kosong/`);
  console.log(`  Studio Karakter : http://localhost:${PORT}/preview/`);
  console.log("  Tekan Ctrl+C di jendela ini untuk mematikan server.");
  console.log("====================================================");
});
