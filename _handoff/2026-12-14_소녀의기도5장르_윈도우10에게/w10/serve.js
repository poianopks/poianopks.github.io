// 아주 작은 정적 서버: node serve.js <폴더> <포트>
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(process.argv[2] || "."), PORT = +(process.argv[3] || 8773);
const MT = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".css": "text/css", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".wav": "audio/wav" };
http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end("404"); } r.writeHead(200, { "Content-Type": MT[path.extname(f)] || "application/octet-stream" }); r.end(d); });
}).listen(PORT, "127.0.0.1", () => console.log("serving", ROOT, PORT));
