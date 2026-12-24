// Turns a film recipe (plain JSON) into pictures. The same recipe always gives the same film, in a browser or in render.mjs.
import { TAU, at, box, clamp, ease, finish, hash, keys, lerp, linear, makeView, mix, noise, oval, ring, seg } from "./stage.js";
import { ACTIONS, CAST, actor } from "./cast.js";
import { LANGUAGES, VOICES } from "./voices.js";
import { EFFECTS, MOODS, PROPS, WORLDS, prop, tinter } from "./world.js";

export const FORMATS = { vertical: { width: 1080, height: 1920, W: 800, G: 0.715 }, wide: { width: 1920, height: 1080, W: 1500, G: 0.76 }, square: { width: 1080, height: 1080, W: 960, G: 0.76 } };
export const CAMERAS = ["hold", "push-in", "pull-back", "pan-left", "pan-right", "crane-down", "crane-up", "follow", "shake"];
export const ENTERS = ["none", "walk-left", "walk-right", "drop", "pop", "rise"];
export const FACES = ["normal", "happy", "sad", "worried", "angry", "sleepy"];
export const SIZES = ["tiny", "small", "normal", "big", "huge"];
export const PLACES = ["ground", "front", "back", "air", "hand"];
export const TRANSITIONS = ["cut", "fade", "iris", "slide"];
export const STYLES = ["clean", "bold", "bubble", "neon", "storybook", "none"];
export const SPEAKERS = VOICES.map((v) => v.id);
const SCALE = { tiny: 0.45, small: 0.7, normal: 1, big: 1.35, huge: 1.8 };
const FONT = '"Scene", "Baloo 2", "Nunito", "Poppins", "Noto Sans Devanagari", "Kohinoor Devanagari", "Nirmala UI", "Noto Sans", "Hiragino Sans", "Noto Sans CJK SC", system-ui, sans-serif';

const word = (v, limit) => String(v ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, limit);
const pick = (v, list, other) => (list.includes(v) ? v : other);
const num = (v, low, high, other) => (Number.isFinite(+v) && v !== null && v !== "" ? clamp(+v, low, high) : other);

/** Make any recipe safe to draw: unknown names become defaults, numbers are clamped, text is shortened. */
export const normalise = (input) => {
  const notes = [], f = input && typeof input === "object" ? input : {}, known = (v, list, other, what) => { if (v !== undefined && !list.includes(v)) notes.push(`${what}: "${word(v, 40)}" is not in the library, used "${other}"`); return pick(v, list, other); };
  const shots = (Array.isArray(f.shots) ? f.shots : []).slice(0, 20).map((s, i) => { s = s || {}; const n = `shot ${i + 1}`; return {
    seconds: num(s.seconds, 1.5, 12, 4), world: known(s.world, Object.keys(WORLDS), "meadow", `${n} world`), light: known(s.light, Object.keys(MOODS), "day", `${n} light`), effect: known(s.effect, ["none", ...Object.keys(EFFECTS)], "none", `${n} effect`), camera: known(s.camera, CAMERAS, "push-in", `${n} camera`), caption: word(s.caption, 160),
    cast: (Array.isArray(s.cast) ? s.cast : []).slice(0, 6).map((a) => { a = a || {}; const x = num(a.x, -20, 120, 50); return { who: known(a.who, Object.keys(CAST), "star", `${n} character`), x, to: num(a.to, -20, 120, x), action: known(a.action, Object.keys(ACTIONS), "idle", `${n} action`), then: pick(a.then, Object.keys(ACTIONS), ""), face: pick(a.face, FACES, "normal"), size: pick(a.size, SIZES, "normal"), enter: pick(a.enter, ENTERS, "none"), level: num(a.level, 0, 100, 80), say: word(a.say, 90), voice: pick(a.voice, SPEAKERS, "auto") }; }),
    props: (Array.isArray(s.props) ? s.props : []).slice(0, 8).map((p) => { p = p || {}; return { what: known(p.what, PROPS, "bush", `${n} prop`), x: num(p.x, -20, 120, 50), place: pick(p.place, PLACES, "ground"), size: pick(p.size, SIZES, "normal"), level: num(p.level, 0, 100, 0) }; }),
  }; });
  if (!shots.length) { notes.push("no shots, so one was added"); shots.push({ seconds: 4, world: "meadow", light: "day", effect: "none", camera: "push-in", caption: "", cast: [{ who: "star", x: 50, to: 50, action: "wave", then: "", face: "happy", size: "normal", enter: "pop", level: 80, say: "", voice: "auto" }], props: [] }); }
  return { film: { title: word(f.title, 90) || "Untitled", format: known(f.format, Object.keys(FORMATS), "vertical", "format"), captions: known(f.captions, STYLES, "clean", "captions"), transition: known(f.transition, TRANSITIONS, "fade", "transition"), accent: /^#[0-9a-f]{6}$/i.test(f.accent) ? f.accent.toLowerCase() : "#ffb03b", music: pick(f.music, ["calm", "happy", "magic", "tense", "none"], "happy"), language: pick(f.language, LANGUAGES.map((l) => l.code), "auto"), narrator: pick(f.narrator, ["none", ...SPEAKERS], "auto"), shots }, notes };
};

// ---- Text ----
const wrap = (c, text, width) => { const lines = []; let now = ""; const parts = /\s/.test(text) ? text.split(/\s+/) : [text]; const fits = (v) => c.measureText(v).width <= width; for (const part of parts) { const next = now ? `${now} ${part}` : part; if (fits(next)) { now = next; continue; } if (now) lines.push(now); now = ""; if (fits(part)) { now = part; continue; } const letters = typeof Intl !== "undefined" && Intl.Segmenter ? [...new Intl.Segmenter().segment(part)].map((q) => q.segment) : [...part]; for (const q of letters) { if (fits(now + q)) now += q; else { lines.push(now); now = q; } } } if (now) lines.push(now); return lines; };
const fit = (c, text, width, size, most, weight = 800) => { for (;;) { c.font = `${weight} ${size}px ${FONT}`; const lines = wrap(c, text, width); if (lines.length <= most || size < 22) return { lines: lines.slice(0, most + 1), size }; size *= 0.92; } };
const caption = (c, e, text, style, accent, t, long) => {
  if (!text || style === "none") return; const vertical = e.H > e.W, width = Math.min(e.W * 0.86, 1240), { lines, size } = fit(c, text, width - 70, vertical ? 54 : 56, 3), gap = size * 1.24, h = lines.length * gap, base = vertical ? e.H * 0.145 : e.H - h - 46, k = seg(t, 0.12, 0.5, ease.back), out = 1 - seg(t, long - 0.25, long);
  const wide = Math.max(...lines.map((v) => c.measureText(v).width)); c.save(); c.globalAlpha = clamp(k * 1.4) * out; c.translate(e.W / 2, base + h / 2); c.scale(0.86 + 0.14 * k, 0.86 + 0.14 * k); c.textAlign = "center"; c.textBaseline = "middle"; const w = wide + 76, H = h + 44;
  if (style === "clean") { box(c, -w / 2, -H / 2, w, H, 26); c.fillStyle = "rgba(24,16,46,0.8)"; c.fill(); }
  if (style === "bubble") { box(c, -w / 2, -H / 2, w, H, H / 2.6); c.fillStyle = "#ffffff"; c.fill(); c.strokeStyle = "#2a1a35"; c.lineWidth = 7; c.stroke(); }
  if (style === "storybook") { box(c, -w / 2, -H / 2, w, H, 12); c.fillStyle = "#fff4da"; c.fill(); c.strokeStyle = "#b98a4a"; c.lineWidth = 5; c.stroke(); box(c, -w / 2 + 9, -H / 2 + 9, w - 18, H - 18, 7); c.lineWidth = 2; c.stroke(); }
  lines.forEach((v, i) => { const y = (i - (lines.length - 1) / 2) * gap; c.lineJoin = "round"; if (style === "bold") { c.strokeStyle = "#1c1030"; c.lineWidth = size * 0.26; c.strokeText(v, 0, y); c.fillStyle = i % 2 ? accent : "#ffffff"; } else if (style === "neon") { c.shadowColor = accent; c.shadowBlur = 34; c.strokeStyle = accent; c.lineWidth = 8; c.strokeText(v, 0, y); c.fillStyle = "#ffffff"; } else c.fillStyle = style === "clean" ? "#ffffff" : "#2a1a35"; c.fillText(v, 0, y); c.shadowBlur = 0; }); c.restore();
};
const speech = (c, e, text, x, top, t) => { const { lines, size } = fit(c, text, Math.min(380, e.W * 0.42), e.H > e.W ? 32 : 38, 3, 700), gap = size * 1.2, w = Math.max(...lines.map((v) => c.measureText(v).width)) + 46, h = lines.length * gap + 32, k = seg(t, 0, 0.3, ease.back), bx = clamp(x, w / 2 + 24, e.W - w / 2 - 24), by = top - h / 2 - 34; if (k <= 0) return; c.save(); c.translate(x, top - 6); c.scale(k, k); c.translate(-x, -(top - 6)); c.beginPath(); c.roundRect(bx - w / 2, by - h / 2, w, h, 24); const tip = clamp(x, bx - w / 2 + 34, bx + w / 2 - 34); c.moveTo(tip - 17, by + h / 2 - 2); c.lineTo(x, top); c.lineTo(tip + 17, by + h / 2 - 2); c.lineJoin = "round"; c.strokeStyle = "#2a1a35"; c.lineWidth = 9; c.stroke(); c.fillStyle = "#ffffff"; c.fill(); c.font = `700 ${size}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#2a1a35"; lines.forEach((v, i) => c.fillText(v, bx, by + (i - (lines.length - 1) / 2) * gap)); c.restore(); };

// ---- One shot ----
const camera = (kind, k, t, e, focus) => { const mid = e.W / 2, y = e.H / 2, z = { hold: [1.06, 1.06], "push-in": [1.03, 1.24], "pull-back": [1.32, 1.04], "pan-left": [1.15, 1.15], "pan-right": [1.15, 1.15], "crane-down": [1.1, 1.14], "crane-up": [1.14, 1.1], follow: [1.16, 1.2], shake: [1.12, 1.12] }[kind], zoom = lerp(z[0], z[1], k), room = (e.W / 2) * (1 - 1 / zoom) + 40;
  let x = mid + clamp((focus - mid) * (kind === "push-in" ? k : kind === "pull-back" ? 1 - k : kind === "follow" ? 1 : 0.2), -room, room), v = y + (zoom - 1) * e.H * 0.2; if (kind === "pan-left") x = mid + lerp(120, -120, k); if (kind === "pan-right") x = mid + lerp(-120, 120, k); if (kind === "crane-down") v += lerp(-e.H * 0.34, 0, ease.out(clamp(k * 1.5))); if (kind === "crane-up") v += lerp(0, -e.H * 0.09, k); if (kind === "shake") { x += noise(t * 17, 1) * 15; v += noise(t * 17, 2) * 13; }
  return { x: x + noise(t * 0.4, 3) * 5, y: v + noise(t * 0.36, 4) * 5, zoom, roll: noise(t * 0.3, 5) * 0.004 }; };
const place = (a, i, s, t, e) => { const base = e.H > e.W ? 1.2 : 1.3, scale = SCALE[a.size] * base, travel = a.to !== a.x, long = Math.max(0.8, s.seconds * 0.55), go = clamp(t / long); let x = lerp(a.x, a.to, travel ? ease.sine(go) : 0) / 100 * e.W, y = 0, alpha = 1, grow = 1, action = travel && go < 1 && ["idle", "wave", "talk", "point", "cheer", "think", "laugh"].includes(a.action) ? "walk" : a.action, moving = travel && go < 1, dir = travel ? Math.sign(a.to - a.x) : 1, local = t;
  if (a.then && t > s.seconds * 0.55) { action = a.then; local = t - s.seconds * 0.55; }
  if (!travel && a.enter !== "none") { const wait = i * 0.18, q = seg(t, wait, wait + 0.9, ease.out); if (a.enter === "walk-left" || a.enter === "walk-right") { const side = a.enter === "walk-left" ? -1 : 1; x += side * (1 - q) * e.W * 0.55; if (q < 0.97) { action = CAST[a.who].floats ? action : "walk"; moving = true; dir = -side; } } if (a.enter === "drop") { const d = clamp((t - wait) / 0.5); y = -(1 - d * d) * e.H * 0.8; if (d < 1) action = "scared"; grow = 1 + ring(t, wait + 0.5, -0.16, 2.6, 5); } if (a.enter === "pop") grow = seg(t, wait, wait + 0.45, ease.back); if (a.enter === "rise") { y = (1 - seg(t, wait, wait + 0.9, ease.back)) * 330; alpha = seg(t, wait, wait + 0.2); } }
  return { x, y, alpha, action, scale: scale * Math.max(0.001, grow), dir, local, t }; };
const drawShot = (c, s, t, film, e0, lines) => {
  const m = MOODS[s.light], k = tinter(s.light), own = WORLDS[s.world].tags.some((v) => ["show", "tech", "space"].includes(v)), e = { ...e0, t, k, m, mood: s.light, accent: film.accent };
  const people = s.cast.map((a, i) => ({ a, i, p: place(a, i, s, t, e) })), focus = people.length ? people.reduce((q, v) => q + v.p.x, 0) / people.length : e.W / 2, view = makeView(c, e.W, e.H, camera(s.camera, ease.sine(clamp(t / s.seconds)), t, e, focus));
  const soft = (hex) => mix(k(hex), hex, own ? 0.8 : 0.62), things = (list, layer) => s.props.forEach((p, i) => { if (!list.includes(p.place)) return; const n = { ground: [0, 1], front: [150, 1.25], back: [-34, 0.8], air: [-e.G * 0.42, 0.9], hand: [0, 1] }[p.place], x = p.x / 100 * e.W, pop = seg(t, 0.1 + i * 0.1, 0.55 + i * 0.1, ease.back); prop(c, p.what, { x, y: e.G + 36 + n[0] + (p.place === "air" ? Math.sin(t * 1.4 + i) * 14 : 0), s: SCALE[p.size] * n[1] * (e.H > e.W ? 1.12 : 1.05) * (p.place === "air" ? pop : 1), k: soft, t: t + i, level: p.level / 100, dark: m.dark, age: t, shade: p.place !== "air" }); });
  const layers = WORLDS[s.world].layers(e); for (const [depth, draw] of layers) if (depth <= 1) view(depth, () => draw(c));
  view(1, () => { things(["back"]); things(["ground"]); for (const { a, i, p } of people) { const y = e.G + 52 + (i % 2) * 14 + p.y; const line = lines?.find((l) => l.who === i && t >= l.at && t < l.at + l.seconds); if (p.scale > 0.01) actor(c, a.who, { voice: lines ? (line ? Math.max(0.02, line.level(t - line.at)) : 0) : undefined, action: p.action, t: p.local, seed: i + 1, k: soft, level: a.level / 100, mood: a.face, flip: p.dir < 0 ? -1 : 1, scale: p.scale, x: p.x, y, alpha: p.alpha }); } things(["air", "front"]); });
  for (const [depth, draw] of layers) if (depth > 1) view(depth, () => draw(c));
  if (s.effect !== "none") EFFECTS[s.effect](e)(c);
  view(1, () => people.forEach(({ a, i, p }) => { if (a.say) speech(c, e, a.say, p.x, e.G + 40 + p.y - CAST[a.who].height * p.scale - (CAST[a.who].floats ? 76 : 8), t - (lines?.find((l) => l.who === i)?.at ?? 0.55 + i * 0.7)); }));
  return m;
};

/** Build a film from a recipe. draw(c, t) draws second t on a canvas of settings.width by settings.height. A quality of 0.5 is faster, for previews. */
export const createFilm = (input, { quality = 1, speech = null } = {}) => {
  const { film, notes } = normalise(input), shape = FORMATS[film.format], size = { ...shape, width: Math.round(shape.width * quality / 2) * 2, height: Math.round(shape.height * quality / 2) * 2 }, scale = size.width / size.W, e = { W: size.W, H: size.height / scale }; e.G = e.H * size.G;
  // With voices, lines are said one after another, and a shot waits until its last line is over.
  const said = speech?.length ? film.shots.map((s, i) => { let at = i ? 0.45 : 0.6; const lines = speech.filter((l) => l.shot === i).map((l) => { const line = { ...l, at }; at += l.seconds + 0.28; return line; }); if (lines.length) s.seconds = Math.max(s.seconds, at + 0.3); return lines; }) : null;
  let sum = 0; const starts = film.shots.map((s) => (sum += s.seconds) - s.seconds), seconds = sum, cues = [];
  const first = film.shots[0]; cues.push({ t: 0, sound: film.shots.some((s) => s.effect === "rain" || s.light === "storm") ? "rain" : film.shots.filter((s) => MOODS[s.light].dark > 0.8).length > film.shots.length / 2 ? "night" : "day", volume: WORLDS[first.world].indoor ? 0.4 : 1 });
  film.shots.forEach((s, i) => { const T = starts[i]; if (i && film.transition !== "cut") cues.push({ t: Math.max(0, T - 0.18), sound: "whoosh", volume: 0.4 }); s.cast.forEach((a, n) => { const at0 = T + n * 0.18; if (a.enter === "drop") cues.push({ t: at0 + 0.48, sound: "impact", volume: 0.6 }); if (["pop", "rise"].includes(a.enter)) cues.push({ t: at0 + 0.1, sound: "pop", volume: 0.7 }); if (a.say && !said) cues.push({ t: T + 0.55 + n * 0.7, sound: "chirp", volume: 0.55 }); if (["cheer", "dance"].includes(a.action) || a.then === "cheer") cues.push({ t: T + (a.then === "cheer" ? s.seconds * 0.55 : 0.3), sound: "shimmer", volume: 0.7 }); if (a.enter.startsWith("walk") || a.to !== a.x) for (let q = 0; q < 4; q++) cues.push({ t: at0 + q * 0.26, sound: "step", volume: 0.35 }); }); if (s.effect === "lightning") cues.push({ t: T + 0.05, sound: "impact" }); if (["sparkles", "fireworks"].includes(s.effect)) cues.push({ t: T + 0.25, sound: "shimmer", volume: 0.6 }); if (s.props.some((p) => ["chest", "door"].includes(p.what) && p.level > 0)) cues.push({ t: T + 0.2, sound: "creak", volume: 0.6 }); });
  const shotAt = (t) => { let i = film.shots.length - 1; while (i > 0 && t < starts[i]) i--; return i; }, spare = {};
  const draw = (c, time) => {
    const t = clamp(time, 0, seconds - 0.001), i = shotAt(t), local = t - starts[i], change = 0.4;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, size.width, size.height); c.scale(scale, scale); let m = drawShot(c, film.shots[i], local, film, e, said?.[i]);
    if (i && local < change && film.transition !== "cut") { // the shot before is laid over, then leaves
      const old = (spare.canvas ||= Object.assign(document.createElement("canvas"), { width: size.width, height: size.height })), o = old.getContext("2d"), q = ease.inOut(local / change); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, size.width, size.height); o.scale(scale, scale); drawShot(o, film.shots[i - 1], film.shots[i - 1].seconds - 0.001, film, e, said?.[i - 1]);
      c.save(); if (film.transition === "fade") c.globalAlpha = 1 - q; if (film.transition === "slide") c.translate(-q * e.W, 0); if (film.transition === "iris") { c.beginPath(); c.rect(0, 0, e.W, e.H); c.arc(e.W / 2, e.H * 0.58, q * Math.hypot(e.W, e.H) * 0.62, 0, TAU, true); c.clip(); } c.drawImage(old, 0, 0, e.W, e.H); c.restore();
    }
    c.setTransform(1, 0, 0, 1, 0, 0); finish(c, size.width, size.height, t, { bloom: m.bloom, vignette: m.vignette, grainAmount: 0.03 }); c.setTransform(scale, 0, 0, scale, 0, 0);
    caption(c, e, film.shots[i].caption, film.captions, film.accent, local, film.shots[i].seconds);
    const dark = Math.max(1 - seg(t, 0, 0.3), seg(t, seconds - 0.35, seconds)); if (dark > 0) { c.fillStyle = `rgba(14,8,30,${dark})`; c.fillRect(0, 0, e.W, e.H); } c.restore();
  };
  const voices = said ? said.flatMap((lines, i) => lines.map((l) => ({ t: starts[i] + l.at, seconds: l.seconds, pcm: l.pcm, rate: l.rate }))) : [];
  return { film, notes, voices, settings: { width: size.width, height: size.height, fps: 30, seconds }, cues: cues.sort((a, b) => a.t - b.t), starts, draw };
};
