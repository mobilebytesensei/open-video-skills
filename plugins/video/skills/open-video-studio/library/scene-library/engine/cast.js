// Characters. Each one stands on y 0 and is about 260 units tall. Colours go through k(), which applies the light of the scene.
import { TAU, at, blink, box, clamp, curve, ease, eye, form, glow, hash, keys, leaf, limb, mix, mouth, oval, radial, ring, seg, shadow } from "./stage.js";
import { edge, inSolid, limbTint, paint } from "./look.js";
import ownAnimals, { BODIES, ENDS, HORNS, SNOUTS } from "./own-animals.js";

const INK = "#2a1a35", PI = Math.PI;
const rect = (c, x, y, w, h, r) => () => box(c, x, y, w, h, r);
const poly = (c, points) => () => { c.beginPath(); points.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); };
const BASE = { shade: "rgba(40,16,72,0.26)", rim: "rgba(255,248,225,0.5)", width: 5, size: 90, light: [-0.6, -0.8] }, solid = (c, k, path, fill, extra = {}) => paint(c, k, path, fill, extra, BASE);
const dot = (c, k, x, y, r, colour, ry = r) => { oval(c, x, y, r, ry); c.fillStyle = k(colour); c.fill(); };
/** Overlapping circles as one outlined shape: clouds, bushes, foam. */
export const puff = (c, k, circles, fill, line = INK) => { const all = (grow, dx = 0, dy = 0) => { c.beginPath(); for (const [x, y, q] of circles) { c.moveTo(x + dx + q + grow, y + dy); c.arc(x + dx, y + dy, Math.max(1, q + grow), 0, TAU); } c.fill("nonzero"); }; if (line) { c.fillStyle = k(line); all(3.5); } c.fillStyle = k(mix(fill, "#3a2a72", 0.2)); all(0); c.fillStyle = k(fill); all(-6, -4, -6); };
const stroke = (c, k, colour, width, path) => { c.save(); c.strokeStyle = k(colour); c.lineWidth = width; c.lineCap = c.lineJoin = "round"; c.beginPath(); path(); c.stroke(); c.restore(); };

// ---- Acting: every action is a function of time ----
const wobble = (t, speed, size) => Math.sin(t * speed * TAU) * size;
const REST = { y: 0, squash: 1, lean: 0, turn: 0, left: [-0.62, 0.3], right: [0.62, 0.3], look: [0, 0], lid: 0, smile: 0.6, open: 0, brow: 0, step: 0, glad: 0, wide: 1, tears: 0, round: 0 };
const beat = (t, length) => (t % length) / length;
export const ACTIONS = {
  idle: () => ({}),
  walk: (t) => ({ step: t * 1.7, y: -Math.abs(wobble(t, 0.85, 9)), lean: 0.04 + wobble(t, 0.85, 0.03), left: [-0.6 + wobble(t, 0.85, 0.25), 0.3], right: [0.6 + wobble(t, 0.85, 0.25), 0.3], look: [0.7, 0] }),
  run: (t) => ({ step: t * 3, y: -Math.abs(wobble(t, 1.5, 24)), lean: 0.16, squash: 1 + wobble(t, 3, 0.04), left: [-0.75, -0.05 + wobble(t, 1.5, 0.3)], right: [0.75, -0.05 - wobble(t, 1.5, 0.3)], look: [0.9, 0], open: 0.3 }),
  hop: (t) => { const k = beat(t, 0.8), air = clamp((k - 0.25) / 0.6), up = 4 * air * (1 - air); return { y: -78 * up, squash: k < 0.25 ? 1 - 0.2 * Math.sin((k / 0.25) * PI) : k > 0.85 ? 1 - 0.16 * Math.sin(((k - 0.85) / 0.15) * PI) : 1 + 0.12 * Math.abs(1 - 2 * air), left: [-0.7, 0.2 - 0.6 * up], right: [0.7, 0.2 - 0.6 * up], open: 0.4 * up }; },
  wave: (t) => ({ right: [0.78 + wobble(t, 2, 0.16), -0.72], lean: wobble(t, 1, 0.03), open: 0.45, smile: 0.9 }),
  point: (t) => { const k = seg(t, 0.15, 0.45, ease.back); return { right: [0.62 + 0.42 * k, 0.3 - 0.52 * k], look: [0.9 * k, -0.3 * k], lean: 0.07 * k, open: 0.25 * k }; },
  talk: (t) => ({ open: 0.12 + 0.5 * Math.abs(Math.sin(t * 9) * Math.sin(t * 3.7 + 1)), left: [-0.68, 0.12 + wobble(t, 0.7, 0.14)], right: [0.7, 0.05 + wobble(t + 0.3, 0.9, 0.18)], lean: wobble(t, 0.5, 0.03) }),
  think: (t) => ({ right: [0.24, -0.16], left: [-0.36, 0.22], look: [0.6, -0.85], lean: -0.05, smile: 0.1, brow: 0.5, turn: 0.07 + wobble(t, 0.3, 0.02) }),
  cheer: (t) => ({ left: [-0.68, -0.78 + wobble(t, 2.4, 0.08)], right: [0.68, -0.78 - wobble(t, 2.4, 0.08)], y: -Math.abs(wobble(t, 1.2, 34)), squash: 1 + wobble(t, 2.4, 0.05), open: 0.75, smile: 1, glad: 0.7 }),
  dance: (t) => ({ lean: wobble(t, 1, 0.15), y: -Math.abs(wobble(t, 1, 16)), left: [-0.72, -0.2 + wobble(t, 1, 0.5)], right: [0.72, -0.2 - wobble(t, 1, 0.5)], step: t * 1.2, glad: 0.5, open: 0.3, turn: wobble(t, 1, 0.08) }),
  laugh: (t) => ({ squash: 1 + wobble(t, 4, 0.035), open: 0.8, glad: 1, smile: 1, left: [-0.35, 0.2], right: [0.35, 0.2], turn: wobble(t, 1, 0.06) }),
  sad: (t) => ({ smile: -0.8, look: [0, 0.8], lid: 0.3, brow: 0.9, lean: 0.03, squash: 0.95 + wobble(t, 0.3, 0.01), left: [-0.42, 0.42], right: [0.42, 0.42], turn: 0.06, tears: 1 }),
  scared: (t) => ({ smile: -0.7, wide: 1.25, brow: 1, open: 0.35, left: [-0.34, -0.12], right: [0.34, -0.12], lean: wobble(t, 9, 0.012), look: [0.8, 0] }),
  surprised: (t) => ({ wide: 1.3, open: 0.65, smile: 0, brow: 0.6, y: -40 * Math.max(0, Math.sin(clamp(t / 0.4) * PI)), squash: 1 + ring(t, 0.4, -0.12, 2.5, 5), left: [-0.75, -0.3], right: [0.75, -0.3] }),
  angry: (t) => ({ smile: -0.6, brow: -1, left: [-0.5, 0.18], right: [0.5, 0.18], lean: wobble(t, 6, 0.008), squash: 1 + wobble(t, 0.6, 0.02) }),
  tired: (t) => ({ lid: 0.55, smile: -0.15, squash: 0.93 + wobble(t, 0.28, 0.025), left: [-0.5, 0.44], right: [0.5, 0.44], turn: 0.08 + wobble(t, 0.2, 0.04), look: [0, 0.6], open: 0.12 }),
  sleep: (t) => ({ lid: 1, smile: 0.2, squash: 0.92 + wobble(t, 0.3, 0.03), turn: 0.16, left: [-0.45, 0.42], right: [0.45, 0.42] }),
  fly: (t) => ({ y: -170 + wobble(t, 0.5, 20), lean: 0.24, left: [-0.55, 0.4], right: [0.95, -0.42], look: [0.7, -0.2], glad: 0.2, step: 0.25 }),
  float: (t) => ({ y: -120 + wobble(t, 0.22, 34), turn: wobble(t, 0.15, 0.2), left: [-0.8, 0 + wobble(t, 0.3, 0.1)], right: [0.8, -0.1 - wobble(t, 0.3, 0.1)] }),
  spin: (t) => ({ flat: Math.cos(t * 5), y: -Math.abs(wobble(t, 0.8, 14)), left: [-0.8, -0.1], right: [0.8, -0.1], glad: 0.5 }),
  nod: (t) => ({ turn: Math.max(0, wobble(t, 1.2, 0.09)), look: [0, 0.2], smile: 0.8 }),
  push: (t) => ({ lean: 0.22, left: [0.35, 0], right: [0.95, -0.02], step: t * 1.1, brow: -0.6, smile: 0, look: [0.9, 0] }),
  tell: (t) => ({ open: 0.12 + 0.5 * Math.abs(Math.sin(t * 9) * Math.sin(t * 3.7 + 1)), left: [-0.72 + wobble(t, 0.37, 0.14), -0.12 + wobble(t, 0.55, 0.34)], right: [0.74 + wobble(t + 0.4, 0.43, 0.14), -0.16 - wobble(t + 0.2, 0.5, 0.36)], lean: wobble(t, 0.32, 0.06), look: [wobble(t, 0.21, 0.5), wobble(t, 0.33, 0.2)] }),
  whisper: (t) => ({ open: 0.2, lean: 0.13 + wobble(t, 0.3, 0.015), right: [0.3, -0.3], left: [-0.4, 0.3], look: [Math.sin(t * 1.1) > 0.4 ? -0.8 : 0.5, 0], squash: 0.95 }),
  shrug: (t) => { const k = Math.max(0, Math.sin(clamp(beat(t, 2.1) / 0.6) * PI)); return { open: 0.2, left: [-0.72 - 0.14 * k, 0.2 - 0.32 * k], right: [0.72 + 0.14 * k, 0.2 - 0.32 * k], squash: 1 - 0.05 * k, turn: 0.07, look: [0.6, -0.5 * k] }; },
  plead: (t) => ({ open: 0.3, left: [-0.13, 0.02 + wobble(t, 1.6, 0.05)], right: [0.13, 0.02 + wobble(t, 1.6, 0.05)], lean: 0.1 + wobble(t, 0.8, 0.02), squash: 0.94, look: [0.3, -0.5] }),
  stomp: (t) => { const k = beat(t, 0.62), hit = Math.exp(-k * 7); return { open: 0.4, right: [0.95, -0.05 + 0.16 * hit], left: [-0.45, 0.24], lean: 0.09 + 0.05 * hit, y: -14 * Math.sin(Math.min(1, k * 1.6) * PI) * 0.6, squash: 1 - 0.07 * hit + wobble(t, 7, 0.006), look: [0.7, 0] }; },
  cry: (t) => ({ open: 0.25, left: [-0.27, -0.3], right: [0.27, -0.3], lean: 0.05 + wobble(t, 3.4, 0.014), squash: 0.93 + Math.abs(wobble(t, 1.7, 0.03)), look: [0, 0.7], tears: 1 }),
  proud: (t) => ({ open: 0.2, left: [-0.42, 0.16], right: [0.42, 0.16], lean: -0.07, squash: 1.05 + wobble(t, 0.35, 0.012), turn: -0.05, look: [0.2, -0.4] }),
  lean: (t) => ({ open: 0.2, lean: 0.12 + wobble(t, 0.18, 0.03), left: [-0.42, 0.16 + wobble(t, 0.3, 0.05)], right: [0.5 + wobble(t, 0.24, 0.05), 0.02 + wobble(t, 0.27, 0.07)], look: [wobble(t, 0.16, 0.7), 0.1] }),
  // Everyday acting. sit lowers the body onto its legs, roll lays it down, and holds puts any prop in the right hand.
  sit: (t) => ({ sit: 1, seat: 1, left: [-0.46, 0.42], right: [0.46, 0.42], squash: 0.98 + wobble(t, 0.3, 0.008) }),
  kneel: (t) => ({ sit: 1.25, left: [-0.4, 0.3], right: [0.4, 0.3], lean: 0.05, look: [0.2, 0.3] }),
  lie: (t) => ({ roll: 1, left: [-0.5, 0.42], right: [0.5, 0.42], squash: 0.98 + wobble(t, 0.28, 0.02), look: [0, -0.5] }),
  eat: (t) => { const k = Math.max(0, Math.sin(beat(t, 1.5) * TAU)); return { right: [0.45 - 0.34 * k, 0.12 - 0.62 * k], left: [-0.4, 0.3], open: k > 0.72 ? 0.6 : 0.14 + 0.12 * Math.abs(wobble(t, 2.6, 1)), smile: 0.7, look: [0.2, 0.4 - 0.4 * k], prop: "apple" }; },
  drink: (t) => { const k = seg(beat(t, 3.2), 0.12, 0.3) * (1 - seg(beat(t, 3.2), 0.68, 0.86)); return { right: [0.5 - 0.36 * k, 0.1 - 0.58 * k], turn: -0.12 * k, lid: 0.5 * k, open: 0.1 * k, smile: 0.7, look: [0.2, 0.2 - 0.5 * k], prop: "mug" }; },
  cook: (t) => ({ right: [0.42 + wobble(t, 1.2, 0.12), 0.08 + Math.cos(t * 1.2 * TAU) * 0.05], left: [-0.5, 0.18], look: [0.4, 0.7], lean: 0.06, prop: "ladle" }),
  type: (t) => ({ left: [-0.22 + wobble(t, 4.3, 0.03), 0.06 + wobble(t, 6.1, 0.03)], right: [0.22 + wobble(t, 5.2, 0.03), 0.06 - wobble(t, 5.6, 0.03)], look: [wobble(t, 0.5, 0.35), 0.7], lean: 0.05, smile: 0.2 }),
  call: (t) => ({ right: [0.24, -0.62], left: [-0.62, 0.12 + wobble(t, 0.6, 0.16)], open: 0.12 + 0.4 * Math.abs(Math.sin(t * 8) * Math.sin(t * 3.1)), turn: 0.08, look: [0.6, -0.3], prop: "mobile" }),
  photo: (t) => ({ right: [0.24, -0.42], left: [-0.24, -0.42], lid: 0.12, smile: 0.7, squash: 1 - 0.05 * Math.max(0, Math.sin(clamp((beat(t, 2.4) - 0.4) / 0.2) * PI)), look: [0, -0.2], prop: "camera" }),
  carry: (t) => ({ left: [-0.05, -0.02], right: [0.2, -0.02], lean: -0.08, brow: 0.3, smile: 0.1, squash: 0.97, prop: "parcel", both: 1 }),
  give: (t) => { const k = seg(t, 0.15, 0.6, ease.back); return { right: [0.5 + 0.5 * k, 0.2 - 0.3 * k], lean: 0.08 * k, look: [0.8, 0], smile: 0.8, prop: "gift" }; },
  take: (t) => { const k = seg(t, 0.2, 0.6) * (1 - 0.6 * seg(t, 0.9, 1.3)); return { left: [-0.4 + 0.2 * k, 0.2 - 0.2 * k], right: [0.5 + 0.45 * k, 0.2 - 0.25 * k], lean: 0.07 * k, look: [0.7, 0.1] }; },
  throw: (t) => { const k = beat(t, 1.6), back = seg(k, 0, 0.35), go = seg(k, 0.35, 0.5, ease.out); return { right: [0.6 - 0.9 * back + 1.3 * go, 0.1 - 0.75 * back + 0.35 * go], left: [-0.6 + 0.7 * back, 0.1], lean: -0.14 * back + 0.32 * go, look: [0.8, -0.3], prop: k < 0.45 ? "ball" : "" }; },
  catch: (t) => { const k = seg(beat(t, 1.6), 0.3, 0.55, ease.back); return { left: [-0.3, 0.1 - 0.8 * k], right: [0.3, 0.1 - 0.8 * k], look: [0.3, -0.9], wide: 1.15, open: 0.3 * k, y: -14 * k }; },
  clap: (t) => { const k = Math.abs(Math.sin(t * 2.6 * PI)); return { left: [-0.06 - 0.32 * k, -0.12], right: [0.06 + 0.32 * k, -0.12], smile: 1, open: 0.35, glad: 0.5, squash: 1 + 0.02 * k }; },
  facepalm: (t) => { const k = seg(t, 0.1, 0.45, ease.back); return { right: [0.62 - 0.56 * k, 0.3 - 0.94 * k], turn: 0.1 * k, lid: 0.9 * k, smile: -0.5, lean: 0.06 * k, squash: 1 - 0.04 * k, left: [-0.5, 0.4] }; },
  namaste: (t) => { const k = seg(t, 0, 0.4); return { left: [-0.62 + 0.58 * k, 0.3 - 0.36 * k], right: [0.62 - 0.58 * k, 0.3 - 0.36 * k], lid: 0.35 * k, smile: 0.8, turn: 0.04 * Math.sin(t), lean: 0.07 * k }; },
  pray: (t) => ({ sit: 1.25, left: [-0.04, -0.06], right: [0.04, -0.06], lid: 1, smile: 0.35, turn: 0.05, squash: 0.98 + wobble(t, 0.25, 0.01) }),
  bow: (t) => { const k = seg(t, 0.1, 0.6) * (1 - seg(t, 1.7, 2.3)); return { lean: 0.5 * k, squash: 1 - 0.12 * k, left: [-0.42, 0.4], right: [0.42 - 0.3 * k, 0.4 - 0.3 * k], lid: 0.8 * k, look: [0, 0.6 * k] }; },
  hide: (t) => ({ sit: 0.9, left: [-0.26, -0.5], right: [0.26, -0.5], squash: 0.86 + wobble(t, 8, 0.006), brow: 1, smile: -0.4, wide: 1.2, look: [Math.sin(t * 1.7), 0] }),
  sneak: (t) => ({ step: t * 0.8, y: -Math.abs(wobble(t, 0.4, 7)), lean: 0.22, squash: 0.9, left: [-0.2, -0.24 + wobble(t, 0.8, 0.05)], right: [0.5, -0.2 - wobble(t, 0.8, 0.05)], look: [Math.sin(t * 2) * 0.9, 0], smile: 0.3, brow: -0.3 }),
  fall: (t) => { const k = seg(t, 0.1, 0.55, ease.in); return { roll: k, y: -30 * Math.sin(clamp(t / 0.55) * PI), wide: 1.3, open: 0.7 * (1 - seg(t, 0.6, 0.9)), left: [-0.8, -0.5 * (1 - k)], right: [0.8, -0.5 * (1 - k)], squash: 1 + ring(t, 0.55, -0.1, 2.5, 5), smile: -0.4 }; },
  getup: (t) => { const k = seg(t, 0.2, 1.1); return { roll: 1 - k, squash: 1 - 0.14 * Math.sin(k * PI), left: [-0.6, 0.4], right: [0.6, 0.4], brow: 0.4, smile: 0.2 }; },
  jump: (t) => { const k = beat(t, 0.95), air = clamp((k - 0.2) / 0.65), up = 4 * air * (1 - air); return { y: -120 * up, squash: k < 0.2 ? 1 - 0.18 * Math.sin((k / 0.2) * PI) : 1 + 0.08 * up, left: [-0.6, 0.2 - 1.05 * up], right: [0.6, 0.2 - 1.05 * up], open: 0.75, smile: 1, glad: 0.7 }; },
  shiver: (t) => ({ lean: wobble(t, 11, 0.02), squash: 0.95, left: [-0.12, -0.02], right: [0.12, 0.04], smile: -0.4, brow: 0.7, open: 0.12 + 0.1 * Math.abs(wobble(t, 7, 1)), lid: 0.2 }),
  yawn: (t) => { const k = Math.max(0, Math.sin(clamp(beat(t, 3) / 0.7) * PI)); return { open: 0.95 * k, lid: 0.35 + 0.65 * k, right: [0.5 - 0.3 * k, 0.3 - 0.75 * k], left: [-0.6, 0.3 - 0.9 * k], turn: -0.1 * k, squash: 1 + 0.05 * k, smile: 0 }; },
  shout: (t) => ({ open: 0.75 + 0.2 * Math.abs(wobble(t, 3, 1)), left: [-0.24, -0.4], right: [0.24, -0.4], lean: 0.1 + wobble(t, 5, 0.012), squash: 1.04, brow: -0.6, lid: 0.15, wide: 1.1 }),
  love: (t) => ({ left: [-0.1, -0.1], right: [0.1, -0.1], lean: wobble(t, 0.6, 0.06), glad: 0.7, smile: 1, blush: 1, turn: wobble(t, 0.6, 0.06) }),
  hold: () => ({ right: [0.44, 0.02], left: [-0.52, 0.32] }),
  read: (t) => ({ left: [-0.26, 0.2], right: [0.26, 0.2], look: [Math.sin(t * 1.3) * 0.5, 0.75], smile: 0.4, holds: "book" }),
};

/** Faces. Each one is a set of numbers for the eyes, brows and mouth. */
export const EXPRESSIONS = { happy: { smile: 0.85, brow: 0.15 }, excited: { smile: 1, brow: 0.35, wide: 1.16 }, sad: { smile: -0.7, brow: 0.85, lid: 0.22 }, crying: { smile: -0.85, brow: 1.05, lid: 0.34, tears: 1 }, worried: { smile: -0.35, brow: 0.7 }, scared: { smile: -0.55, brow: 1.05, wide: 1.27 }, surprised: { smile: 0.05, brow: 0.6, wide: 1.32 }, angry: { smile: -0.55, brow: -1.05, lid: 0.08 }, tender: { smile: 0.55, brow: 0.35, lid: 0.28, glad: 0.25 }, sly: { smile: 0.5, brow: -0.45, lid: 0.4 }, proud: { smile: 0.75, brow: -0.15, lid: 0.18 }, sleepy: { lid: 0.52, smile: -0.05 }, shy: { smile: 0.4, brow: 0.55, lid: 0.3, blush: 1 }, disgusted: { smile: -0.6, brow: -0.5, lid: 0.42, open: 0.12 }, confused: { smile: -0.15, brow: 0.5, tilt: 0.12, wide: 1.08 }, love: { smile: 1, brow: 0.3, glad: 0.75, blush: 1 }, laughing: { smile: 1, glad: 1, open: 0.7, brow: 0.3 }, smug: { smile: 0.7, brow: -0.3, lid: 0.55 }, asleep: { lid: 1, smile: 0.1 } };

// ---- Bodies ----
const face = (c, k, p, { y, size = 25, gap = 38, x = 0, skin, iris = "#5a3420", lash = false, cheeks = "#ff8f9a", mouthY = 38, mouthW = 34, brows = true, browColour = INK, teeth = true, edge = false }) => {
  const lx = p.look[0], ly = p.look[1], line = k(INK), sad = p.brow;
  for (const s of [-1, 1]) {
    const ex = x + s * gap + lx * 5, ey = y + ly * 4;
    eye(c, ex, ey, size, { look: p.look, lid: Math.max(p.lid, blink(p.time, p.seed + 2)), wide: p.wide, smile: p.glad, iris: k(iris), line, skin: k(skin) });
    if (lash && p.lid < 0.9) stroke(c, k, INK, 4, () => { c.moveTo(ex + s * size * 0.72, ey - size * 0.62); c.lineTo(ex + s * size * 1.12, ey - size * 0.92); });
    if (brows) stroke(c, k, browColour, 6, () => { const by = ey - size * (1.22 + 0.15 * (p.wide - 1) * 4); c.moveTo(ex - s * size * 0.6, by - sad * 8 + (sad < 0 ? 5 : 0)); c.quadraticCurveTo(ex, by - 6, ex + s * size * 0.62, by + sad * 6); });
    if (cheeks) { c.save(); c.globalAlpha *= 0.45 + 0.45 * (p.blush || 0); dot(c, k, x + s * (gap + size * 0.75), y + size * 1.15, size * (0.42 + 0.2 * (p.blush || 0)), cheeks, size * (0.26 + 0.12 * (p.blush || 0))); c.restore(); }
    if (p.tears) { const q = (p.time * 0.6 + (s > 0 ? 0.5 : 0)) % 1; c.save(); c.globalAlpha *= Math.sin(q * PI); dot(c, k, ex, ey + size + q * 46, 6, "#8fd8ff", 9); c.restore(); }
  }
  mouth(c, x + lx * 6, y + mouthY, mouthW, { open: p.open, smile: p.smile, round: p.round, line, teeth, edge });
};
const legs = (c, k, p, { hip = 62, gap = 24, colour, shoe = "#c8413b", width = 18 }) => { for (const s of [-1, 1]) { const a = p.step ? Math.sin(p.step * TAU + (s > 0 ? PI : 0)) : 0, lift = p.step ? Math.max(0, Math.cos(p.step * TAU + (s > 0 ? PI : 0))) * 20 : 0, fx = s * gap * (1 + 0.55 * (p.sit || 0)) + a * 26, fy = -8 - lift - (p.sit || 0) * 34; limb(c, [s * gap * 0.85, -hip], [fx, fy], { upper: hip * 0.5, lower: hip * 0.54, bend: p.sit ? -s : -1, width, fill: limbTint(k, colour), line: edge(k, colour, INK), outline: 4 }); solid(c, k, () => { c.beginPath(); c.ellipse(fx + 6, fy + 1, 22, 11, a * 0.12, 0, TAU); }, shoe, { width: 4, size: 24 }); } };
const arms = (c, k, p, { y, x, colour, hand = "#fff6e6", reach = 118, width = 17, only }) => { for (const s of [-1, 1]) { if (only && only !== s) continue; const g = s < 0 ? p.left : p.right, from = [s * x, y], aim = p.aim?.[s < 0 ? 0 : 1], to = aim || [g[0] * reach + s * (x - 40), y + 20 + g[1] * reach], r = limb(c, from, to, { upper: reach * 0.42, lower: reach * 0.46, bend: -s, width, fill: limbTint(k, colour), line: edge(k, colour, INK), outline: 4 }); solid(c, k, () => oval(c, r.end[0], r.end[1], 13), hand, { width: 4, size: 20 }); if (s > 0) p.grip = r.end; else p.gripLeft = r.end; } };

/** Objects and small creatures: a body with a face, arms and legs. */
const thing = ({ draw, face: f, arm = {}, leg = {}, colour, limbs = "#3b2b52", height = 210, tags = [] }) => ({ height, tags, kind: "thing", stiff: !leg, draw: (c, p, k) => {
  if (leg) legs(c, k, p, { colour: limbs, ...leg }); const lift = leg ? (leg.hip || 62) - 8 : 0;
  at(c, 0, -lift, 0, 1, 1, () => { draw(c, k, p); face(c, k, p, { skin: colour, ...f }); }); if (arm) arms(c, k, p, { colour: limbs, x: 62, ...arm, y: -lift + (arm.y ?? -84) });
} });

/** People: one drawing, many looks. */
const HAIR = {
  short: (c, k, h) => solid(c, k, () => curve(c, [[-66, -14], [-72, -62], [-34, -98], [30, -100], [70, -66], [66, -14], [54, -50], [20, -62], [-20, -52], [-54, -40]]), h),
  spiky: (c, k, h) => solid(c, k, poly(c, [[-66, -8], [-80, -60], [-58, -64], [-62, -104], [-28, -88], [-6, -120], [16, -90], [48, -108], [50, -72], [78, -64], [66, -8], [48, -48], [-46, -46]]), h),
  bun: (c, k, h) => { solid(c, k, () => oval(c, 0, -112, 30, 26), h); HAIR.short(c, k, h); },
  curly: (c, k, h) => { for (let i = 0; i < 11; i++) { const a = PI * (0.97 + 1.06 * (i / 10)); solid(c, k, () => oval(c, Math.cos(a) * 64, -34 + Math.sin(a) * 58, 25), h, { width: 4 }); } dot(c, k, 0, -66, 48, h, 22); },
  bald: () => {},
  afro: (c, k, h) => { for (let i = 0; i < 15; i++) { const a = PI * (0.86 + 1.28 * (i / 14)); solid(c, k, () => oval(c, Math.cos(a) * 78, -46 + Math.sin(a) * 74, 30), h, { width: 4 }); } dot(c, k, 0, -88, 70, h, 44); },
  wavy: (c, k, h) => solid(c, k, () => curve(c, [[-68, 0], [-84, -34], [-70, -58], [-76, -86], [-40, -92], [-16, -112], [14, -94], [48, -106], [62, -76], [84, -60], [70, -34], [70, 0], [52, -42], [26, -34], [2, -58], [-28, -38], [-52, -44]]), h),
  bob: (c, k, h) => solid(c, k, () => curve(c, [[-62, 34], [-86, 26], [-84, -60], [-40, -102], [40, -102], [84, -60], [86, 26], [62, 34], [58, -30], [34, -42], [0, -46], [-34, -42], [-58, -30]]), h),
  side: (c, k, h) => solid(c, k, () => curve(c, [[-66, -12], [-74, -60], [-44, -96], [18, -112], [70, -78], [68, -12], [56, -44], [34, -62], [-14, -42], [-56, -30]]), h),
  mohawk: (c, k, h) => solid(c, k, poly(c, [[-16, -52], [-34, -96], [-18, -92], [-20, -126], [0, -104], [10, -134], [18, -98], [36, -110], [20, -52]]), h),
  topknot: (c, k, h) => { solid(c, k, () => oval(c, 0, -112, 20, 24), h); solid(c, k, () => curve(c, [[-62, -24], [-62, -66], [-24, -92], [24, -92], [62, -66], [62, -24], [40, -56], [-40, -56]]), h); },
};
HAIR.long = HAIR.pony = HAIR.braids = HAIR.short;
const BACK = { long: (c, k, h) => solid(c, k, () => curve(c, [[-76, -50], [-40, -100], [40, -100], [76, -50], [84, 60], [60, 86], [-60, 86], [-84, 60]]), h), pony: (c, k, h, p) => at(c, 58, -58, 0.5 + Math.sin(p.time * 3) * 0.08, 1, 1, () => solid(c, k, () => curve(c, [[0, -14], [46, 0], [62, 60], [34, 112], [14, 60]]), h)), braids: (c, k, h) => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) solid(c, k, () => oval(c, s * (72 + i * 2), 0 + i * 26, 17 - i, 16), h, { width: 4 }); } };
const HAT = {
  turban: (c, k, q) => { solid(c, k, () => curve(c, [[-74, -38], [-80, -84], [-30, -124], [36, -122], [80, -80], [72, -38], [0, -62]]), q); for (const o of [0, 16, 32]) stroke(c, k, mix(q, INK, 0.35), 4, () => { c.moveTo(-68 + o * 0.6, -52 - o); c.quadraticCurveTo(0, -78 - o * 1.1, 68 - o * 0.4, -48 - o * 0.9); }); },
  cap: (c, k, q) => { solid(c, k, () => { c.beginPath(); c.arc(0, -46, 68, PI, 0); c.closePath(); }, q); solid(c, k, rect(c, 6, -58, 92, 15, 8), mix(q, INK, 0.2)); },
  chef: (c, k) => { solid(c, k, () => curve(c, [[-58, -60], [-84, -112], [-46, -150], [0, -134], [46, -152], [84, -112], [58, -60]]), "#fffaf0"); solid(c, k, rect(c, -60, -76, 120, 30, 8), "#f2ead8"); },
  straw: (c, k) => { solid(c, k, () => oval(c, 0, -52, 116, 22), "#e8bd62"); solid(c, k, () => curve(c, [[-56, -56], [-48, -108], [48, -108], [56, -56]]), "#f0cb74"); stroke(c, k, "#b8483a", 12, () => { c.moveTo(-54, -64); c.quadraticCurveTo(0, -56, 54, -64); }); },
  crown: (c, k) => { solid(c, k, poly(c, [[-60, -58], [-70, -122], [-34, -90], [0, -134], [34, -90], [70, -122], [60, -58]]), "#ffc93d"); for (const x of [-34, 0, 34]) dot(c, k, x, -72, 7, "#e0405a"); },
  hijab: (c, k, q) => solid(c, k, () => { c.beginPath(); c.ellipse(0, -14, 84, 92, 0, 0, TAU); c.ellipse(0, -4, 58, 62, 0, 0, TAU, true); }, q),
  helmet: (c, k) => { c.save(); c.globalAlpha *= 0.28; dot(c, k, 0, -12, 96, "#bfe6ff"); c.restore(); stroke(c, k, "#f4f6fb", 13, () => c.arc(0, -12, 96, 0, TAU)); stroke(c, k, INK, 4, () => c.arc(0, -12, 103, 0, TAU)); stroke(c, k, "#ffffff", 9, () => c.arc(0, -12, 76, PI * 1.12, PI * 1.38)); },
  feather: (c, k, q) => { at(c, 44, -84, 0.5, 1, 1, () => { solid(c, k, () => curve(c, [[0, 6], [-15, -28], [0, -72], [13, -28]]), "#e8763c", { width: 4 }); stroke(c, k, "#fff3dc", 3, () => { c.moveTo(0, 0); c.lineTo(0, -52); }); }); solid(c, k, () => curve(c, [[-58, -54], [-50, -100], [-14, -116], [4, -102], [26, -114], [52, -92], [58, -54]]), q); solid(c, k, () => curve(c, [[-98, -58], [-50, -66], [50, -66], [98, -58], [54, -40], [-54, -40]]), mix(q, INK, 0.14)); stroke(c, k, "#f0cf8a", 9, () => { c.moveTo(-53, -68); c.quadraticCurveTo(0, -60, 53, -68); }); },
  band: (c, k, q) => { stroke(c, k, q, 15, () => { c.moveTo(-68, -48); c.quadraticCurveTo(0, -78, 68, -48); }); },
};
const TOP = {
  tee: () => {},
  kurta: (c, k, q) => { stroke(c, k, mix(q, "#ffffff", 0.55), 6, () => { c.moveTo(0, -132); c.lineTo(0, -92); }); for (const y of [-122, -108, -96]) dot(c, k, 0, y, 4, "#ffd76a"); },
  saree: (c, k, q, p, two) => { c.save(); solid(c, k, () => curve(c, [[-44, -140], [-10, -138], [62, -50], [58, -20], [20, -40]]), two, { width: 4 }); stroke(c, k, "#ffd15c", 6, () => { c.moveTo(-14, -136); c.quadraticCurveTo(36, -90, 60, -34); }); c.restore(); },
  suit: (c, k) => { solid(c, k, poly(c, [[-20, -138], [20, -138], [0, -84]]), "#fbfbff", { width: 4 }); solid(c, k, poly(c, [[-7, -132], [7, -132], [10, -98], [0, -86], [-10, -98]]), "#d0404a", { width: 3 }); },
  coat: (c, k) => { solid(c, k, poly(c, [[-18, -138], [18, -138], [10, -44], [-10, -44]]), "#6fb7d8", { width: 4 }); stroke(c, k, "#4a5566", 5, () => { c.moveTo(-24, -134); c.quadraticCurveTo(-30, -84, 0, -86); c.quadraticCurveTo(26, -90, 24, -134); }); dot(c, k, 0, -82, 8, "#c9d2dc"); },
  apron: (c, k, q, p, two) => solid(c, k, rect(c, -36, -112, 72, 84, 12), two, { width: 4 }),
  overalls: (c, k, q, p, two) => { solid(c, k, rect(c, -36, -98, 72, 60, 8), two, { width: 4 }); for (const s of [-1, 1]) { stroke(c, k, two, 10, () => { c.moveTo(s * 28, -96); c.lineTo(s * 34, -136); }); dot(c, k, s * 28, -92, 5, "#ffd15c"); } },
  space: (c, k) => { solid(c, k, rect(c, -30, -112, 60, 38, 9), "#c8d2e2", { width: 4 }); dot(c, k, -14, -94, 6, "#ff5a5a"); dot(c, k, 2, -94, 6, "#5fd07a"); dot(c, k, 18, -94, 6, "#ffd15c"); },
  star: (c, k) => { dot(c, k, 0, -98, 25, "#ffd15c"); solid(c, k, poly(c, Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 8 : 18, a = i * PI / 5 - PI / 2; return [Math.cos(a) * r, -98 + Math.sin(a) * r]; })), "#e8483f", { width: 3 }); },
  hoodie: (c, k, q) => { solid(c, k, () => curve(c, [[-46, -142], [0, -120], [46, -142], [40, -118], [0, -104], [-40, -118]]), mix(q, INK, 0.12), { width: 4 }); solid(c, k, poly(c, [[-28, -72], [28, -72], [36, -46], [-36, -46]]), mix(q, INK, 0.14), { width: 4 }); for (const s of [-1, 1]) stroke(c, k, "#fff6e6", 4, () => { c.moveTo(s * 10, -110); c.lineTo(s * 12, -84); }); },
  uniform: (c, k, q, p, two) => { solid(c, k, poly(c, [[-26, -140], [0, -118], [26, -140], [18, -106], [-18, -106]]), "#fbfbff", { width: 4 }); solid(c, k, poly(c, [[-6, -118], [6, -118], [8, -78], [0, -68], [-8, -78]]), two, { width: 3 }); solid(c, k, rect(c, 14, -106, 20, 18, 3), mix(q, "#ffffff", 0.35), { width: 3 }); },
  sports: (c, k, q, p, two) => { for (const s of [-1, 1]) stroke(c, k, two, 8, () => { c.moveTo(s * 34, -134); c.lineTo(s * 42, -48); }); solid(c, k, rect(c, -16, -112, 32, 40, 4), "#ffffff", { width: 3 }); stroke(c, k, two, 7, () => { c.moveTo(-5, -102); c.lineTo(6, -102); c.lineTo(-2, -82); }); },
  jacket: (c, k, q, p, two) => { solid(c, k, poly(c, [[-18, -140], [18, -140], [12, -40], [-12, -40]]), two, { width: 4 }); for (const s of [-1, 1]) solid(c, k, poly(c, [[s * 16, -140], [s * 34, -128], [s * 16, -102]]), mix(q, "#ffffff", 0.18), { width: 3 }); },
  sherwani: (c, k, q) => { stroke(c, k, "#ffd76a", 9, () => { c.moveTo(-14, -138); c.lineTo(0, -128); c.lineTo(14, -138); }); stroke(c, k, "#ffd76a", 5, () => { c.moveTo(0, -128); c.lineTo(0, -32); }); for (let i = 0; i < 5; i++) dot(c, k, 0, -120 + i * 18, 4.5, "#fff3c4"); },
  dress: (c, k, q) => { for (const x of [-30, 4, 34]) dot(c, k, x, -58 + Math.abs(x) * 0.2, 6, mix(q, "#ffffff", 0.6)); },
};
/** Small things that a person can wear. */
const EXTRAS = {
  earrings: (c, k) => { for (const s of [-1, 1]) dot(c, k, s * 68, 18, 6, "#ffd15c"); }, flower: (c, k) => { for (let i = 0; i < 5; i++) dot(c, k, 48 + Math.cos(i * TAU / 5) * 10, -66 + Math.sin(i * TAU / 5) * 10, 8, "#ff8fae"); dot(c, k, 48, -66, 6, "#ffd15c"); },
  headphones: (c, k) => { stroke(c, k, INK, 11, () => c.arc(0, -14, 82, PI * 1.05, PI * 1.95)); for (const s of [-1, 1]) solid(c, k, rect(c, s * 74 - 13, -26, 26, 46, 11), "#e8483f"); }, sunglasses: (c, k) => { for (const s of [-1, 1]) solid(c, k, rect(c, s * 27 - 24, -22, 48, 32, 12), "#1d1a28", { width: 4 }); stroke(c, k, "#1d1a28", 5, () => { c.moveTo(-4, -8); c.lineTo(4, -8); }); },
  tilak: (c, k) => stroke(c, k, "#d9442e", 7, () => { c.moveTo(0, -58); c.lineTo(0, -34); }), freckles: (c, k) => { for (const s of [-1, 1]) for (const [x, y] of [[34, 16], [44, 22], [26, 23]]) dot(c, k, s * x, y, 2.6, "#a8603a"); },
};
const BODY = { necklace: (c, k) => { for (let i = -3; i <= 3; i++) dot(c, k, i * 9, -128 + 16 - Math.abs(i) * 4, 5, "#ffd15c"); }, scarf: (c, k, q) => { solid(c, k, rect(c, -42, -150, 84, 22, 11), q); solid(c, k, rect(c, 12, -138, 22, 56, 8), q); }, bag: (c, k, q) => { stroke(c, k, q, 7, () => { c.moveTo(-30, -136); c.lineTo(44, -62); }); solid(c, k, rect(c, 26, -70, 50, 42, 8), q); }, garland: (c, k) => { for (let i = -6; i <= 6; i++) dot(c, k, i * 6.4, -132 + 62 - (i * i) * 1.7, 7.5, i % 2 ? "#ff9a2e" : "#ffc93d"); }, belt: (c, k) => { solid(c, k, rect(c, -46, -56, 92, 14, 4), "#5a3a2a", { width: 3 }); solid(c, k, rect(c, -10, -59, 20, 20, 3), "#ffd15c", { width: 3 }); } };
const AGES = { child: { size: 0.82, head: 1.06 }, teen: { size: 0.92 }, adult: {}, elder: { size: 0.93, hair: "#d9d6dd" } }, BUILDS = { slim: 0.86, normal: 1, broad: 1.16, round: 1.34 };
/** What a recipe may say about its own people and animals. Shown in schema.json. */
export const DESIGN = { ages: Object.keys(AGES), builds: Object.keys(BUILDS), hair: ["short", "spiky", "bun", "curly", "bald", "long", "pony", "braids", "afro", "wavy", "bob", "side", "mohawk", "topknot"], tops: ["tee", "kurta", "saree", "suit", "coat", "apron", "overalls", "space", "star", "hoodie", "uniform", "sports", "jacket", "sherwani", "dress"], hats: ["none", "turban", "cap", "chef", "straw", "crown", "hijab", "helmet", "band", "feather"], extras: [...Object.keys(EXTRAS), ...Object.keys(BODY), "crack"], ears: ["cat", "dog", "fox", "round", "long", "big", "crest", "tuft", "none", "leaf"], tails: ["long", "bush", "short", "none", "fan"], shapes: ["round", "box", "tall", "drop", "star", "cloud", "pot", "cup", "bottle", "leaf"], bodies: BODIES, horns: HORNS, snouts: SNOUTS, ends: ENDS };
/** The small drawings on clothes and faces, for the 3D figures. */
export const DETAILS = { TOP, EXTRAS, BODY };
const person = (o) => { const wide = BUILDS[o.build] || 1, big = o.head || AGES[o.age]?.head || 1; const q = { skin: "#d99a6c", hair: "#2d1c22", style: "short", top: "tee", colour: "#e8694a", two: "#3a5f9c", legs: "#33456e", shoe: "#c8413b", size: 1, iris: "#4a2c1a", ...AGES[o.age], ...o }; const skirt = q.top === "saree" || q.top === "dress" || q.top === "coat" || q.top === "kurta";
  return { height: 285 * q.size, size: q.size, kind: "person", design: q, tags: q.tags || [], draw: (c, p, k) => at(c, 0, 0, 0, q.size, q.size, () => {
    if (q.cape) solid(c, k, () => curve(c, [[-40, -136], [40, -136], [86 + Math.sin(p.time * 4) * 10, -14], [0, -26], [-86 + Math.sin(p.time * 4 + 1) * 10, -14]]), q.cape);
    if (q.pack) solid(c, k, rect(c, -58, -136, 116, 88, 20), q.pack);
    at(c, 0, -196, p.turn, 1, 1, () => { if (q.hat !== "hijab" || !q.age) BACK[q.style]?.(c, k, q.hair, p); });
    const seated = p.seat && p.sit > 0.5; if (!seated) legs(c, k, p, { hip: 56, gap: 22, colour: q.legs, shoe: q.shoe });
    const torso = (draw) => (wide === 1 ? draw() : at(c, 0, 0, 0, wide, 1, draw)), skull = (draw) => (big === 1 && !p.tilt ? draw() : at(c, 0, 0, p.tilt || 0, big, big, draw));
    torso(() => { solid(c, k, () => curve(c, skirt ? [[-34, -142], [34, -142], [50, -92], [62, -30], [0, -22], [-62, -30], [-50, -92]] : [[-38, -140], [38, -140], [50, -90], [44, -42], [0, -36], [-44, -42], [-50, -90]]), q.colour);
    TOP[q.top]?.(c, k, q.colour, p, q.two); for (const id of q.extras || []) BODY[id]?.(c, k, q.extraColour || q.two); });
    if (seated) for (const s of [-1, 1]) { const swing = Math.sin(p.time * 1.7 + s) * 2; solid(c, k, rect(c, s * 21 - 12, -66, 24, 30, 12), q.legs, { width: 4 }); solid(c, k, rect(c, s * 21 - 9 + swing, -54, 18, 22, 6), q.legs, { width: 4 }); solid(c, k, () => { c.beginPath(); c.ellipse(s * 22 + swing + s * 3, -36, 18, 11, 0, 0, TAU); }, q.shoe, { width: 4, size: 24 }); }
    arms(c, k, p, { y: -122, x: 42 * wide, colour: q.sleeve || q.colour, hand: q.skin, reach: 104, only: -1 });
    at(c, 0, -196, p.turn, 1, 1, () => skull(() => {
      for (const s of [-1, 1]) if (q.hat !== "hijab") solid(c, k, () => oval(c, s * 66, -4, 13, 17), q.skin, { width: 4 });
      solid(c, k, () => curve(c, [[-62, -22], [-46, -76], [46, -76], [62, -22], [50, 36], [0, 58], [-50, 36]]), q.skin);
      if (q.beard) solid(c, k, () => curve(c, [[-58, 2], [-46, 48], [0, 80], [46, 48], [58, 2], [34, 24], [0, 17], [-34, 24]]), q.beard, { width: 4 });
      if (q.style !== "bald" && q.hat !== "hijab") HAIR[q.style](c, k, q.hair); if (q.hat && q.hat !== "helmet") HAT[q.hat](c, k, q.hatColour || q.colour);
      face(c, k, p, { y: -4, size: 20, gap: 27, skin: q.skin, iris: q.iris, lash: q.lash, mouthY: 33, mouthW: 30, browColour: q.beard || (q.style === "bald" ? "#5a4636" : q.hair) });
      if (q.bindi) dot(c, k, 0, -34, 5, "#d32f3c"); if (q.moustache) stroke(c, k, q.moustache, 9, () => { c.moveTo(-20, 24); c.quadraticCurveTo(-8, 14, 0, 20); c.quadraticCurveTo(8, 14, 20, 24); });
      if (q.glasses) { for (const s of [-1, 1]) stroke(c, k, q.glasses, 5, () => c.arc(s * 27, -4, 25, 0, TAU)); stroke(c, k, q.glasses, 5, () => { c.moveTo(-3, -6); c.lineTo(3, -6); }); }
      if (q.mask) { c.save(); c.globalCompositeOperation = "destination-over"; c.restore(); stroke(c, k, q.mask, 9, () => { c.moveTo(-60, -28); c.quadraticCurveTo(0, -46, 60, -28); }); }
      for (const id of q.extras || []) EXTRAS[id]?.(c, k); if (q.hat === "helmet") HAT.helmet(c, k);
    }));
    arms(c, k, p, { y: -122, x: 42 * wide, colour: q.sleeve || q.colour, hand: q.skin, reach: 104, only: 1 });
  }) }; };

/** Animals: one plush body, many ears, tails and marks. */
const EARS = { cat: [[-52, -40], [-58, -102], [-12, -70]], dog: null, fox: [[-56, -36], [-66, -112], [-8, -68]] };
const animal = (o) => { const q = { belly: "#fff3e0", ear: "cat", inner: "#f5a6a6", tail: "long", size: 1, nose: "#3a2230", iris: "#4a2c1a", ...o };
  return { height: (q.antlers ? 292 : 240) * q.size, size: q.size, kind: "animal", design: q, tags: ["animal", ...(q.tags || [])], draw: (c, p, k) => at(c, 0, 0, 0, q.size, q.size, () => {
    const wag = Math.sin(p.time * 5) * 0.18;
    if (q.tail === "long") { stroke(c, k, INK, 27, () => { c.moveTo(34, -34); c.quadraticCurveTo(112, -20 + wag * 50, 96 + wag * 60, -100); }); stroke(c, k, q.colour, 18, () => { c.moveTo(34, -34); c.quadraticCurveTo(112, -20 + wag * 50, 96 + wag * 60, -100); }); }
    if (q.tail === "bush") at(c, 44, -44, 0.5 + wag, 1, 1, () => { solid(c, k, () => curve(c, [[0, 10], [50, 4], [84, -52], [66, -104], [28, -70], [0, -20]]), q.colour); dot(c, k, 66, -82, 15, q.belly, 20); });
    if (q.tail === "fan") for (const a of [0.5, 0.85, 1.2]) at(c, 34, -50, a + wag * 0.5, 1, 1, () => solid(c, k, () => curve(c, [[-9, 0], [-16, -58], [0, -84], [16, -58], [9, 0]]), mix(q.colour, INK, 0.2), { width: 4 }));
    if (q.shell) solid(c, k, () => curve(c, [[-98, -28], [-104, -80], [-72, -128], [0, -146], [72, -128], [104, -80], [98, -28], [0, -12]]), q.shell, { detail: () => { for (const s of [-1, 1]) for (const [x, y] of [[78, -100], [84, -56]]) dot(c, k, s * x, y, 15, mix(q.shell, "#fff3dc", 0.35), 18); } });
    if (q.tail === "short") solid(c, k, () => oval(c, 52, -44, 19), q.colour);
    if (q.mane) for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + wag * 0.2; solid(c, k, () => oval(c, Math.cos(a) * 80, -152 + Math.sin(a) * 74, 31), q.mane, { width: 4 }); }
    for (const s of [-1, 1]) { const lift = p.step ? Math.max(0, Math.sin(p.step * TAU + (s > 0 ? PI : 0))) * 18 : 0; solid(c, k, () => oval(c, s * (29 + 14 * (p.sit || 0)), -12 - lift - (p.sit || 0) * 12, 27, 15), q.foot || q.colour); }
    solid(c, k, () => curve(c, [[-46, -98], [46, -98], [60, -46], [44, -10], [-44, -10], [-60, -46]]), q.colour); dot(c, k, 0, -48, 35, q.belly, 33);
    if (q.spots) for (const [x, y] of [[-46, -72], [-50, -46], [-36, -28], [46, -72], [50, -46], [36, -28]]) dot(c, k, x, y, 5, q.spots);
    arms(c, k, p, { y: -88, x: 42, colour: q.colour, hand: q.foot || q.colour, reach: 88, width: 21 });
    at(c, 0, -150, p.turn, 1, 1, () => {
      for (const s of [-1, 1]) at(c, 0, 0, 0, s, 1, () => {
        if (EARS[q.ear]) { solid(c, k, poly(c, EARS[q.ear].map(([x, y]) => [-x, y])), q.colour); c.save(); c.globalAlpha *= 0.8; poly(c, EARS[q.ear].map(([x, y]) => [-x * 0.86 - 5, y * 0.86 - 7]))(); c.fillStyle = k(q.inner); c.fill(); c.restore(); }
        if (q.ear === "dog") at(c, 58, -48, -0.25 + wag * 0.4, 1, 1, () => solid(c, k, () => curve(c, [[-14, -10], [14, -8], [30, 46], [8, 68], [-12, 36]]), q.patch || q.colour));
        if (q.ear === "round") { solid(c, k, () => oval(c, 50, -56, 25), q.patch || q.colour); dot(c, k, 50, -54, 13, q.inner); }
        if (q.ear === "long") at(c, 26, -58, 0.14 + wag * 0.3, 1, 1, () => { solid(c, k, () => oval(c, 0, -52, 18, 56), q.colour); dot(c, k, 0, -48, 9, q.inner, 40); });
        if (q.ear === "big") at(c, 58, -8, wag * 0.5, 1, 1, () => { solid(c, k, () => curve(c, [[-6, -44], [48, -62], [82, -10], [58, 48], [4, 38]]), q.colour); dot(c, k, 38, -6, 26, q.inner, 34); });
        if (q.ear === "crest" && s > 0) for (const [a, h] of [[-0.45, 44], [0, 58], [0.45, 44]]) at(c, 0, -62, a + wag * 0.3, 1, 1, () => solid(c, k, () => oval(c, 0, -h * 0.5, 12, h * 0.62), q.crest, { width: 4 }));
        if (q.antlers) for (const [col, w] of [[INK, 17], [q.antlers, 9]]) stroke(c, k, col, w, () => { c.moveTo(24, -64); c.quadraticCurveTo(30, -104, 62, -138); c.moveTo(33, -100); c.quadraticCurveTo(22, -118, 26, -140); c.moveTo(46, -121); c.quadraticCurveTo(66, -118, 82, -112); });
        if (q.ear === "leaf") at(c, 54, -46, 1.05 + wag * 0.3, 1, 1, () => { solid(c, k, () => curve(c, [[-10, 6], [-20, -30], [0, -68], [20, -30], [10, 6]]), q.colour); dot(c, k, 0, -28, 9, q.inner, 22); });
        if (q.ear === "tuft") solid(c, k, poly(c, [[26, -62], [68, -98], [58, -44]]), q.colour);
      });
      solid(c, k, () => curve(c, [[-66, -6], [-54, -60], [0, -76], [54, -60], [66, -6], [44, 42], [0, 54], [-44, 42]]), q.colour);
      if (q.patch && q.eyePatch) for (const s of [-1, 1]) at(c, s * 29, -6, s * 0.35, 1, 1, () => dot(c, k, 0, 0, 27, q.patch, 33));
      if (q.stripes) for (const s of [-1, 0, 1]) stroke(c, k, q.stripes, 8, () => { c.moveTo(s * 22, -70 + Math.abs(s) * 4); c.lineTo(s * 17, -48); });
      if (q.spots) for (const [x, y] of [[-14, -58], [14, -58], [0, -46]]) dot(c, k, x, y, 5, q.spots);
      if (q.disc) for (const s of [-1, 1]) dot(c, k, s * 28, -4, 34, q.disc);
      if (q.ear !== "big" && !q.beak) dot(c, k, 0, 24, 33, q.belly, 24);
      face(c, k, p, { y: -8, size: 20, gap: 29, skin: q.colour, iris: q.iris, mouthY: q.beak ? 58 : 34, mouthW: q.beak ? 1 : 28, teeth: false, brows: !q.beak });
      if (q.beak) { const o2 = p.open * 12; solid(c, k, poly(c, [[-18, 12], [18, 12], [0, 40]]), q.beak, { width: 4 }); if (o2 > 2) solid(c, k, poly(c, [[-12, 24 + o2], [12, 24 + o2], [0, 42 + o2]]), mix(q.beak, INK, 0.2), { width: 4 }); }
      else if (q.trunk) { const tip = Math.sin(p.time * 2) * 16 + (p.open > 0.4 ? 30 : 0); for (const [col, w] of [[INK, 39], [q.colour, 30]]) stroke(c, k, col, w, () => { c.moveTo(0, 18); c.quadraticCurveTo(4, 76, 34 + tip, 78 - Math.max(0, tip)); }); }
      else dot(c, k, 0, 14, 11, q.nose, 8);
      if (q.whisk) for (const s of [-1, 1]) for (const y of [16, 26]) stroke(c, k, INK, 3, () => { c.moveTo(s * 34, y); c.lineTo(s * 70, y - 5 + (y - 16)); });
      if (q.scarf) { solid(c, k, rect(c, -48, 42, 96, 22, 10), q.scarf); solid(c, k, rect(c, 18, 52, 24, 48, 8), q.scarf); }
    });
  }) }; };

const swim = (o) => ({ height: 120, floats: true, tags: ["animal", "sea"], draw: (c, p, k) => at(c, 0, -80, Math.sin(p.time * 2) * 0.05, 1, 1, () => { const w = Math.sin(p.time * 7) * 0.4; at(c, -70, 0, w, 1, 1, () => solid(c, k, poly(c, [[8, 0], [-52, -42], [-38, 0], [-52, 42]]), o.fin)); solid(c, k, () => curve(c, [[-20, -58], [10, -84], [34, -50]]), o.fin); solid(c, k, () => curve(c, [[-78, 0], [-30, -52], [44, -48], [84, 2], [44, 48], [-30, 48]]), o.colour, { detail: () => { if (o.band) for (const x of [-34, 10]) { c.fillStyle = k(o.band); c.fillRect(x, -70, 20, 140); } } }); at(c, -4, 14, 0.5 + w * 0.7, 1, 1, () => solid(c, k, () => oval(c, -14, 8, 24, 13), o.fin)); face(c, k, p, { x: 44, y: -8, size: 17, gap: 18, skin: o.colour, mouthY: 28, mouthW: 22, brows: false, teeth: false }); }) });

const gold = "#ffc540";
export const CAST = {
  // people
  girl: person({ size: 0.82, style: "braids", top: "dress", colour: "#ffb03b", legs: "#d99a6c", lash: true, tags: ["child"] }),
  boy: person({ size: 0.82, style: "spiky", colour: "#3fa7d6", legs: "#4a5a8c", tags: ["child"] }),
  schoolgirl: person({ size: 0.84, style: "pony", top: "suit", colour: "#34558b", legs: "#e9eef8", pack: "#e0564a", lash: true, tags: ["child", "school"] }),
  toddler: person({ size: 0.66, style: "curly", top: "overalls", colour: "#ffe08a", two: "#5aa9a0", skin: "#a86a44", legs: "#5aa9a0", tags: ["child"] }),
  woman: person({ style: "long", colour: "#c74a7c", legs: "#3a3558", lash: true, tags: ["adult"] }),
  man: person({ colour: "#4a8f6a", legs: "#3b4560", skin: "#b9784e", tags: ["adult"] }),
  mother: person({ style: "bun", top: "saree", colour: "#b8323f", two: "#e5743f", legs: "#b8323f", lash: true, bindi: true, tags: ["adult", "india"] }),
  father: person({ top: "kurta", colour: "#f1e4c8", legs: "#e6dcc6", moustache: "#2d1c22", tags: ["adult", "india"] }),
  grandma: person({ style: "bun", hair: "#d9d6dd", top: "saree", colour: "#7a5aa6", two: "#a987cf", legs: "#7a5aa6", glasses: "#6a4a2a", size: 0.92, tags: ["elder", "india"] }),
  grandpa: person({ style: "bald", beard: "#e8e4e0", top: "kurta", colour: "#d8b98a", legs: "#efe6d4", glasses: "#4a3a30", size: 0.94, tags: ["elder"] }),
  farmer: person({ hat: "straw", top: "overalls", colour: "#d9534a", two: "#3f6fa8", legs: "#3f6fa8", skin: "#a8673f", tags: ["job"] }),
  villager: person({ hat: "turban", hatColour: "#e0632f", top: "kurta", colour: "#f4ecd8", legs: "#f4ecd8", moustache: "#3a2a2a", skin: "#9c5f3a", tags: ["adult", "india"] }),
  doctor: person({ style: "long", top: "coat", colour: "#fbfcff", legs: "#5a7fa0", lash: true, tags: ["job", "health"] }),
  teacher: person({ style: "bun", colour: "#3f8f8a", top: "kurta", glasses: "#8a3040", legs: "#2f5f6a", lash: true, tags: ["job", "school"] }),
  chef: person({ hat: "chef", top: "apron", colour: "#fdfdfd", two: "#e0564a", legs: "#4a4a5a", moustache: "#3a2a2a", tags: ["job", "food"] }),
  coder: person({ style: "curly", colour: "#5b4b9c", glasses: "#222634", legs: "#3a4a6a", tags: ["job", "tech"] }),
  businesswoman: person({ style: "short", top: "suit", colour: "#2f3f66", legs: "#2f3f66", lash: true, skin: "#8f5a3a", tags: ["job", "work"] }),
  businessman: person({ top: "suit", colour: "#4a4f63", legs: "#4a4f63", skin: "#f0c09a", hair: "#6a4028", tags: ["job", "work"] }),
  courier: person({ hat: "cap", hatColour: "#f28c28", colour: "#f28c28", legs: "#3a3f55", pack: "#d6452f", tags: ["job"] }),
  artist: person({ style: "pony", hair: "#a8432f", hat: "band", hatColour: "#4ab5a5", top: "apron", colour: "#f5e6c8", two: "#7fb0d8", skin: "#f3c9a4", lash: true, tags: ["job"] }),
  astronaut: person({ hat: "helmet", top: "space", colour: "#eef2f9", legs: "#dfe6f2", shoe: "#8a97b0", tags: ["job", "space"] }),
  hero: person({ top: "star", colour: "#2f62c4", legs: "#2f62c4", cape: "#e8483f", mask: "#e8483f", style: "spiky", tags: ["fantasy"] }),
  king: person({ hat: "crown", beard: "#8a5a34", hair: "#8a5a34", colour: "#8a2f4a", cape: "#c23a4a", legs: "#5a2338", tags: ["fantasy"] }),
  queen: person({ hat: "crown", style: "long", top: "dress", colour: "#6a4ab0", cape: "#c9a2ff", legs: "#6a4ab0", lash: true, tags: ["fantasy"] }),
  student: person({ hat: "hijab", hatColour: "#4aa0a8", colour: "#e2c08f", top: "kurta", pack: "#7a5a9c", lash: true, tags: ["school"] }),
  hunter: person({ hat: "feather", hatColour: "#5f7a45", top: "jacket", colour: "#7a6a48", two: "#d9c49a", legs: "#4f4636", shoe: "#4a3226", beard: "#5a3524", hair: "#5a3524", skin: "#c08a60", extras: ["bag"], extraColour: "#8a5a34", tags: ["job", "forest"] }),
  // animals
  cat: animal({ colour: "#f2a04a", stripes: "#c96f28", whisk: true }), dog: animal({ colour: "#e9c48c", ear: "dog", patch: "#9c6238" }), rabbit: animal({ colour: "#f3eef5", ear: "long", tail: "short" }),
  bear: animal({ colour: "#a8703f", ear: "round", tail: "short", belly: "#e8c79c", size: 1.08 }), panda: animal({ colour: "#fbfbf8", ear: "round", patch: "#2f2a3a", eyePatch: true, foot: "#2f2a3a", tail: "short", inner: "#2f2a3a" }),
  fox: animal({ colour: "#ee7a34", ear: "fox", tail: "bush", foot: "#5a2c22" }), lion: animal({ colour: "#f5bd57", ear: "round", mane: "#b8622a", size: 1.1 }), tiger: animal({ colour: "#f79a3c", ear: "round", stripes: "#4a2a24", whisk: true, size: 1.06 }),
  elephant: animal({ colour: "#8fa7c4", ear: "big", trunk: true, inner: "#e3b4c0", belly: "#a9bed6", tail: "short", size: 1.14 }), monkey: animal({ colour: "#8a5a3a", ear: "round", belly: "#f0cfa2", inner: "#f0cfa2" }),
  owl: animal({ colour: "#8a6a9c", ear: "tuft", beak: "#f2a93b", disc: "#d9c2e6", belly: "#d9c2e6", tail: "none", foot: "#f2a93b", iris: "#d9861f" }), penguin: animal({ colour: "#36456a", ear: "none", beak: "#ff9d3c", disc: "#f7f9ff", belly: "#f7f9ff", tail: "none", foot: "#ff9d3c", scarf: "#e0505a", size: 0.9 }),
  parrot: animal({ colour: "#3fb45f", ear: "crest", crest: "#ffcb3d", disc: "#f4fbe8", beak: "#e8483f", belly: "#b8e08a", tail: "short", foot: "#e88a5a", size: 0.82 }), mouse: animal({ colour: "#b9b4c6", ear: "round", whisk: true, size: 0.72 }),
  deer: animal({ colour: "#c98a55", belly: "#f7e6cc", ear: "leaf", inner: "#f3c4a4", tail: "short", foot: "#5a3a2c", antlers: "#e8cfa4", spots: "#f9ecd6", size: 1.02, tags: ["forest"] }), crow: animal({ colour: "#3f3d57", belly: "#5d5a7c", ear: "none", disc: "#5d5a7c", beak: "#a99a86", tail: "fan", foot: "#8c7f72", iris: "#6a4a2a", size: 0.82 }),
  tortoise: animal({ colour: "#9dbb62", belly: "#efe3b4", ear: "none", tail: "none", shell: "#8a6238", foot: "#7f9c4c", size: 0.84, tags: ["garden"] }),
  fish: swim({ colour: "#ff8a3c", fin: "#ffb347", band: "#fff3e0" }), bluefish: swim({ colour: "#4a8fe0", fin: "#ffd24a" }),
  bee: { height: 120, floats: true, tags: ["animal", "garden"], draw: (c, p, k) => at(c, 0, -80, 0.06, 1, 1, () => { for (const s of [-1, 1]) at(c, -6, -34, s * 0.5 + Math.sin(p.time * 60) * 0.25, 1, 1, () => { c.save(); c.globalAlpha *= 0.7; dot(c, k, 0, -34, 20, "#e6f7ff", 36); c.restore(); }); solid(c, k, () => oval(c, 0, 0, 62, 46), "#ffcb3d", { detail: () => { c.fillStyle = k("#3a2a2a"); c.fillRect(-46, -50, 17, 100); c.fillRect(-14, -50, 17, 100); } }); face(c, k, p, { x: 30, y: -6, size: 14, gap: 14, skin: "#ffcb3d", mouthY: 22, mouthW: 18, brows: false }); }) },
  // things
  battery: thing({ colour: "#e9edf5", tags: ["energy", "tech"], draw: (c, k, p) => { const low = p.level ?? 0.25, full = clamp(low); solid(c, k, rect(c, -24, -206, 48, 26, 8), "#8e99ad"); solid(c, k, rect(c, -58, -186, 116, 186, 24), "#39435c"); c.save(); box(c, -46, -174, 92, 162, 15); c.clip(); c.fillStyle = k("#222a3e"); c.fillRect(-60, -190, 120, 200); const h = 162 * full, col = full < 0.3 ? "#ff5a4a" : full < 0.65 ? "#ffc23d" : "#5fdc7a"; c.fillStyle = k(col); c.fillRect(-60, -12 - h, 120, h + 20); for (let i = 0; i < 4; i++) dot(c, k, -30 + i * 20, -12 - ((p.time * 26 + i * 31) % Math.max(8, h)), 4, mix(col, "#ffffff", 0.5)); c.restore(); solid(c, k, rect(c, -42, -140, 84, 82, 24), "#e9edf5", { width: 4 }); }, face: { y: -108, size: 18, gap: 21, mouthY: 27, mouthW: 26 } }),
  bulb: thing({ colour: "#ffe27a", tags: ["idea", "energy"], draw: (c, k, p) => { const on = p.level ?? 1; if (on > 0.05) glow(c, 0, -120, 190, "#ffd45a", 0.5 * on); solid(c, k, rect(c, -28, -44, 56, 44, 8), "#a9b2c2"); for (const y of [-32, -18]) stroke(c, k, "#6a7488", 5, () => { c.moveTo(-26, y); c.lineTo(26, y - 5); }); solid(c, k, () => curve(c, [[-32, -48], [-72, -106], [-52, -172], [0, -196], [52, -172], [72, -106], [32, -48]]), mix("#b9bfca", "#ffe27a", on)); }, face: { y: -124, size: 22, gap: 26, mouthY: 34 } }),
  key: thing({ colour: gold, tags: ["story"], draw: (c, k) => { solid(c, k, rect(c, -13, -74, 26, 78, 6), gold); solid(c, k, rect(c, 10, -34, 32, 14, 4), gold); solid(c, k, rect(c, 10, -10, 24, 14, 4), gold); solid(c, k, () => { c.beginPath(); c.ellipse(0, -134, 70, 64, 0, 0, TAU); }, gold); for (const s of [-1, 1]) solid(c, k, () => oval(c, s * 72, -134, 15), "#e89f2a"); }, face: { y: -140, size: 21, gap: 26, mouthY: 33 }, arm: { y: -100, x: 14 } }),
  lock: thing({ colour: "#e89f3c", tags: ["safety"], draw: (c, k, p) => { stroke(c, k, INK, 34, () => { c.moveTo(-36, -120); c.lineTo(-36, -164); c.arc(0, -164, 36, PI, 0); c.lineTo(36, p.level > 0.5 ? -150 : -120); }); stroke(c, k, "#b8c4dc", 23, () => { c.moveTo(-36, -120); c.lineTo(-36, -164); c.arc(0, -164, 36, PI, 0); c.lineTo(36, p.level > 0.5 ? -150 : -120); }); solid(c, k, rect(c, -74, -128, 148, 128, 28), "#5a6796"); solid(c, k, rect(c, -58, -114, 116, 100, 20), "#e89f3c", { width: 4 }); }, face: { y: -76, size: 21, gap: 26, mouthY: 32 } }),
  phone: thing({ colour: "#9fdcff", tags: ["tech"], draw: (c, k) => { solid(c, k, rect(c, -60, -206, 120, 206, 22), "#33405f"); solid(c, k, rect(c, -48, -186, 96, 164, 10), "#9fdcff", { width: 3 }); solid(c, k, rect(c, -16, -199, 32, 8, 4), "#1c2540", { width: 2 }); for (let i = 0; i < 3; i++) solid(c, k, rect(c, -38 + i * 28, -56, 20, 20, 6), ["#ff7a6a", "#ffd15c", "#6fd08a"][i], { width: 3, size: 16 }); }, face: { y: -128, size: 20, gap: 23, mouthY: 31 } }),
  laptop: thing({ colour: "#bfe3ff", tags: ["tech", "work"], draw: (c, k) => { solid(c, k, rect(c, -92, -146, 184, 124, 14), "#4a5878"); solid(c, k, rect(c, -80, -134, 160, 100, 8), "#bfe3ff", { width: 3 }); solid(c, k, poly(c, [[-104, -22], [104, -22], [118, 0], [-118, 0]]), "#c3ccdc"); }, face: { y: -92, size: 21, gap: 28, mouthY: 31 }, arm: { x: 90, y: -110 }, leg: { gap: 44 } }),
  robot: thing({ colour: "#dfe9f7", tags: ["tech"], limbs: "#7d8cab", draw: (c, k, p) => { stroke(c, k, INK, 6, () => { c.moveTo(0, -190); c.lineTo(0, -224); }); dot(c, k, 0, -230, 11, Math.sin(p.time * 6) > 0 ? "#ff6a5a" : "#ffd15c"); solid(c, k, rect(c, -50, -78, 100, 78, 18), "#8fa6cc"); dot(c, k, 0, -38, 17, "#5fe0c0"); solid(c, k, rect(c, -74, -190, 148, 106, 28), "#8fa6cc"); solid(c, k, rect(c, -58, -176, 116, 78, 20), "#dfe9f7", { width: 4 }); }, face: { y: -144, size: 20, gap: 28, iris: "#1f8fb0", mouthY: 28, brows: false }, arm: { x: 50, y: -64, hand: "#dfe9f7" } }),
  coin: thing({ colour: gold, tags: ["money"], draw: (c, k) => { solid(c, k, () => oval(c, 0, -92, 88), "#e5a02c"); solid(c, k, () => oval(c, 0, -92, 70), gold, { width: 4 }); }, face: { y: -100, size: 23, gap: 28, mouthY: 36 }, arm: { x: 80, y: -86 } }),
  piggybank: thing({ colour: "#ff9fb4", tags: ["money"], draw: (c, k) => { for (const s of [-1, 1]) solid(c, k, poly(c, [[s * 34, -138], [s * 72, -184], [s * 78, -122]]), "#ff86a0"); solid(c, k, () => oval(c, 0, -82, 100, 80), "#ff9fb4"); solid(c, k, rect(c, -24, -168, 48, 11, 5), "#5a2a3c", { width: 2 }); solid(c, k, () => oval(c, 0, -64, 30, 22), "#ff7f9c", { width: 4 }); for (const s of [-1, 1]) dot(c, k, s * 10, -64, 5, "#8a2f4c", 8); }, face: { y: -104, size: 20, gap: 44, mouthY: 72, mouthW: 30 }, arm: { x: 92, y: -78 }, leg: { gap: 42, hip: 48 } }),
  book: thing({ colour: "#fff6de", tags: ["school"], draw: (c, k) => { solid(c, k, rect(c, -80, -166, 160, 166, 10), "#c23f4f"); solid(c, k, rect(c, -66, -156, 138, 146, 6), "#fff6de", { width: 4 }); solid(c, k, rect(c, -80, -166, 24, 166, 8), "#9c2c3e", { width: 4 }); solid(c, k, poly(c, [[40, -156], [60, -156], [60, -114], [50, -124], [40, -114]]), "#ffc540", { width: 3 }); }, face: { y: -92, x: 6, size: 21, gap: 27, mouthY: 33 }, arm: { x: 78 } }),
  pencil: thing({ colour: "#ffd45a", tags: ["school"], draw: (c, k) => { solid(c, k, rect(c, -36, -176, 72, 146, 6), "#ffc22e"); solid(c, k, rect(c, -36, -206, 72, 34, 12), "#ff8fa0"); solid(c, k, rect(c, -38, -178, 76, 16, 3), "#c3ccdc", { width: 4 }); solid(c, k, poly(c, [[-36, -30], [36, -30], [0, 26]]), "#f3d2a4"); solid(c, k, poly(c, [[-11, 9], [11, 9], [0, 26]]), "#3a3048", { width: 2 }); }, face: { y: -116, size: 17, gap: 18, mouthY: 29, mouthW: 24 }, arm: { x: 36, y: -92 } }),
  cup: thing({ colour: "#fffaf0", tags: ["food"], draw: (c, k, p) => { for (let i = 0; i < 3; i++) { c.save(); c.globalAlpha *= 0.55; stroke(c, k, "#ffffff", 8, () => { const x = -30 + i * 30, w = Math.sin(p.time * 2 + i) * 9; c.moveTo(x, -156); c.bezierCurveTo(x + 14 + w, -176, x - 14 + w, -196, x + w, -218); }); c.restore(); } stroke(c, k, INK, 28, () => c.arc(80, -76, 28, -PI / 2, PI / 2)); stroke(c, k, "#e8694a", 18, () => c.arc(80, -76, 28, -PI / 2, PI / 2)); solid(c, k, () => curve(c, [[-78, -138], [78, -138], [70, -40], [44, 0], [-44, 0], [-70, -40]]), "#fffaf0"); solid(c, k, () => oval(c, 0, -138, 78, 17), "#7a4428", { width: 4 }); solid(c, k, rect(c, -74, -38, 148, 12, 5), "#e8694a", { width: 2 }); }, face: { y: -88, size: 21, gap: 27, mouthY: 31 }, arm: { x: 72 } }),
  drop: thing({ colour: "#5cc4f2", tags: ["nature", "water"], draw: (c, k, p) => solid(c, k, () => curve(c, [[0, 0], [66, -26], [78, -92], [40, -156], [Math.sin(p.time * 2) * 8, -218], [-40, -156], [-78, -92], [-66, -26]]), "#5cc4f2"), face: { y: -86, size: 23, gap: 28, mouthY: 35 }, arm: { x: 72, y: -66 } }),
  sprout: thing({ colour: "#c98a4c", tags: ["nature"], draw: (c, k, p) => { stroke(c, k, INK, 17, () => { c.moveTo(0, -120); c.quadraticCurveTo(-5, -160, 0, -178); }); stroke(c, k, "#5fae4e", 10, () => { c.moveTo(0, -120); c.quadraticCurveTo(-5, -160, 0, -178); }); for (const s of [-1, 1]) at(c, 0, -176, 0, s, 1, () => at(c, 0, 0, -0.45 + Math.sin(p.time * 2) * 0.08, 1, 1, () => solid(c, k, () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(26, -38, 64, -30, 74, -4); c.bezierCurveTo(48, 18, 18, 14, 0, 0); }, "#6fc75a", { width: 4 }))); solid(c, k, () => curve(c, [[-56, -54], [-40, -114], [0, -130], [40, -114], [56, -54], [34, -8], [-34, -8]]), "#c98a4c"); }, face: { y: -76, size: 20, gap: 24, mouthY: 30 }, arm: { x: 50, y: -58 } }),
  cloud: { height: 150, floats: true, tags: ["nature", "weather"], draw: (c, p, k) => at(c, 0, -90, 0, 1, 1, () => { puff(c, k, [[-72, 14, 42], [-34, -26, 52], [28, -34, 58], [78, 8, 46], [0, 22, 54]], "#f7fbff", "#7f97bd"); face(c, k, p, { y: -10, size: 21, gap: 29, skin: "#f7fbff", mouthY: 33 }); }) },
  sun: { height: 200, floats: true, tags: ["nature", "weather"], draw: (c, p, k) => at(c, 0, -110, 0, 1, 1, () => { glow(c, 0, 0, 230, "#ffc64a", 0.45); for (let i = 0; i < 12; i++) at(c, 0, 0, i * TAU / 12 + p.time * 0.25, 1, 1, () => solid(c, k, poly(c, [[-15, -80], [15, -80], [0, -118 - 7 * Math.sin(p.time * 3 + i)]]), "#ffb02e", { width: 4 })); solid(c, k, () => oval(c, 0, 0, 78), "#ffd24a"); face(c, k, p, { y: -8, size: 22, gap: 28, skin: "#ffd24a", mouthY: 34 }); }) },
  moon: { height: 190, floats: true, tags: ["nature", "night"], draw: (c, p, k) => at(c, 0, -100, 0, 1, 1, () => { glow(c, 0, 0, 220, "#c9d8ff", 0.35); solid(c, (x) => x, () => oval(c, 0, 0, 80), "#f4efcf"); for (const [x, y, r] of [[-44, -36, 11], [48, 30, 13], [36, -46, 8]]) dot(c, (x2) => x2, x, y, r, "#dcd5ad"); face(c, (x) => x, p, { y: -4, size: 21, gap: 26, skin: "#f4efcf", mouthY: 32 }); }) },
  star: { height: 170, floats: true, tags: ["night", "reward"], draw: (c, p, k) => at(c, 0, -90, Math.sin(p.time * 1.4) * 0.08, 1, 1, () => { glow(c, 0, 0, 170, "#ffdf6a", 0.4); solid(c, k, () => { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 48 : 96, a = i * PI / 5 - PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); }, "#ffd34a", { width: 6 }); face(c, k, p, { y: -4, size: 18, gap: 21, skin: "#ffd34a", mouthY: 27, mouthW: 24, brows: false }); }) },
  earth: thing({ colour: "#58b7e8", tags: ["nature", "space"], draw: (c, k, p) => { solid(c, k, () => oval(c, 0, -94, 94), "#4fa8e0", { detail: () => { for (const [x, y, w, h] of [[-52, -146, 46, 26], [44, -128, 38, 36], [-34, -48, 40, 24], [66, -40, 24, 20]]) dot(c, k, x + Math.sin(p.time * 0.5) * 9, y, w, "#6cc36a", h); } }); }, face: { y: -100, size: 24, gap: 30, mouthY: 37 }, arm: { x: 86, y: -86 } }),
  heart: thing({ colour: "#ff6f86", tags: ["love", "health"], draw: (c, k, p) => { const s = 1 + Math.max(0, Math.sin(p.time * 7)) * 0.05; at(c, 0, -86, 0, s, s, () => solid(c, k, () => { c.beginPath(); c.moveTo(0, 88); c.bezierCurveTo(-134, 0, -98, -106, -46, -100); c.bezierCurveTo(-18, -98, -4, -78, 0, -62); c.bezierCurveTo(4, -78, 18, -98, 46, -100); c.bezierCurveTo(98, -106, 134, 0, 0, 88); }, "#ff6f86")); }, face: { y: -108, size: 22, gap: 29, mouthY: 34 }, arm: { x: 82, y: -92 } }),
  brain: thing({ colour: "#ffb0c4", tags: ["health", "idea"], draw: (c, k) => { puff(c, k, [[-54, -70, 38], [54, -70, 38], [-50, -116, 38], [50, -116, 38], [-20, -142, 34], [22, -142, 34], [0, -84, 58]], "#ffb0c4"); for (const s of [-1, 1]) stroke(c, k, "#e0708f", 6, () => { c.moveTo(s * 12, -168); c.quadraticCurveTo(s * 34, -152, s * 22, -140); c.moveTo(s * 70, -132); c.quadraticCurveTo(s * 50, -124, s * 64, -110); c.moveTo(s * 80, -72); c.quadraticCurveTo(s * 60, -64, s * 66, -50); }); }, face: { y: -96, size: 21, gap: 25, mouthY: 33 }, arm: { x: 82, y: -72 } }),
  tooth: thing({ colour: "#ffffff", tags: ["health"], draw: (c, k) => solid(c, k, () => curve(c, [[-66, -156], [0, -142], [66, -156], [82, -94], [54, -40], [40, 0], [22, -8], [0, -48], [-22, -8], [-40, 0], [-54, -40], [-82, -94]]), "#ffffff"), face: { y: -106, size: 22, gap: 28, mouthY: 33 }, arm: { x: 72, y: -84 } }),
  apple: thing({ colour: "#ee5148", tags: ["food", "health"], draw: (c, k) => { stroke(c, k, "#6a4028", 11, () => { c.moveTo(0, -146); c.quadraticCurveTo(4, -172, 16, -186); }); at(c, 10, -166, -0.3, 1, 1, () => solid(c, k, () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(28, -34, 60, -10); c.quadraticCurveTo(30, 16, 0, 0); }, "#6fc75a", { width: 4 })); solid(c, k, () => curve(c, [[0, -140], [48, -154], [90, -108], [72, -30], [30, 0], [0, -8], [-30, 0], [-72, -30], [-90, -108], [-48, -154]]), "#ee5148"); }, face: { y: -90, size: 22, gap: 28, mouthY: 34 }, arm: { x: 82 } }),
  clock: thing({ colour: "#fffaf0", tags: ["time"], draw: (c, k, p) => { for (const s of [-1, 1]) solid(c, k, () => oval(c, s * 52, -176, 28), "#e8694a"); solid(c, k, () => oval(c, 0, -92, 90), "#e8694a"); solid(c, k, () => oval(c, 0, -92, 72), "#fffaf0", { width: 4 }); for (let i = 0; i < 12; i++) dot(c, k, Math.cos(i * PI / 6) * 60, -92 + Math.sin(i * PI / 6) * 60, i % 3 ? 3 : 5, "#5a4a6a"); stroke(c, k, "#e8694a", 5, () => { c.moveTo(0, -92); c.lineTo(Math.sin(p.time * 1.2) * 52, -92 - Math.cos(p.time * 1.2) * 52); }); }, face: { y: -104, size: 19, gap: 24, mouthY: 36 }, arm: { x: 82 } }),
  gift: thing({ colour: "#ff7a8a", tags: ["festival"], draw: (c, k) => { for (const s of [-1, 1]) at(c, 0, -150, s * 0.4, s, 1, () => solid(c, k, () => curve(c, [[0, 0], [44, -44], [66, -18], [34, 6]]), "#ffd15c")); solid(c, k, rect(c, -76, -126, 152, 126, 12), "#f0596e"); solid(c, k, rect(c, -86, -152, 172, 38, 10), "#ff7a8a"); }, face: { y: -76, size: 22, gap: 28, mouthY: 33 }, arm: { x: 74 } }),
  rocket: thing({ colour: "#f2f5fb", tags: ["space", "launch"], leg: null, height: 250, draw: (c, k, p) => { const f = 1 + 0.2 * Math.sin(p.time * 30); for (const [w, h, col] of [[24, 78, "#ff7a2e"], [14, 50, "#ffd84a"]]) solid(c, k, poly(c, [[-w, -30], [w, -30], [0, -30 + h * f]]), col, { line: null, shade: null, rim: null }); for (const s of [-1, 1]) solid(c, k, poly(c, [[s * 46, -96], [s * 88, -36], [s * 44, -44]]), "#e8483f"); solid(c, k, () => curve(c, [[-48, -40], [-60, -130], [-32, -216], [0, -254], [32, -216], [60, -130], [48, -40]]), "#f2f5fb"); solid(c, k, () => { c.beginPath(); c.moveTo(0, -252); c.quadraticCurveTo(34, -224, 41, -194); c.lineTo(-41, -194); c.quadraticCurveTo(-34, -224, 0, -252); }, "#e8483f"); }, face: { y: -130, size: 21, gap: 24, mouthY: 33 }, arm: { x: 54, y: -92 } }),
  ghost: { height: 210, floats: true, tags: ["spooky"], draw: (c, p, k) => at(c, 0, -20, 0, 1, 1, () => { c.save(); c.globalAlpha *= 0.92; solid(c, k, () => { c.beginPath(); c.moveTo(-72, 0); c.lineTo(-72, -110); c.bezierCurveTo(-72, -200, 72, -200, 72, -110); c.lineTo(72, 0); for (let i = 0; i < 4; i++) c.quadraticCurveTo(54 - i * 36, -26 + Math.sin(p.time * 4 + i) * 7, 36 - i * 36, 0); c.closePath(); }, "#eef1ff"); face(c, k, p, { y: -112, size: 22, gap: 27, skin: "#eef1ff", mouthY: 35, cheeks: "#c3a5ff" }); arms(c, k, p, { x: 66, y: -86, colour: "#eef1ff", hand: "#eef1ff", reach: 80 }); c.restore(); }) },
  leafling: thing({ colour: "#7ccc5e", tags: ["nature"], draw: (c, k, p) => { solid(c, k, () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-108, -40, -84, -160, 0, -214); c.bezierCurveTo(84, -160, 108, -40, 0, 0); }, "#7ccc5e", { detail: () => { stroke(c, k, "#5aa845", 6, () => { c.moveTo(0, -206); c.lineTo(0, 0); for (const y of [-160, -30]) { c.moveTo(0, y); c.lineTo(-46, y - 26); c.moveTo(0, y); c.lineTo(46, y - 26); } }); } }); }, face: { y: -100, size: 22, gap: 27, mouthY: 34 }, arm: { x: 66, y: -72 } }),
};
CAST.toddler.tags.push("family");

// ---- Characters that a recipe designs ----
const SHAPES = {
  round: (c, k, o) => solid(c, k, () => oval(c, 0, -90, 86), o.colour), box: (c, k, o) => { solid(c, k, rect(c, -76, -172, 152, 172, 22), o.colour); solid(c, k, rect(c, -58, -154, 116, 26, 8), o.two, { width: 4 }); }, tall: (c, k, o) => { solid(c, k, rect(c, -52, -214, 104, 214, 40), o.colour); solid(c, k, rect(c, -52, -52, 104, 24, 4), o.two, { width: 4 }); },
  drop: (c, k, o) => solid(c, k, () => curve(c, [[0, 0], [66, -26], [78, -92], [40, -156], [0, -218], [-40, -156], [-78, -92], [-66, -26]]), o.colour), star: (c, k, o) => solid(c, k, poly(c, Array.from({ length: 10 }, (_, i) => { const q = i % 2 ? 58 : 108, a = i * PI / 5 - PI / 2; return [Math.cos(a) * q, -98 + Math.sin(a) * q]; })), o.colour), cloud: (c, k, o) => puff(c, k, [[-66, -62, 42], [-34, -112, 48], [30, -118, 52], [68, -66, 42], [0, -60, 58]], o.colour),
  pot: (c, k, o) => { solid(c, k, () => curve(c, [[-34, 0], [34, 0], [84, -46], [84, -112], [44, -158], [0, -164], [-44, -158], [-84, -112], [-84, -46]]), o.colour); solid(c, k, rect(c, -40, -186, 80, 34, 6), o.colour); solid(c, k, rect(c, -56, -200, 112, 24, 12), o.two, { width: 4 }); stroke(c, k, o.two, 7, () => { c.moveTo(-62, -28); c.quadraticCurveTo(0, -10, 62, -28); }); },
  cup: (c, k, o) => { stroke(c, k, INK, 26, () => c.arc(74, -92, 34, -PI / 2, PI / 2)); stroke(c, k, o.colour, 15, () => c.arc(74, -92, 34, -PI / 2, PI / 2)); solid(c, k, poly(c, [[-78, -172], [78, -172], [60, 0], [-60, 0]]), o.colour); solid(c, k, () => oval(c, 0, -172, 78, 17), o.two, { width: 4 }); },
  bottle: (c, k, o) => { solid(c, k, rect(c, -24, -206, 48, 60, 8), o.colour); solid(c, k, rect(c, -30, -224, 60, 28, 8), o.two, { width: 4 }); solid(c, k, rect(c, -60, -166, 120, 166, 36), o.colour); solid(c, k, rect(c, -60, -44, 120, 22, 4), o.two, { width: 4 }); },
  leaf: (c, k, o) => { solid(c, k, () => curve(c, [[0, 0], [70, -46], [84, -112], [44, -176], [0, -216], [-44, -176], [-84, -112], [-70, -46]]), o.colour); stroke(c, k, o.two, 5, () => { c.moveTo(0, -4); c.lineTo(0, -34); c.moveTo(0, -150); c.lineTo(0, -192); }); },
};
const ownAnimal = ownAnimals({ TAU, PI, INK, at, clamp, curve, dot, face, limb, limbTint, edge, mix, oval, poly, puff, solid, stroke });
const made = new WeakMap();
/** Build a character from the cleaned description in a recipe: { builder: "person" | "animal" | "thing" | "copy", ... }. */
export const design = (o) => {
  if (made.has(o)) return made.get(o); let def;
  if (o.builder === "animal" && o.body) def = ownAnimal(o); else if (o.builder === "animal") def = animal({ ...o, stripes: o.stripes || undefined }); else if (o.builder === "thing") def = { ...thing({ colour: o.colour, tags: o.tags, height: o.shape === "tall" ? 230 : 200, draw: (c, k) => { SHAPES[o.shape](c, k, o); if (o.extras?.includes("crack")) { const side = o.shape === "tall" || o.shape === "bottle" ? 40 : 66, top = o.shape === "tall" || o.shape === "bottle" ? -120 : -136; for (const [colour, width] of [[mix(o.colour, INK, 0.75), 8], [mix(o.colour, INK, 0.95), 3]]) stroke(c, k, colour, width, () => { [[0, 0], [-16, 20], [2, 36], [-20, 58], [-4, 74], [-16, 92]].forEach(([x, y], i) => (i ? c.lineTo(side + x, top + y) : c.moveTo(side + x, top + y))); c.moveTo(side - 20, top + 58); c.lineTo(side - 34, top + 66); }); } }, face: { y: o.shape === "tall" ? -146 : o.shape === "box" ? -90 : -98, size: 22, gap: 28, mouthY: 34 }, arm: { x: o.shape === "tall" ? 48 : 72, y: -78 } }), design: o }; else if (o.builder === "copy") def = { ...CAST[o.of], design: o }; else def = person({ ...o, top: o.top === "tee" ? "" : o.top, hat: o.hat === "none" ? "" : o.hat });
  const grow = o.builder === "thing" || o.builder === "copy" ? o.size || 1 : 1; if (grow !== 1) { const base = def; def = { ...base, height: base.height * grow, size: (base.size || 1) * grow, draw: (c, p, k) => at(c, 0, 0, 0, grow, grow, () => base.draw(c, p, k)) }; } def.custom = true; made.set(o, def); return def;
};
/** The drawing of a character: the film's own first, then the library. */
export const bodyOf = (film, who) => (film?.characters?.[who] ? design(film.characters[who]) : CAST[who]);

const mix2 = (a, b, k) => a + (b - a) * k;
/** Draw a character. `aim` puts the hands on two points of the scene, `holds` and `wears` are props, drawn by `prop`. */
/** The actions of the film that is drawn now: see engine/own-moves.js. */
let moves = {}; export const setMoves = (v) => { moves = v; };
/** How a character stands at this moment: the pose, and where its middle, its feet and its size are. The flat drawing and the 3D figure both use it. */
export const poseOf = (def, { action = "idle", t = 0, seed = 1, level, mood, flip = 1, scale = 1, x = 0, y = 0, voice, look, round = 0, change = 1, from, beat: hit = 0, much = 1, aim, lean = 0, seated = false }) => {
  const a = (moves[action] || ACTIONS[action] || ACTIONS.idle)(t + seed * 0.37, seed), p = { ...REST, ...a, time: t + seed * 1.7, seed, level };
  const wear = (id, k) => { const v = EXPRESSIONS[id]; if (v) for (const [part, n] of Object.entries(v)) p[part] = mix2(p[part] || 0, id === "happy" && part === "smile" ? Math.max(p.smile, n) : n, k); }; if (change < 1) wear(from, (1 - change) * much); wear(mood, change * much); // one face melts into the next
  if (look) p.look = look; p.lean += lean;
  if (voice > 0 || (voice === 0 && !["laugh", "cheer", "scared", "surprised"].includes(action))) { p.open = voice * 0.78; p.round = round; if (voice > 0) p.lean += Math.sin(p.time * 5) * 0.012; } // the mouth follows the real voice
  if (hit) { p.y -= hit * 13; p.squash *= 1 + hit * 0.05; p.brow += hit * 0.25 * (p.brow < 0 ? -1 : 1); p.right = [p.right[0] + hit * 0.06, p.right[1] - hit * 0.16]; } // the body lands on the strong words
  const breathe = 1 + Math.sin(p.time * 2.4) * 0.012, sq = p.squash * breathe, lift = def.floats && !["fly", "float"].includes(action) ? -70 + Math.sin(p.time * 1.6) * 14 : 0; if (seated && !p.sit) { p.sit = 1; p.seat = 1; } if (def.stiff || def.floats) p.sit = 0;
  const sink = (p.sit || 0) * (def.kind === "animal" ? 12 : 34) * (def.size || 1), roll = (p.roll || 0) * (def.floats ? 0.3 : 1), turn = p.lean * flip + roll * PI / 2 * flip, top = y + (p.y + lift + sink - roll * 44) * scale, left = x - roll * def.height * 0.45 * scale * flip, wide = (scale * flip * (p.flat ?? 1)) / Math.sqrt(sq), size = def.size || 1;
  if (aim) p.aim = aim.map((q) => { if (!q) return null; const dx = q[0] - left, dy = q[1] - top, n = Math.cos(-turn), m = Math.sin(-turn); return [(dx * n - dy * m) / wide / size, (dx * m + dy * n) / (scale * sq) / size]; });
  return { p, turn, top, left, wide, tall: scale * sq, size, lift, roll, sink };
};
/** The near leg of somebody who sits on an animal. The animal itself hides the rest of the legs. */
export const nearLeg = (c, def, { k, x, y, scale, flip = 1, swing = 0 }) => { const q = def?.design; if (def?.kind !== "person" || !q) return; at(c, x, y, 0, scale * flip * def.size, scale * def.size, () => { limb(c, [4, -62], [20 + swing * 5, 2], { upper: 34, lower: 38, bend: -1, width: 21, fill: limbTint(k, q.legs), line: edge(k, q.legs, INK), outline: 4 }); solid(c, k, () => { c.beginPath(); c.ellipse(27 + swing * 5, 7, 22, 11, 0.1, 0, TAU); }, q.shoe, { width: 4, size: 24 }); }); };
/** How large a thing is in the hand of a person of the epics, and where it is held: { prop: { s, y, turn } }. Packs fill it. */
export const HAND = {};
export const actor = (c, who, o) => {
  const { action = "idle", k, scale = 1, x = 0, y = 0, alpha = 1, body, holds, wears, prop, level } = o, def = body || CAST[who]; if (!def) return; if (inSolid(c)?.actor(c, def, o)) return;
  const { p, turn, top, left, wide, tall, size, lift, roll } = poseOf(def, o);
  c.save(); c.globalAlpha *= alpha;
  if (!o.riding) shadow(c, x, y + 4, 92 * scale * (1 + (p.y + lift) / 700) * (1 + roll * 0.6), 18 * scale, 0.36 * (1 + (p.y + lift) / 420));
  if (p.seat && p.sit && !def.design?.body) at(c, x, y, 0, scale * size, scale * size, () => { for (const s of [-1, 1]) solid(c, k, rect(c, s * 66 - 6, -34, 12, 36, 3), "#8a5a3c", { width: 4 }); solid(c, k, rect(c, -82, -48, 164, 22, 9), "#c98a52"); });
  at(c, left, top, turn, wide, tall, () => { def.draw(c, p, k); if (p.holds === "book" && !holds) at(c, 0, def.tall && p.grip ? p.grip[1] * size - 26 : -100, 0, 1, 1, () => { solid(c, k, poly(c, [[0, 8], [-52, -8], [-52, 46], [0, 60], [52, 46], [52, -8]]), "#fff6de"); stroke(c, k, INK, 4, () => { c.moveTo(0, 8); c.lineTo(0, 60); }); });
    const what = holds || p.prop, grip = p.grip && [p.grip[0] * size, p.grip[1] * size]; if (what && what !== "none" && prop && grip) { const g = p.both && p.gripLeft ? [(grip[0] + p.gripLeft[0] * size) / 2, grip[1] + 14] : grip; if (def.epic && HAND[what]) { at(c, g[0], g[1], p.propTurn ?? HAND[what].turn ?? 0, 1, 1, () => prop(c, what, { x: 0, y: HAND[what].y || 0, s: HAND[what].s, k, t: p.time, level })); def.hold?.(c, p, k, HAND[what]); } else prop(c, what, { x: g[0], y: g[1] + 12, s: p.both ? 0.62 : 0.4, k, t: p.time, level }); if (grip && !def.bare && !(def.epic && HAND[what])) dot(c, k, grip[0], grip[1], 10 * size, def.paw || def.design?.skin || def.design?.foot || "#fff6e6"); }
    if (wears && prop) prop(c, wears, { x: p.crown ? p.crown[0] * size : 0, y: p.crown ? p.crown[1] * size + 12 * size : -def.height + 34 * size, s: 0.42 * size, k, t: p.time, level }); });
  if (action === "sleep") for (let i = 0; i < 3; i++) { const q = (p.time * 0.35 + i / 3) % 1; c.save(); c.globalAlpha *= Math.sin(q * PI) * 0.9; c.fillStyle = "#ffffff"; c.strokeStyle = INK; c.lineWidth = 5; c.font = `800 ${(26 + q * 30) * scale}px system-ui, sans-serif`; const zx = x + (60 + q * 60) * scale, zy = y - (def.height * 0.85 + q * 110) * scale; c.strokeText("z", zx, zy); c.fillText("z", zx, zy); c.restore(); }
  c.restore();
};
