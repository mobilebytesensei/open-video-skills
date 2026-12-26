#!/usr/bin/env node
// A small website server: the gallery, and one address that turns a request into a film or a text. No packages to install.
//   ANTHROPIC_API_KEY=... node server.mjs          then open http://localhost:8787
// Voices: run node voicepack.mjs once. The page then finds them.
// For a page on another address, such as GitHub Pages, set ALLOW_ORIGIN=https://name.github.io
// Copy it into your project and change it. Before you make it public, add your own sign-in and spending limits.
import { createServer } from "node:http";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parts } from "./engine/index.js"; import { direct, read, suggest } from "./director.js"; import { create as write, improve } from "./writer.js"; import { inLanguage } from "./language.js"; import { keepAnswers } from "./answers.js"; import { once, plainly } from "./questions.js"; import { STORY_LETTERS } from "./story.js"; import { roomFor, typeSkills } from "./onefile.mjs"; import { HOME } from "./voicepack.mjs";

const root = dirname(fileURLToPath(import.meta.url)), library = dirname(root);
const { ANTHROPIC_API_KEY: key, ANTHROPIC_MODEL: model = "claude-sonnet-5-6", ANTHROPIC_SMALL_MODEL: small = "", ANTHROPIC_BASE_URL: base = "https://api.anthropic.com", PORT: port = 8787, HOST: host = "127.0.0.1", PER_MINUTE: perMinute = 6, MAX_TOKENS: maxTokens = 48000, ALLOW_ORIGIN: origin = "" } = process.env;
const templates = JSON.parse(readFileSync(join(root, "templates.json"), "utf8")), skills = JSON.parse(readFileSync(join(root, "skills.json"), "utf8")).skills, kinds = JSON.parse(readFileSync(join(root, "kinds.json"), "utf8")), typed = typeSkills(), room = new Map();
/** How many letters fit in each field of a template. */
const limitsOf = (t) => { if (!room.has(t.id)) room.set(t.id, Object.fromEntries((t.inputs || []).map((i) => [i.key, roomFor(t, i)]).filter(([, n]) => n))); return room.get(t.id); };
const problem = (status, message) => Object.assign(new Error(message), { status });

/** Reads an answer that arrives in pieces, so a long one does not run into a time limit. Gives { stop_reason, text }. */
const readStream = async (response) => {
  const out = { stop_reason: "", text: "", usage: {} }, words = new TextDecoder(); let rest = "";
  const line = (v) => { if (!v.startsWith("data:")) return; const e = JSON.parse(v.slice(5)); if (e.type === "error") throw problem(503, "Claude is busy. Try again in a minute."); if (e.type === "content_block_delta" && e.delta.type === "text_delta") out.text += e.delta.text; if (e.type === "message_start") Object.assign(out.usage, e.message?.usage); if (e.type === "message_delta") { out.stop_reason = e.delta.stop_reason || out.stop_reason; Object.assign(out.usage, e.usage); } };
  for await (const bit of response.body) { rest += words.decode(bit, { stream: true }); const lines = rest.split(/\r?\n/); rest = lines.pop(); lines.forEach(line); }
  if (rest) line(rest); if (!out.stop_reason) throw problem(502, "The answer from Claude stopped half way. Try again."); return out;
};
/** One line in the log for each question, with the real tokens: new ones, ones that Claude had to remember first, ones that it remembered, and the answer with its thinking. No words of a visitor are in it. */
const note = (task, used, u = {}) => console.log(`claude ${task} ${used}: ${u.input_tokens || 0} new, ${u.cache_creation_input_tokens || 0} stored, ${u.cache_read_input_tokens || 0} remembered, ${u.output_tokens || 0} answered`);
/** The part of the instructions that never changes is remembered for every kind of film, and the rest apart from it. */
const remembered = (system, shared) => (shared && system.startsWith(shared) && system.length > shared.length ? [shared, system.slice(shared.length)] : [system]).map((text) => ({ type: "text", text, cache_control: { type: "ephemeral" } }));
/** One call to the Messages API. With a schema, the answer is JSON that fits it. `effort` is how long the model may think: "low" is enough for a choice. Thinking counts as part of the answer, so the limit is high. */
const claude = async ({ system, prompt, schema: whole, effort, images, shared, size, task = "other", loose = false }) => {
  const uses = size === "small" && small ? small : model, schema = whole && once(whole); // Claude knows $defs and $ref
  if (!key) throw problem(503, "Set ANTHROPIC_API_KEY on the server first."); let form = Boolean(schema) && !loose, think = effort, response, wrong;
  const words = () => (form ? prompt : plainly({ prompt, schema }).prompt), send = () => { const settings = { ...(form && { format: { type: "json_schema", schema } }), ...(think && { effort: think }) }; return fetch(`${base}/v1/messages`, { method: "POST", signal: AbortSignal.timeout(420000), headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2026-10-21" }, body: JSON.stringify({ model: uses, max_tokens: Number(maxTokens) || 48000, stream: true, system: remembered(system, shared), messages: [{ role: "user", content: images?.length ? [...images.map((v) => ({ type: "image", source: { type: "base64", media_type: v.type, data: v.data } })), { type: "text", text: words() }] : words() }], ...(Object.keys(settings).length && { output_config: settings }) }) }); };
  for (let n = 0; n < 3; n++) {
    response = await send(); if (response.ok) break; wrong = (await response.json().catch(() => ({}))).error?.message || "";
    if (response.status === 400 && think && /effort/i.test(wrong)) think = ""; // an older model
    else if (response.status === 400 && form && /schema/i.test(wrong)) form = false; // the recipe is checked again after this, so plain JSON is safe too
    else break;
  }
  if (!response.ok) { console.error("Claude API:", response.status, wrong); const busy = [429, 503, 529].includes(response.status); throw problem(busy ? 503 : 502, busy ? "Claude is busy. Try again in a minute." : "The Claude API did not accept the request. See the server log."); }
  let answer; if (/event-stream/.test(response.headers.get("content-type") || "")) answer = await readStream(response); else { const all = await response.json(); answer = { stop_reason: all.stop_reason, usage: all.usage, text: all.content.filter((part) => part.type === "text").map((part) => part.text).join("") }; }
  note(task, uses, answer.usage);
  if (answer.stop_reason === "schema_enforcement_failed" && form) return claude({ system, prompt, schema: whole, effort, images, shared, size, task, loose: true }); // the answer did not keep to the schema, so it is not used
  if (answer.stop_reason === "refusal") throw problem(422, "Claude could not make this one. Try a different idea.");
  if (answer.stop_reason === "max_tokens") { if (effort !== "low") return claude({ system, prompt, schema, effort: "low", images, shared, size, task }); throw problem(422, "The answer was too long. Ask for a shorter film."); }
  return answer.text;
};

/** The simple choices are kept in memory, so that the same request does not pay for the same choice twice. The newest 500 stay. */
const kept = new Map(), asked = keepAnswers(claude, { get: (k) => kept.get(k), set: (k, v) => { kept.set(k, v); if (kept.size > 500) kept.delete(kept.keys().next().value); } }, { more: `${model} ${small}` });

const known = (kind, id) => (parts()[kind].some((v) => v.id === id) ? id : undefined);
/** A film from a request, on top of a template if one is given. */
const makeFilm = async ({ prompt, template: id, type, format, language, words, style, look, facts, avoid, tone, seconds, story, answers, panel }) => {
  const template = id ? templates.find((t) => t.id === id) : undefined; if (id && !template) throw problem(404, `There is no template called ${id}.`);
  if (!template && !prompt?.trim()) throw problem(400, "Send a prompt, a template, or both.");
  if (story === true && [...prompt || ""].length > STORY_LETTERS) throw problem(413, `The story is too long. ${STORY_LETTERS} letters can be read.`);
  if (type && !kinds.kinds.some((k) => k.id === type)) throw problem(400, `There is no type called ${String(type).slice(0, 40)}.`); const shape = ["vertical", "wide", "square"].includes(format) ? format : undefined;
  if (!known("styles", style)) { const made = await write({ prompt, template: id, kind: type, format: shape, language, words, facts, avoid, tone, seconds, story: typeof story === "boolean" ? story : undefined, answers, panel, change: known("looks", look) ? { look } : undefined }, { ask: asked, films: templates, kinds, skills: typed, limitsOf }); return { kind: "film", mode: made.mode, type: made.kind, film: made.film, words: made.words, source: made.source, facts: made.facts, problems: made.problems, notes: made.notes, story: made.story, hook: made.hook, template: made.template || null, similar: suggest(templates, prompt || "").map((t) => t.id) }; }
  const { film, notes } = await direct({ prompt, template, format: ["vertical", "wide", "square"].includes(format) ? format : undefined, language, words, style: known("styles", style), look: known("looks", look) }, claude);
  return { kind: "film", film, notes, template: template?.id || null, similar: suggest(templates, prompt || "").map((t) => t.id) };
};

/** Claude looks at a picture of each shot, and the weak shots are made again. The page draws the pictures. */
const lookAt = async ({ film, prompt, images }) => {
  if (!film || !Array.isArray(film.shots) || !film.shots.length) throw problem(400, "Send a film."); if (!Array.isArray(images) || images.length !== Math.min(16, film.shots.length) || !images.every((v) => ["image/jpeg", "image/png", "image/webp"].includes(v?.type) && typeof v.data === "string" && /^[A-Za-z0-9+/]+=*$/.test(v.data))) throw problem(400, "Send one picture for each shot.");
  return improve(film, images, { ask: claude, prompt });
};

/** The same film in another language: the pictures stay, and only the words are new. */
const translate = async ({ film, language, names }) => {
  if (!film || !Array.isArray(film.shots) || !film.shots.length) throw problem(400, "Send a film."); if (typeof language !== "string" || !language.trim()) throw problem(400, "Send a language.");
  return { kind: "film", ...(await inLanguage(film, language, { ask: claude, names: names && typeof names === "object" ? Object.fromEntries(Object.entries(names).slice(0, 40).map(([a, b]) => [a.slice(0, 40), String(b).slice(0, 40)])) : {} })) };
};

/** A script, hook, shot list or review, written with one of the text skills. */
const guide = (name) => { const folder = join(library, name), files = ["GUIDE.md"]; const extra = join(folder, "references"); if (existsSync(extra)) files.push(...readdirSync(extra).filter((f) => f.endsWith(".md")).map((f) => `references/${f}`)); let size = 0; return files.map((f) => [f, readFileSync(join(folder, f), "utf8")]).filter(([, v]) => (size += v.length) < 120000).map(([f, v]) => `<file name="${f}">\n${v}\n</file>`).join("\n"); };
const makeText = async ({ prompt, language }, name) => {
  const system = `You do one writing job for a website, by following the skill below. Nobody can answer questions, so make sensible choices, say which in one line, and deliver the finished work. You have no tools and cannot open files, search, or make media: leave those steps out and mark unchecked facts with [CHECK]. Answer in the language of the request.\n\n${guide(name)}`;
  return { kind: "text", skill: name, text: await claude({ system, prompt: `${language ? `Language: ${String(language).slice(0, 60)}\n` : ""}<request>${prompt.slice(0, 6000)}</request>` }) };
};

/** The one entry point: it reads the request and chooses the right skill. */
const create = async (input) => {
  if (input.template || input.type) return makeFilm(input); if (!input.prompt?.trim()) throw problem(400, "Send a prompt.");
  const texts = skills.filter((s) => s.website === "text"), names = ["film", ...texts.map((s) => s.name)];
  const system = `Choose who does a job for a video website. Answer "film" when the user wants something to watch: a video, animation, visual, reel, scene, greeting, explainer or advert, or when they only give an idea. Choose another name only when they clearly ask for words, such as a script, a hook, ideas or a shot list.\n\nfilm: makes an animated film\n${texts.map((s) => `${s.name}: ${s.summary}. Best for: ${s.best_for}`).join("\n")}`;
  const { job } = read(await asked({ task: "job", size: "small", effort: "low", system, prompt: `<request>${input.prompt.slice(0, 2000)}</request>`, schema: { type: "object", properties: { job: { type: "string", enum: names } }, required: ["job"], additionalProperties: false } }));
  return texts.some((s) => s.name === job) ? makeText(input, job) : makeFilm(input);
};

const seen = new Map(), allowed = (who) => { const now = Date.now(), recent = (seen.get(who) || []).filter((t) => now - t < 60000); if (seen.size > 5000) seen.clear(); seen.set(who, [...recent, now]); return recent.length < Number(perMinute); };
const body = (request, most = 40000) => new Promise((done, fail) => { let size = 0; const bits = []; request.on("data", (b) => { size += b.length; if (size > most) { fail(problem(413, "The request is too long.")); request.destroy(); } else bits.push(b); }); request.on("end", () => { try { const v = JSON.parse(Buffer.concat(bits).toString("utf8")); if (!v || typeof v !== "object" || (v.prompt !== undefined && typeof v.prompt !== "string")) throw 0; done(v); } catch { fail(problem(400, "Send JSON with a `prompt`.")); } }); request.on("error", fail); });
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".wasm": "application/wasm", ".bin": "application/octet-stream" }, open = /^\/(index\.html|director\.js|hook-rules\.js|hook-engine\.js|plot\.js|film-craft\.js|questions\.js|reading\.js|story-world\.js|(registry|schema|templates|skills|kinds|names)\.json|engine\/[\w-]+\.js|previews\/[\w-]+\.jpg|samples\/[\w-]+\.mp3|spoken\/[\w-]+\.(json|mp3))$/;

createServer(async (request, response) => {
  const send = (status, value) => response.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(value));
  if (origin) { response.setHeader("access-control-allow-origin", origin); response.setHeader("vary", "Origin"); if (request.method === "OPTIONS") return response.writeHead(204, { "access-control-allow-methods": "POST", "access-control-allow-headers": "content-type" }).end(); }
  try {
    const path = new URL(request.url, "http://x").pathname.replace(/^\/$/, "/index.html"), job = { "/api/create": create, "/api/film": makeFilm, "/api/look": lookAt, "/api/language": translate }[path];
    if (job) { if (request.method !== "POST") throw problem(405, "Use POST."); if (!/^application\/json/i.test(request.headers["content-type"] || "")) throw problem(415, "Send application/json."); if (!allowed(request.socket.remoteAddress)) throw problem(429, "Too many requests. Wait a minute."); return send(200, await job(await body(request, path === "/api/look" ? 4000000 : path === "/api/language" ? 400000 : 40000))); }
    const voice = /^\/voice\/[\w-]+\.(bin|wasm|js|json|txt)$/.test(path), from = voice ? resolve(HOME) : root, file = resolve(from, `.${voice ? path.slice(6) : path}`); if (!(voice || open.test(path)) || !file.startsWith(from + sep) || !existsSync(file) || !statSync(file).isFile()) throw problem(404, "Not found.");
    const page = path === "/index.html" && readFileSync(file, "utf8").replace('name="scene-api" content=""', 'name="scene-api" content="."'); // tell the page that prompts work here
    response.writeHead(200, { "content-type": types[extname(file)] }).end(page || readFileSync(file));
  } catch (error) { if (!error.status) console.error(error); const unread = error instanceof SyntaxError || /^The answer had/.test(error.message), broken = /terminated|fetch failed|aborted|timeout/i.test(`${error.message} ${error.name}`); if (!response.headersSent) send(error.status || (unread || broken ? 502 : 500), { error: error.status ? error.message : unread ? "Claude's answer could not be read. Try again." : broken ? "The connection to Claude broke. Try again." : "Something went wrong. Try again.", ...(!error.status && /^(127\.|localhost|::1)/.test(host) && { reason: `${error.name}: ${error.message}`.slice(0, 300) }) }); }
}).listen(Number(port), host, () => console.log(`Open http://localhost:${port}${key ? "" : "   (no ANTHROPIC_API_KEY, so prompts are off and templates still play)"}`));
