// Opens a page of this folder in a hidden browser, for render.mjs and build.mjs.
import { createServer } from "node:http"; import { spawnSync } from "node:child_process"; import { existsSync, readFileSync } from "node:fs"; import { createRequire } from "node:module"; import { dirname, extname, join, resolve, sep } from "node:path"; import { fileURLToPath } from "node:url";
export const root = dirname(fileURLToPath(import.meta.url));
export const stop = (message) => { console.error(`Error: ${message}`); process.exit(1); };
export const open = async (fonts = []) => {
  let chromium; for (const base of [join(root, "x.js"), join(process.cwd(), "x.js"), join(spawnSync("npm", ["root", "-g"], { encoding: "utf8", shell: process.platform === "win32" }).stdout?.trim() || root, "x.js")]) try { ({ chromium } = createRequire(base)("playwright")); break; } catch { /* try the next place */ }
  if (!chromium) stop("Playwright is missing. Run: npm install playwright && npx playwright install chromium");
  const types = { ".js": "text/javascript", ".json": "application/json" }, page0 = "<!doctype html><meta charset=utf-8><canvas id=c></canvas>";
  const server = createServer((q, r) => { const path = decodeURIComponent(new URL(q.url, "http://x").pathname); if (path === "/") return r.writeHead(200, { "content-type": "text/html" }).end(page0); const file = resolve(root, `.${path}`); if (!file.startsWith(root + sep) || !existsSync(file)) return r.writeHead(404).end(); r.writeHead(200, { "content-type": types[extname(file)] || "text/plain" }).end(readFileSync(file)); });
  await new Promise((done) => server.listen(0, "127.0.0.1", done)); const browser = await chromium.launch(), page = await browser.newPage(); page.on("pageerror", (e) => console.error(String(e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.evaluate(async () => { const { createFilm } = await import("/engine/index.js"); const canvas = document.getElementById("c"); window.load = (recipe, quality) => { const f = (window.film = createFilm(recipe, { quality })); canvas.width = f.settings.width; canvas.height = f.settings.height; return { ...f.settings, starts: f.starts, cues: f.cues, notes: f.notes, film: f.film }; }; window.shot = (t, q) => { window.film.draw(canvas.getContext("2d"), t); return canvas.toDataURL("image/jpeg", q).split(",")[1]; }; });
  for (const file of fonts) await page.evaluate(async (data) => { const face = new FontFace("Scene", `url(data:font/ttf;base64,${data})`); await face.load(); document.fonts.add(face); }, readFileSync(file).toString("base64"));
  return { load: (recipe, quality = 1) => page.evaluate(([a, b]) => window.load(a, b), [recipe, quality]), shot: async (t, q = 0.92) => Buffer.from(await page.evaluate(([a, b]) => window.shot(a, b), [t, q]), "base64"), page, close: async () => { await browser.close(); server.close(); } };
};
