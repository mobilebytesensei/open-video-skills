// Starter film: copy this folder, rename it, and replace the world, the hero and the acting.
// A small water drop crosses a sunny pond by hopping on a lily pad.
import { alpha, at, bake, blade, blink, burst, clamp, cloud, curve, ease, eye, finish, form, glow, hash, hop, keys, leaf, limb, linear, makeView, mix, mouth, noise, oval, ring, seg, shadow } from "../../stage.js";

export const settings = { width: 1080, height: 1920, fps: 24, seconds: 6 };
const W = settings.width, H = settings.height, GROUND = 1330;
const C = { ink: "#123a4a", sky: ["#6cc7e8", "#bfeaf0", "#fff1cf"], hill: "#7cc7a0", water: ["#4fb7cf", "#1c6f98"], pad: "#56b06a", hero: "#5cc4f2" };
const T = { look: 0.9, first: 1.7, second: 3.1, cheer: 4.2 }; // every beat lives here, so sound and picture agree

export const cues = [{ t: 0, sound: "day" }, { t: T.first + 0.2, sound: "whoosh", volume: 0.6 }, { t: T.first + 0.62, sound: "splash", volume: 0.7 }, { t: T.second + 0.2, sound: "whoosh", volume: 0.6 }, { t: T.second + 0.62, sound: "step" }, { t: T.cheer, sound: "shimmer" }];

const hills = () => bake("hills", 2200, 700, (s) => { for (const [y, colour, seed] of [[250, mix(C.hill, C.sky[1], 0.55), 1], [360, mix(C.hill, C.sky[1], 0.25), 5]]) { curve(s, [[-80, 760], [-80, y], ...Array.from({ length: 8 }, (_, i) => [i * 330, y + hash(i + seed) * 130]), [2400, y], [2400, 760]]); s.fillStyle = colour; s.fill(); } });
const bank = (c, x, w) => { form(c, () => curve(c, [[x - w, GROUND + 700], [x - w, GROUND + 40], [x - w * 0.5, GROUND - 6], [x + w * 0.5, GROUND], [x + w, GROUND + 50], [x + w, GROUND + 700]]), { fill: "#6cba68", shade: "rgba(20,90,90,0.4)", rim: "rgba(255,250,190,0.7)", line: C.ink, width: 6, size: 160 }); };
const pad = (c, t, x) => { const dip = ring(t, T.first + 0.5, 20, 1.3, 1.8), y = GROUND + 26 + dip + Math.sin(t * 1.6) * 4; for (let i = 0; i < 3; i++) { const k = (t * 0.35 + i / 3) % 1; oval(c, x, y + 22, 150 + k * 170, 30 + k * 34); c.strokeStyle = `rgba(235,255,255,${(1 - k) * 0.5})`; c.lineWidth = 5; c.stroke(); } form(c, () => { c.beginPath(); c.ellipse(x, y, 140, 34, dip * 0.002, 0.25, Math.PI * 2 - 0.05); c.lineTo(x, y); c.closePath(); }, { fill: C.pad, shade: "rgba(16,80,90,0.4)", rim: "rgba(240,255,180,0.7)", line: C.ink, width: 6, size: 90 }); return y - GROUND; };

const act = (t) => { // the whole performance, as a function of time
  let body = { x: 190, y: GROUND, squash: 1, lean: 0, air: 0 };
  if (t >= T.first) body = hop(t, T.first, 0.62, [190, GROUND], [540, GROUND + 26], 230);
  if (t >= T.second) body = hop(t, T.second, 0.62, [540, GROUND + 26], [890, GROUND], 230);
  const cheer = seg(t, T.cheer, T.cheer + 0.25, ease.back), think = seg(t, T.look, T.look + 0.25) - seg(t, T.first - 0.1, T.first);
  return { ...body, squash: body.squash + Math.sin(t * 3) * 0.015 + cheer * ring(t, T.cheer, 0.12, 2, 1.2), cheer, look: keys([[0, [0.5, 0]], [T.look, [0.9, 0.5]], [T.first, [0.8, -0.3]], [T.second, [0.9, -0.2]], [T.cheer, [0, -0.2]]], t), lid: blink(t, 4), tilt: think * 0.12, open: clamp(body.air * 0.6 + cheer * 0.9), tip: -body.lean * 60 + ring(t, T.first + 0.5, 26, 2.2, 3) + ring(t, T.second + 0.5, 26, 2.2, 3) + Math.sin(t * 2) * 5 };
};
const hero = (c, p) => {
  if (!p.air) shadow(c, p.x, p.y + 6, 90, 20, 0.4);
  at(c, p.x, p.y, p.lean + p.tilt, 1 / Math.sqrt(p.squash), p.squash, () => {
    for (const s of [-1, 1]) limb(c, [s * 60, -86], [s * (94 + p.cheer * 8), -62 - (p.cheer + p.air * 0.7) * 100], { upper: 40, lower: 52, bend: -s, width: 17, fill: "#3da4da", line: C.ink });
    form(c, () => curve(c, [[0, -4], [70, -28], [84, -98], [44, -166], [p.tip, -250], [-44, -166], [-84, -98], [-70, -28]]), { fill: C.hero, shade: "rgba(20,70,160,0.4)", rim: "rgba(255,255,255,0.85)", line: C.ink, width: 7, size: 130, detail: () => { glow(c, 20, -40, 90, "#c9fbff", 0.5); } });
    for (const s of [-1, 1]) { eye(c, s * 30 + p.look[0] * 6, -104, 27, { look: p.look, lid: p.lid, smile: p.cheer * 0.5, iris: "#245b8f", line: C.ink, skin: C.hero }); oval(c, s * 58, -68, 13, 8); c.fillStyle = "rgba(255,120,150,0.5)"; c.fill(); }
    mouth(c, p.look[0] * 6, -62, 38, { open: p.open, smile: 0.8, line: C.ink });
  });
};

export const draw = (c, t) => {
  const p = act(t), cam = { x: keys([[0, 430], [T.first, 440], [T.second, 560], [T.cheer, 700], [6, 700]], t), y: 1180 + noise(t * 0.5) * 6 + ring(t, T.second + 0.5, 6, 7, 7), zoom: keys([[0, 1.3], [T.look, 1.42], [T.second, 1.25], [T.cheer + 0.3, 1.6], [6, 1.7]], t) };
  const layer = makeView(c, W, H, cam);
  layer(0, () => { c.fillStyle = linear(c, 0, 0, 0, H, ...C.sky); c.fillRect(-600, -600, W + 1200, H + 1200); glow(c, 800, 620, 520, "#ffd98a", 0.45); oval(c, 800, 620, 88); c.fillStyle = "#fff4c9"; c.fill(); });
  layer(0.1, () => { for (let i = 0; i < 5; i++) cloud(c, ((i * 480 + t * 14) % 2300) - 500, 360 + hash(i) * 260, 170, "rgba(255,250,240,0.8)", i); });
  layer(0.3, () => c.drawImage(hills(), -500, 860));
  layer(0.75, () => { for (let i = 0; i < 70; i++) blade(c, -300 + i * 26, GROUND + 20, 90 + hash(i) * 170, Math.sin(t * 1.4 + i * 0.3) * 14, 9, mix("#4fa37c", "#8fd08a", hash(i * 3))); });
  layer(1, () => {
    c.fillStyle = linear(c, 0, GROUND, 0, GROUND + 700, ...C.water); c.fillRect(-600, GROUND + 10, 2400, 1000);
    for (let i = 0; i < 26; i++) { const w = 40 + hash(i) * 120, y = GROUND + 40 + hash(i * 5) * 520; c.fillStyle = `rgba(255,255,255,${0.12 + 0.18 * Math.abs(Math.sin(t * 1.3 + i))})`; c.beginPath(); c.roundRect(-200 + hash(i * 3) * 1500 + Math.sin(t + i) * 18, y, w, 7, 4); c.fill(); }
    bank(c, 80, 260); bank(c, 1000, 270);
    for (let i = 0; i < 44; i++) { const x = (i % 2 ? -170 : 790) + hash(i * 3) * 440, y = GROUND + 60 + hash(i * 7) * 460, sway = Math.sin(t * 1.5 + i) * 5; if (Math.abs(x - 540) < 260 + (y - GROUND) * 0.05) continue; if (i % 3) { for (const k of [-1, 0, 1]) blade(c, x + k * 9, y, 34 + hash(i + k) * 22, k * 12 + sway, 5, "#4b9a5c"); } else { for (let k = 0; k < 5; k++) { oval(c, x + Math.cos(k * 1.257 + sway * 0.03) * 11, y + Math.sin(k * 1.257 + sway * 0.03) * 11, 8); c.fillStyle = i % 2 ? "#fff3f8" : "#ffd0dd"; c.fill(); } oval(c, x, y, 6); c.fillStyle = "#ffc94a"; c.fill(); } }
    const lift = pad(c, t, 540), on = t > T.first + 0.5 && t < T.second + 0.15;
    hero(c, on ? { ...p, y: GROUND + lift } : p);
    burst(c, t, T.first + 0.5, 540, GROUND + 40, { count: 16, speed: 420, life: 0.7, size: 11, gravity: 1100, colour: "#d9fbff", spread: 2.4 });
    burst(c, t, T.cheer, 890, GROUND - 150, { count: 18, speed: 380, life: 1.1, size: 9, gravity: 160, colour: "#ffe07a", glowing: true });
  });
  layer(1.5, () => { for (const [x, turn] of [[-330, 0.35], [1560, -0.35]]) for (let i = 0; i < 7; i++) leaf(c, x, 2250, 330 + hash(i) * 200, -Math.PI / 2 + turn + (i - 3) * 0.17 + Math.sin(t + i) * 0.03, mix("#1d6a62", "#2f8a6a", hash(i)), alpha("#bff0c0", 0.3)); });
  finish(c, W, H, t, { bloom: 0.07, vignette: 0.2, tint: "rgba(255,190,110,0.2)" });
};
