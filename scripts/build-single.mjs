// Робить з dist-single/ один самодостатній HTML-файл (усі картинки, стилі й код усередині).
// Такий файл можна відкрити подвійним кліком з диска або надіслати комусь.
// Запуск: npm run build:single  →  результат: portfolio-preview.html у корені проєкту
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const D = "dist-single";
const OUT = process.argv[2] || "portfolio-preview.html";
const MIME = { ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".pdf": "application/pdf", ".mp3": "audio/mpeg", ".json": "application/json" };
const uri = (p) => `data:${MIME[extname(p).toLowerCase()] || "application/octet-stream"};base64,` + readFileSync(p).toString("base64");

let html = readFileSync(join(D, "index.html"), "utf8");
const jsName = html.match(/src="\.\/assets\/(index-[^"]+\.js)"/)[1];
const cssName = html.match(/href="\.\/assets\/(index-[^"]+\.css)"/)[1];
let js = readFileSync(join(D, "assets", jsName), "utf8");
let css = readFileSync(join(D, "assets", cssName), "utf8");

const asset = (name) => join(D, "assets", name);
js = js.replace(/new URL\("([^"]+)",\s*import\.meta\.url\)(\.href)?/g, (m, n, href) =>
  existsSync(asset(n)) ? (href ? JSON.stringify(uri(asset(n))) : `new URL(${JSON.stringify(uri(asset(n)))})`) : m);
js = js.replace(/(["'])(?:\.\/|\/)?assets\/([^"']+)(?=["'])/g, (m, q, n) => (existsSync(asset(n)) ? q + uri(asset(n)) : m));
css = css.replace(/url\((?:\.\/|\/assets\/|assets\/)?([^)'"]+)\)/g, (m, n) => (existsSync(asset(n)) ? `url(${uri(asset(n))})` : m));

html = html
  .replace(/<script type="module"[^>]*src="[^"]+"><\/script>/, "")
  .replace(/<link rel="stylesheet"[^>]*href="[^"]+">/, "")
  .replace("</head>", () => `<style>${css}</style></head>`)
  .replace("</body>", () => `<script type="module">${js}</script></body>`);

writeFileSync(OUT, html);
console.log(`${OUT}: ${Math.round(html.length / 1024)} KB`);
