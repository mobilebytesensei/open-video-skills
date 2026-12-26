// Opens the studio in a hidden browser. Everything it serves comes from this computer.
import { createServer } from "node:http"; import { existsSync, readFileSync, statSync } from "node:fs"; import { dirname, extname, join, resolve, sep } from "node:path"; import { fileURLToPath } from "node:url";
import { chromiumOf } from "../scene-library/browser.mjs"; import { HOME, install } from "./setup.mjs";
export const root = dirname(fileURLToPath(import.meta.url));
const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".html": "text/html", ".txt": "text/plain; charset=utf-8" };
const PAGE = `<!doctype html><meta charset=utf-8><style>body{margin:0;background:#000}</style><script type="importmap">{"imports":{"three":"/home/three/build/three.module.js"}}</script><canvas id=c></canvas>`;
/** folders: { name: path } are served beside the kit, for example the folder of a film. */
export const open = async (folders = {}) => {
  await install(); const chromium = await chromiumOf(), places = { home: HOME, studio: root, ...Object.fromEntries(Object.entries(folders).map(([k, v]) => [k, resolve(v)])) };
  const server = createServer((q, r) => {
    const path = decodeURIComponent(new URL(q.url, "http://x").pathname); if (path === "/") return r.writeHead(200, { "content-type": "text/html" }).end(PAGE);
    const [, first, ...rest] = path.split("/"), from = places[first], file = from && resolve(from, rest.join("/")); if (!from || !file.startsWith(from + sep) || !existsSync(file) || !statSync(file).isFile()) return r.writeHead(404).end();
    r.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }).end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const browser = await chromium.launch(), page = await browser.newPage(); page.on("pageerror", (e) => console.error("Page:", String(e))); page.on("console", (m) => { if (m.type() === "error" || process.env.STUDIO_LOG) console.error("Page:", m.text()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  return { page, close: async () => { await browser.close(); server.close(); } };
};
