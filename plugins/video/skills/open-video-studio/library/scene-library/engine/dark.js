// A black picture with only eyes in it: a power cut, a cave, a night in the forest. The light can go on at the end.
//   scene: { draw: "dark", options: { eyes: [{ x: 30, y: 40, size: 1, feel: "scared" }, { x: 68, y: 46, look: "left" }], photo: { world: "livingroom", cast: [{ who: "cat" }] }, on: 2.2 } }
// The pair with the number `main` opens wide and moves with the voice. Everything depends on the time alone.
import { clamp, ease, hash, oval, seg } from "./stage.js";

const TAU = Math.PI * 2, LOOKS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1], viewer: [0, 0] };
/** How far the eyes open, the size of the pupils, and the tilt of the lids. */
const FEELS = { calm: [0.8, 1, 0], scared: [1.1, 0.62, -0.16], angry: [0.62, 0.9, 0.34], sly: [0.45, 1, 0.12], happy: [0.72, 1.25, -0.06], sleepy: [0.34, 1.1, 0], sad: [0.72, 1.05, -0.3] };
const num = (v, low, high, or) => (Number.isFinite(+v) && v !== null && v !== "" ? clamp(+v, low, high) : or);

const pair = (c, e, i, { t, W, H, voice, main, alone }) => {
  const u = Math.min(W, H) / 1080, size = num(e.size, 0.3, 3, 1) * u, [wide, pupil, tilt] = FEELS[e.feel] || FEELS.calm, from = num(e.at, 0, 60, 0), age = t - from; if (age < 0) return;
  // Each pair blinks at its own time.
  const every = 2.4 + hash(i * 17 + 3) * 1.8, now = (t + hash(i * 31) * every) % every, shut = now < 0.16 ? Math.abs(now / 0.08 - 1) : 1, talks = main === i + 1, open = wide * shut * seg(age, 0, 0.18, ease.out) * (talks ? 1.08 + voice * 0.16 : alone ? 1 : 0.92);
  const shake = e.feel === "scared" ? Math.sin(t * 43 + i) * 2.4 * u : 0, x = (num(e.x, 0, 100, 50) / 100) * W + shake, y = (num(e.y, 0, 100, 45) / 100) * H + Math.sin(t * 1.3 + i * 2) * 5 * u - (talks ? voice * 9 * u : 0), [lx, ly] = LOOKS[e.look] || [Math.sin(t * 0.9 + i * 2.1) > 0.3 ? 0.7 : -0.5, 0];
  for (const s of [-1, 1]) {
    const ex = x + s * 62 * size, rx = 46 * size, ry = Math.max(2.5 * u, 56 * size * open);
    c.save(); c.translate(ex, y); c.rotate(s * tilt * 0.5); c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fillStyle = /^#[0-9a-f]{6}$/i.test(e.colour) ? e.colour : "#fffbe8"; c.fill(); c.clip();
    if (tilt) { c.fillStyle = "#07050f"; c.beginPath(); c.moveTo(-rx * 1.2, -ry * 1.2); c.lineTo(rx * 1.2, -ry * 1.2); c.lineTo(rx * 1.2, -ry * (0.75 + s * tilt * 1.2)); c.lineTo(-rx * 1.2, -ry * (0.75 - s * tilt * 1.2)); c.fill(); }
    const px = lx * rx * 0.36, py = ly * ry * 0.34, pr = 24 * size * pupil; oval(c, px, py, e.slit ? pr * 0.36 : pr, e.slit ? pr * 1.7 : pr * 1.08); c.fillStyle = "#130b1d"; c.fill(); oval(c, px - 8 * size, py - 11 * size, 7 * size, 8 * size); c.fillStyle = "#ffffff"; c.fill(); c.restore();
  }
};
const dark = (c, o) => {
  const { t, W, H, options } = o, eyes = (Array.isArray(options.eyes) ? options.eyes : []).filter((v) => v && typeof v === "object").slice(0, 12), main = Math.round(+options.main) || 0, on = options.photo ? num(options.on, 0, 120, 1.6) : Infinity, level = typeof o.voice === "number" ? clamp(o.voice) : clamp(+o.voice?.level || 0);
  c.fillStyle = "#07050f"; c.fillRect(0, 0, W, H);
  if (t < on) { eyes.forEach((e, i) => pair(c, e, i, { t, W, H, voice: level, main, alone: !main })); return; }
  // The lamp flickers once, and then it stays on.
  const age = t - on, lit = age < 0.09 ? 1 : age < 0.2 ? 0 : 1; if (lit) o.photo(c, options.photo, 0, 0, W, H, age + 0.6); else eyes.forEach((e, i) => pair(c, e, i, { t, W, H, voice: level, main, alone: !main }));
  c.fillStyle = `rgba(255,255,236,${0.85 * lit * (1 - seg(age, 0.2, 0.55))})`; c.fillRect(0, 0, W, H);
};
export const DARK = {
  dark: { label: "Only eyes in the dark", about: "A black picture with 1 to 12 pairs of eyes, for a power cut, a cave or a night in the forest. Each pair is { x, y, size, feel, look, at, colour, slit }: x and y are parts of the screen from 0 to 100, feel is calm, scared, angry, sly, happy, sleepy or sad, look is left, right, up, down or viewer, at is the second when it opens, and slit is for a cat. main is the number of the pair that speaks. With photo, a small shot { world, light, cast, props, framing }, the light goes on after `on` seconds", fields: ["eyes", "main", "photo", "on"], tags: ["story", "scary", "comedy", "night"], sample: { eyes: [{ x: 30, y: 38, feel: "scared" }, { x: 68, y: 33, size: 1.2, feel: "calm", look: "left" }, { x: 52, y: 56, size: 0.7, feel: "sly", look: "viewer", colour: "#d9ff6a", slit: true }] }, draw: dark },
};
