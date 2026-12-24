// Local stand-in for Nginx: legacy site untouched on disk, widget added to the HTML in memory.
const http = require("http");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..", "legacy-site");
const types = { ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".ico": "image/x-icon" };
const target = (url) =>
  url.startsWith("/api/v1/ai/") ? 8000 : url.startsWith("/api/") ? 4000 : /^\/(apply|offers|dsa|admin|portal|agent|member|customer|_next|__next)([/?_]|$)/.test(url) ? 3001 : 0;
const options = (req, port) => ({ host: "127.0.0.1", port, path: req.url, method: req.method, headers: req.headers });

const server = http.createServer((req, res) => {
  const port = target(req.url);
  if (port) {
    const upstream = http.request(options(req, port), (up) => { res.writeHead(up.statusCode, up.headers); up.pipe(res); });
    upstream.on("error", () => { if (!res.headersSent) res.writeHead(502); res.end("Service is still starting"); });
    res.on("close", () => upstream.destroy());
    return req.pipe(upstream);
  }
  const url = req.url.split("?")[0];
  if (url === "/los-widget.js") {
    res.writeHead(200, { "Content-Type": "text/javascript" });
    return fs.createReadStream(path.join(__dirname, "widget.js")).pipe(res);
  }
  let file = path.join(root, path.normalize(url));
  const found = file.startsWith(root + path.sep) && !path.basename(file).startsWith(".") && fs.existsSync(file) && fs.statSync(file).isFile();
  if (!found || file.endsWith("index.html")) {
    const html = fs.readFileSync(path.join(root, "index.html"), "utf8").replace("</body>", '<script src="/los-widget.js" defer></script></body>');
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(html);
  }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

// Next.js hot reload uses a websocket.
server.on("upgrade", (req, socket, head) => {
  const upstream = http.request(options(req, 3001));
  upstream.on("upgrade", (up, upSocket, upHead) => {
    const headers = Object.entries(up.headers).map(([k, v]) => `${k}: ${v}`).join("\r\n");
    socket.write(`HTTP/1.1 101 Switching Protocols\r\n${headers}\r\n\r\n`);
    if (upHead.length) socket.write(upHead);
    if (head.length) upSocket.write(head);
    upSocket.on("error", () => socket.destroy());
    socket.on("error", () => upSocket.destroy());
    upSocket.pipe(socket).pipe(upSocket);
  });
  upstream.on("error", () => socket.destroy());
  upstream.end();
});
server.listen(3000, () => console.log("Site on http://localhost:3000"));
