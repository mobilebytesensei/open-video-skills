#!/usr/bin/env node
// Look at a film, or render it.
//   node render.mjs <film> --sheet                 contact sheet of the whole film
//   node render.mjs <film> --strip 8.2 9.0         every frame of a fast moment
//   node render.mjs <film> --frame 6.5             one full-size picture
//   node render.mjs <film> --video                 out/<film>.mp4
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url)), [film, mode, ...rest] = process.argv.slice(2);
const stop = (message) => { console.error(`Error: ${message}`); process.exit(1); };
if (!film || !["--sheet", "--strip", "--frame", "--video"].includes(mode)) stop("usage: node render.mjs <film> --sheet | --strip FROM TO | --frame T | --video");
if (!/^[\w-]+$/.test(film) || !existsSync(join(root, "films", film, "film.js"))) stop(`films/${film}/film.js was not found`);
const load = async () => {
  for (const base of [join(root, "x.js"), join(process.cwd(), "x.js"), join(spawnSync("npm", ["root", "-g"], { encoding: "utf8", shell: process.platform === "win32" }).stdout?.trim() || root, "x.js")])
    try { return createRequire(base)("playwright"); } catch { /* try the next place */ }
  stop("Playwright is missing. In this folder run: npm install && npx playwright install chromium");
};
const { chromium } = await load(), out = join(root, "out");
mkdirSync(out, { recursive: true });
const types = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".woff2": "font/woff2" };
const server = createServer((request, response) => {
  const path = resolve(root, `.${decodeURIComponent(new URL(request.url, "http://x").pathname)}`);
  if (!path.startsWith(root + sep) || !existsSync(path)) return response.writeHead(404).end();
  response.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream" }).end(readFileSync(path));
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const browser = await chromium.launch(), page = await browser.newPage(), problems = [];
page.on("pageerror", (error) => problems.push(String(error)));
page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/page.html?film=${film}`);
await page.waitForFunction("window.ready", null, { timeout: 60000 }).catch(() => stop(problems.join("\n") || "the film did not load"));
const info = await page.evaluate("window.info"), fps = info.fps || 24;
const shot = async (t, quality = 0.93) => Buffer.from(await page.evaluate(([a, b]) => window.shot(a, b), [t, quality]), "base64");
const run = (args) => spawnSync("ffmpeg", ["-y", "-v", "error", ...args]).status && stop("ffmpeg failed");
const tile = async (times, name, columns) => {
  const folder = join(out, `.${film}`); rmSync(folder, { recursive: true, force: true }); mkdirSync(folder);
  for (const [i, t] of times.entries()) writeFileSync(join(folder, `${String(i).padStart(4, "0")}.jpg`), await shot(t, 0.85));
  const wide = info.width > info.height ? 480 : 270;
  run(["-framerate", "1", "-i", join(folder, "%04d.jpg"), "-vf", `scale=${wide}:-2,tile=${columns}x${Math.ceil(times.length / columns)}:padding=6:color=white`, "-frames:v", "1", "-q:v", "3", join(out, name)]);
  rmSync(folder, { recursive: true }); console.log(`Wrote ${join(out, name)}: ${times.map((t) => t.toFixed(2)).join(" ")}`);
};
if (mode === "--sheet") await tile(Array.from({ length: 18 }, (_, i) => ((i + 0.5) / 18) * info.seconds), `${film}-sheet.jpg`, info.width > info.height ? 3 : 6);
if (mode === "--strip") { const [a, b] = rest.map(Number); if (!(b > a)) stop("give a start and an end time"); await tile(Array.from({ length: Math.min(40, Math.ceil((b - a) * fps)) }, (_, i) => a + i / fps), `${film}-strip.jpg`, info.width > info.height ? 4 : 7); }
if (mode === "--frame") { const name = join(out, `${film}-${rest[0]}.jpg`); writeFileSync(name, await shot(Number(rest[0]), 0.95)); console.log(`Wrote ${name}`); }
if (mode === "--video") {
  const total = Math.round(info.seconds * fps), target = join(out, `${film}.mp4`);
  const encoder = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(fps), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", target], { stdio: ["pipe", "inherit", "inherit"] });
  const finished = new Promise((done) => encoder.on("close", done));
  for (let i = 0; i < total; i++) { if (!encoder.stdin.write(await shot(i / fps))) await new Promise((done) => encoder.stdin.once("drain", done)); if (i % (fps * 4) === 0) console.log(`${Math.round((i / total) * 100)}%`); }
  encoder.stdin.end(); if (await finished) stop("ffmpeg failed");
  writeFileSync(join(out, `${film}-cues.json`), JSON.stringify({ seconds: info.seconds, cues: info.cues }, null, 1)); console.log(`Wrote ${target}`);
}
await browser.close(); server.close();
if (problems.length) stop(problems.join("\n"));
