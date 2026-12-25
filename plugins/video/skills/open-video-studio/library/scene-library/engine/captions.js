// Closed captions: the spoken words on screen, in time with the voice. Also makes .srt and .vtt files.
import { box, clamp, ease, seg } from "./stage.js";
// n: words at a time. fill and on: colour of a word, and of the word being said ("accent" is the film's colour).
export const CLOSED = {
  pop: { label: "Pop", about: "Three big words, the spoken one jumps", n: 3, size: 82, upper: true, fill: "#ffffff", on: "accent", stroke: 0.24, jump: 0.16 },
  word: { label: "One word", about: "One huge word at a time", n: 1, size: 124, upper: true, fill: "accent", on: "accent", stroke: 0.2, jump: 0.2 },
  karaoke: { label: "Karaoke", about: "The line fills with colour as it is said", n: 7, size: 60, fill: "#ffffff", done: "accent", on: "accent", stroke: 0.24 },
  box: { label: "Box", about: "A coloured box follows the voice", n: 4, size: 68, fill: "#ffffff", on: "#1c1030", stroke: 0.22, tag: "accent" },
  marker: { label: "Marker", about: "A highlighter pen under each word", n: 5, size: 60, fill: "#1c1030", on: "#1c1030", back: "#ffffff", pen: "accent" },
  classic: { label: "Classic", about: "White on black, as on television", n: 9, size: 46, fill: "#ffffff", on: "#ffffff", back: "rgba(0,0,0,0.82)", square: true },
  outline: { label: "Outline", about: "Plain white with a dark edge", n: 7, size: 58, fill: "#ffffff", on: "#ffffff", stroke: 0.26 },
  comic: { label: "Comic", about: "Yellow, tilted and loud", n: 3, size: 80, upper: true, fill: "#ffe14a", on: "#ffffff", stroke: 0.3, tilt: 0.045, jump: 0.12 },
  neon: { label: "Neon", about: "Glowing letters for the night", n: 4, size: 66, fill: "#ffffff", on: "#ffffff", glow: true },
  typewriter: { label: "Typewriter", about: "Letters appear one by one", n: 8, size: 52, fill: "#fff6e0", on: "#fff6e0", back: "rgba(20,14,30,0.78)", type: true },
  soft: { label: "Soft", about: "A round pastel pill, calm and clear", n: 7, size: 52, fill: "#5a4a6e", on: "#2a1a35", back: "#fff4fa", round: true },
  names: { label: "Names", about: "Each speaker has a name and a colour", n: 7, size: 54, fill: "#ffffff", on: "speaker", back: "rgba(24,16,46,0.84)", name: true },
  news: { label: "News", about: "A lower band with the speaker's name", n: 10, size: 48, fill: "#1c1030", on: "#1c1030", back: "#ffffff", name: true, square: true, band: true },
  punch: { label: "Punch", about: "Bold capitals. Each word lands when it is said, and stays", n: 5, size: 78, upper: true, fill: "#ffffff", on: "accent", stroke: 0.26, jump: 0.14, reveal: true },
  clean: { label: "Clean line", about: "One tidy line, and the spoken word takes the film's colour", n: 7, size: 52, fill: "#ffffff", on: "accent", soft: true },
  keyword: { label: "Keyword", about: "Only the most important word of each phrase, big in the middle", n: 4, size: 150, fill: "accent", on: "accent", stroke: 0.16, key: true, centre: true },
  keypop: { label: "Keyword pop", about: "Every word alone and huge in the middle, with a jump", n: 1, size: 150, upper: true, fill: "#ffffff", on: "accent", stroke: 0.2, jump: 0.28, centre: true },
};
/** The word that carries a phrase: a starred word, a number, or else the longest one. */
const strongest = (g, strong) => g.reduce((a, b) => { const v = (w) => (strong?.some((q) => q >= w.from - 0.02 && q < w.to) ? 100 : 0) + (/\d/.test(w.w) ? 20 : 0) + [...w.w.replace(/[^\p{L}\p{M}\p{N}]/gu, "")].length; return v(b) > v(a) ? b : a; });
const COLOURS = ["#ffd84a", "#7ee0ff", "#ff9ec4", "#a6f08a", "#ffb27a", "#c9b0ff"];
/** The words of a line with the time each one starts and ends, from their length and the pauses between them. */
export const timed = (text, seconds) => { const words = /\s/.test(text.trim()) || text.length < 14 ? text.trim().split(/\s+/) : [...(typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "word" }).segment(text) : [])].map((s) => s.segment).filter((v) => v.trim()), size = (w) => [...w].length + 1.6 + (/[,;:]$/.test(w) ? 2.5 : /[.!?…।]$/.test(w) ? 4 : 0), all = words.reduce((n, w) => n + size(w), 0); let at = 0; return words.map((w) => { const from = at; at += (size(w) / all) * seconds; return { w, from, to: at }; }); };
/** The words of one spoken line. A natural voice knows when it says each word. */
export const wordsOf = (line) => { if (line.words) return line.words; const words = line.text.trim().split(/\s+/); return line.spoken?.length === words.length ? words.map((w, i) => ({ w, from: line.spoken[i][0], to: line.spoken[i + 1]?.[0] ?? line.seconds })) : timed(line.text, line.seconds); };
/** Split words into groups that are shown together. */
export const groups = (words, n) => { const out = []; let now = [], letters = 0; for (const w of words) { if (now.length && (now.length >= n || letters + w.w.length > n * 6.4)) { out.push(now); now = []; letters = 0; } now.push(w); letters += w.w.length; if (/[.!?…।؟]$/.test(w.w)) { out.push(now); now = []; letters = 0; } } if (now.length) out.push(now); return out; };
/** Draw the captions for one line. t is seconds since the line began. */
export const drawClosed = (c, e, line, id, { t, accent, font, weight, speaker = 0, name = "", y }) => {
  const s = CLOSED[id]; if (!s || t < 0 || t > line.seconds + 0.22) return; const list = groups(line.words ||= wordsOf(line), s.n), phrase = list.findLast((g) => t >= g[0].from) || list[0], now = s.key ? [{ ...strongest(phrase, line.strong), from: phrase[0].from, to: phrase.at(-1).to }] : phrase, colour = (v) => (v === "accent" ? accent : v === "speaker" ? COLOURS[speaker % COLOURS.length] : v), vertical = e.H > e.W, show = (v) => { const w = s.centre ? v.replace(/[,;:.।]+$/u, "") || v : v; return s.upper ? w.toLocaleUpperCase() : w; };
  let size = s.size * (vertical ? 1 : 0.94), rows; const most = e.W * (vertical ? 0.84 : 0.74);
  for (;;) { c.font = `${weight} ${size}px ${font}`; const gap = size * (s.jump ? 0.4 : s.tag ? 0.34 : 0.27); rows = [[]]; let x = 0; for (const w of now) { const wide = c.measureText(show(w.w)).width; if (x && x + wide > most) { rows.push([]); x = 0; } rows.at(-1).push({ ...w, x, wide }); x += wide + gap; } const widest = Math.max(...rows.map((r) => r.at(-1).x + r.at(-1).wide)); if ((widest <= most && rows.length <= 2) || size < 24) break; size *= 0.92; }
  const high = size * 1.24, height = rows.length * high, wide = Math.max(...rows.map((r) => r.at(-1).x + r.at(-1).wide)), pop = seg(t, now[0].from, now[0].from + 0.13, ease.back);
  c.save(); c.translate(e.W / 2, y); if (s.tilt) c.rotate((now[0].from * 7) % 2 > 1 ? s.tilt : -s.tilt); const grow = s.jump || s.back === undefined ? 0.86 + 0.14 * pop : 1; c.scale(grow, grow); c.textBaseline = "middle"; c.textAlign = "left"; c.lineJoin = "round";
  if (s.back) { const w = s.band ? e.W * 0.88 : wide + size * 1.1, h = height + size * 0.62; box(c, -w / 2, -h / 2, w, h, s.round ? h / 2 : s.square ? 6 : 22); c.fillStyle = s.back; c.fill(); if (s.band) { c.fillStyle = accent; c.fillRect(-w / 2, -h / 2, 12, h); } if (s.name && name) { c.save(); c.font = `${weight} ${size * 0.62}px ${font}`; const tag = c.measureText(name).width + size * 0.7; box(c, -w / 2 + 16, -h / 2 - size * 0.62, tag, size * 0.92, 10); c.fillStyle = s.band ? accent : colour("speaker"); c.fill(); c.fillStyle = "#1c1030"; c.fillText(name, -w / 2 + 16 + size * 0.35, -h / 2 - size * 0.14); c.restore(); } }
  let typed = s.type ? Math.floor([...now.map((w) => w.w).join(" ")].length * clamp((t - now[0].from) / Math.max(0.1, (now.at(-1).to - now[0].from) * 0.85))) : Infinity;
  rows.forEach((row, r) => { const full = row.at(-1).x + row.at(-1).wide, ry = (r - (rows.length - 1) / 2) * high; for (const w of row) {
    const on = t >= w.from && t < w.to, over = t >= w.to, x = w.x - full / 2; let text = show(w.w); if (s.type) { text = [...text].slice(0, Math.max(0, typed)).join(""); typed -= [...w.w].length + 1; if (!text) continue; }
    if (s.reveal && t < w.from) continue; c.save(); c.translate(x + w.wide / 2, ry); if (s.soft) { c.shadowColor = "rgba(10,6,24,0.95)"; c.shadowBlur = size * 0.5; } if (on && s.jump) { const j = 1 + s.jump * seg(t, w.from, w.from + 0.09, ease.out) * (1 - 0.5 * seg(t, w.from + 0.09, w.from + 0.22)); c.scale(j, j); } c.translate(-w.wide / 2, 0);
    if (on && s.tag) { box(c, -size * 0.14, -size * 0.6, w.wide + size * 0.28, size * 1.14, size * 0.2); c.fillStyle = colour(s.tag); c.fill(); } if ((on || over) && s.pen) { c.globalAlpha = 0.75; c.fillStyle = colour(s.pen); c.fillRect(-size * 0.08, -size * 0.12, (w.wide + size * 0.16) * (on ? clamp((t - w.from) / Math.max(0.08, (w.to - w.from) * 0.6)) : 1), size * 0.52); c.globalAlpha = 1; }
    if (s.stroke && !(on && s.tag)) { c.strokeStyle = "#1c1030"; c.lineWidth = size * s.stroke; c.strokeText(text, 0, 0); } if (s.glow) { c.shadowColor = accent; c.shadowBlur = 36; c.strokeStyle = accent; c.lineWidth = size * 0.13; c.strokeText(text, 0, 0); } c.fillStyle = colour(on ? s.on : over && s.done ? s.done : s.fill); c.fillText(text, 0, 0); if (s.soft) c.fillText(text, 0, 0); c.restore();
  } }); c.restore();
};
const clock = (t, dot) => { const ms = Math.round(t * 1000), p = (v, n = 2) => String(v).padStart(n, "0"); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${dot}${p(ms % 1000, 3)}`; };
/** A caption file for YouTube and other sites. `film` comes from createFilm. kind is "srt" or "vtt". */
export const captionFile = (film, kind = "srt") => { const dot = kind === "vtt" ? "." : ",", rows = film.lines.flatMap((l) => groups(wordsOf(l), 8).map((g) => ({ from: l.t + g[0].from, to: l.t + g.at(-1).to, text: g.map((w) => w.w).join(" ") }))); return `${kind === "vtt" ? `WEBVTT\n\n${film.film?.made ? `NOTE Scene Library ${JSON.stringify(film.film.made).replaceAll("-->", "")}\n\n` : ""}` : ""}${rows.map((r, i) => `${i + 1}\n${clock(r.from, dot)} --> ${clock(r.to, dot)}\n${r.text}\n`).join("\n")}`; };
