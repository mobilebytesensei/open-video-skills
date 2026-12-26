// One Drop. A raindrop falls, wakes a seed in the dark, and goes home to its cloud.
// An example of references/motion-rules.md: one thing in every picture, one camera move, one quiet moment, and an end that is the start.
import { TAU, alpha, at, bake, blade, blink, burst, clamp, cloud, curve, ease, eye, finish, form, glow, hash, keys, leaf, lerp, linear, makeView, mix, mouth, noise, oval, radial, ring, seg, shadow } from "../../stage.js";

export const settings = { width: 1080, height: 1920, fps: 24, seconds: 18 };
const W = 1080, H = 1920, END = settings.seconds, GROUND = 4300, SEED = [800, 5290], HEAD = [800, 3720], CROWN = HEAD[1] - 182;
const T = { fall: 1, roof: 2.6, edge: 4.1, drip: 4.9, soil: 5.45, touch: 7.5, wake: 8.8, grow: 9.15, air: 10.2, tall: 11.5, bloom: 12, lift: 14.3, home: 17.3 }; // sound, camera and drawing all read this table
export const cues = [
  { t: 0, sound: "rain", until: T.touch }, { t: T.lift - 2.4, sound: "day" }, { t: T.touch, sound: "silence", until: T.wake },
  { t: T.fall, sound: "pop", volume: 0.5 }, { t: T.fall + 0.6, sound: "whoosh", volume: 0.7 }, { t: T.roof, sound: "clank", volume: 0.45 }, { t: T.roof + 0.75, sound: "chirp" }, { t: T.drip, sound: "pop", volume: 0.4 }, { t: T.soil, sound: "splash", volume: 0.5 },
  { t: T.wake, sound: "click", volume: 0.6 }, { t: T.grow, sound: "creak", volume: 0.5 }, { t: T.air, sound: "pop" }, { t: T.bloom, sound: "shimmer" }, { t: T.lift, sound: "hum", volume: 0.5 }, { t: T.lift + 0.9, sound: "whoosh", volume: 0.4 },
];
const C = { ink: "#2a1a30", drop: "#27b4ff", dropDark: "#0b62c4", dropLight: "#d5f6ff", tin: "#a99a9f", tinDark: "#6d5d6c", wall: "#c4694a", wallDark: "#8d4038", soil: "#4a2b2a", seed: "#c98f52", leaf: "#6aa84a", leafDark: "#356b3c", petal: "#ff9d2e", petalDark: "#e8641f" };
const wave = (t, times, shift = 0) => Math.sin((t / END) * TAU * times + shift); // slow movement that is back where it began at the end
const day = (t) => seg(t, T.grow, T.bloom + 0.3, ease.sine) - seg(t, T.lift + 1.2, END, ease.sine);
const roofY = (x) => 2720 + x * 0.4;

// ---- The drop: where it is and what it is, at any second ----
const drop = (t) => {
  if (t < T.fall || t >= T.home) return { x: 540, y: 0, on: "cloud" };
  if (t < T.roof) { const k = (t - T.fall) / (T.roof - T.fall); return { x: 540, y: (roofY(540) - 50) * k * k, fast: k, on: "air" }; }
  if (t < T.edge) { const x = lerp(540, 812, seg(t, T.roof + 0.18, T.edge, ease.inOut)); return { x, y: roofY(x) - 46, on: "roof" }; }
  if (t < T.drip) return { x: 812, y: roofY(812) + 40 * seg(t, T.edge, T.drip, ease.sine) - 40, on: "edge" };
  if (t < T.soil) { const k = (t - T.drip) / (T.soil - T.drip), a = roofY(812); return { x: lerp(812, 800, k), y: lerp(a, GROUND, k * k), fast: k * 0.7, on: "air" }; }
  if (t < T.touch) { const k = seg(t, T.soil, T.touch, ease.sine); return { x: 800 + Math.sin(k * Math.PI * 3) * 46 * (1 - k), y: lerp(GROUND, SEED[1] - 128, k), on: "soil" }; }
  if (t < T.grow) return { x: SEED[0], y: SEED[1] - 128 + 40 * seg(t, T.touch, T.touch + 0.45, ease.sine), on: "seed" };
  if (t < T.lift) return { x: HEAD[0] + stemX(t, 1), y: t < T.bloom ? tip(t) : lerp(HEAD[1], CROWN, seg(t, T.bloom, T.bloom + 0.45, ease.back)), on: t < T.bloom ? "stem" : "flower" };
  const k = seg(t, T.lift, T.home, ease.inOut); return { x: lerp(800, 540, seg(t, T.lift + 0.8, T.home, ease.inOut)) + Math.sin(k * Math.PI) * 130, y: lerp(CROWN, 0, k), on: "mist", rise: Math.sin(k * Math.PI) };
};
const tip = (t) => (t < T.air ? lerp(SEED[1] - 60, GROUND, seg(t, T.grow, T.air, (k) => k * k)) : lerp(GROUND, HEAD[1], seg(t, T.air, T.tall, (k) => 1 - (1 - k) ** 2)));
const stemX = (t, k) => wave(t, 6) * 12 * k * seg(t, T.air, T.tall) + ring(t, T.air, 16, 2, 3) * k;
/** The camera is the drop's own path, averaged over a short time. So it eases by itself, and never cuts. */
const camera = (t) => { let x = 0, y = 0; for (let i = -6; i <= 6; i++) { const p = drop((t + i * 0.055 + END) % END); x += p.x / 13; y += p.y / 13; }
  return { x: lerp(540, x, 0.62), y: y + keys([[0, -60], [T.fall, -60], [T.roof, 40], [T.edge, 60], [T.soil, -60], [T.touch, 60], [T.air, -40], [T.bloom, 190], [T.lift, 190], [T.home, -60], [END, -60]], t), zoom: keys([[0, 1.12], [T.fall, 1.12], [T.fall + 0.9, 0.94], [T.edge, 1.18], [T.drip, 1.24], [T.soil, 1.02], [T.wake, 1.42], [T.grow, 1.42], [T.tall, 1], [T.lift, 1.12], [T.lift + 1.6, 0.94], [END, 1.12]], t) }; };

// ---- Pictures that do not change ----
const tin = () => bake("tin", 1300, 760, (c) => {
  c.translate(420, 60); const y = (x) => (x * 0.4) + 160;
  c.beginPath(); c.moveTo(-420, y(-420)); c.lineTo(800, y(800)); c.lineTo(806, y(806) + 26); c.lineTo(-420, y(-420) + 64); c.closePath(); c.fillStyle = linear(c, 0, 0, 40, 420, "#cbbcbd", C.tin, C.tinDark); c.fill(); c.save(); c.clip();
  for (let i = 0; i < 46; i++) { const x = -430 + i * 28; c.fillStyle = i % 2 ? "rgba(255,240,235,0.32)" : "rgba(50,30,55,0.28)"; c.beginPath(); c.moveTo(x, y(x) - 8); c.lineTo(x + 13, y(x + 13) - 8); c.lineTo(x + 6, y(x) + 80); c.lineTo(x - 7, y(x) + 80); c.fill(); }
  for (let i = 0; i < 26; i++) { const x = -400 + hash(i) * 1200; oval(c, x, y(x) + hash(i * 3) * 50, 8 + hash(i * 5) * 26, 5 + hash(i * 7) * 8, 0.38); c.fillStyle = "rgba(168,78,44,0.34)"; c.fill(); }
  c.restore(); c.strokeStyle = C.ink; c.lineWidth = 6; c.lineJoin = "round"; c.beginPath(); c.moveTo(-420, y(-420)); c.lineTo(800, y(800)); c.lineTo(806, y(806) + 26); c.lineTo(-420, y(-420) + 64); c.stroke();
});
const wall = () => bake("wall", 1200, 2100, (c) => {
  c.translate(0, 400);
  c.beginPath(); c.moveTo(0, roofY(-440) - 2800); c.lineTo(1100, roofY(660) - 2800); c.lineTo(1100, 1700); c.lineTo(0, 1700); c.clip(); // the top follows the roof
  c.fillStyle = linear(c, 0, 0, 1100, 0, C.wallDark, C.wall, "#d98057"); c.fillRect(0, -300, 1100, 2000);
  for (let i = 0; i < 240; i++) { oval(c, hash(i) * 1100, hash(i * 3) * 1700, 14 + hash(i * 5) * 70, 6 + hash(i * 7) * 22, hash(i) * 3); c.fillStyle = i % 2 ? "rgba(255,205,160,0.06)" : "rgba(70,20,40,0.07)"; c.fill(); }
  for (const [x, y] of [[960, 520], [120, 980], [900, 1210]]) { c.save(); curve(c, [[x, y], [x + 90, y - 20], [x + 130, y + 50], [x + 60, y + 100], [x - 20, y + 60]]); c.clip(); c.fillStyle = "#8a4236"; c.fillRect(x - 50, y - 50, 260, 220); for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) { c.fillStyle = mix("#a5523c", "#7a362f", hash(r * 7 + k)); c.fillRect(x - 60 + k * 48 + (r % 2) * 24, y - 40 + r * 26, 44, 22); } c.restore(); }
  c.fillStyle = linear(c, 0, 0, -168, 420, "rgba(40,14,44,0.72)", "rgba(40,14,44,0)"); c.fillRect(0, -300, 1100, 2000); c.fillStyle = linear(c, 0, 1350, 0, 1700, "rgba(60,30,40,0)", "rgba(52,26,40,0.55)"); c.fillRect(0, 1350, 1100, 350);
  const [x, y] = [560, 670]; c.fillStyle = "#5b2f2c"; c.fillRect(x - 24, y - 24, 298, 398); c.fillStyle = linear(c, x, y, x, y + 350, "#ffdf95", "#f7a94e"); c.fillRect(x, y, 250, 350); // a lit window
  c.fillStyle = "rgba(112,46,38,0.85)"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 40, y + 180, x, y + 350); c.fill(); c.beginPath(); c.moveTo(x + 250, y); c.quadraticCurveTo(x + 205, y + 180, x + 250, y + 350); c.fill();
  c.fillStyle = "#4b2628"; for (let i = 1; i < 5; i++) c.fillRect(x + i * 50 - 4, y, 8, 350); c.fillRect(x, y + 170, 250, 9); c.fillStyle = "#7d4436"; c.fillRect(x - 44, y + 366, 338, 34); c.strokeStyle = C.ink; c.lineWidth = 6; c.strokeRect(x - 24, y - 24, 298, 398); c.strokeRect(x - 44, y + 366, 338, 34);
  form(c, () => curve(c, [[x + 78, y + 366], [x + 58, y + 318], [x + 92, y + 286], [x + 84, y + 262], [x + 156, y + 262], [x + 148, y + 286], [x + 182, y + 318], [x + 162, y + 366]]), { fill: "#d9973a", shade: "rgba(110,40,30,0.5)", rim: "#ffe6a0", line: C.ink, width: 5, size: 90 });
});
const soil = () => bake("soil", 1700, 1800, (c) => {
  c.fillStyle = linear(c, 0, 0, 0, 1800, "#6d4033", C.soil, "#2d1a22"); c.fillRect(0, 0, 1700, 1800);
  for (let i = 0; i < 520; i++) { const y = hash(i * 3) * 1800; oval(c, hash(i) * 1700, y, 3 + hash(i * 5) * 20, 2 + hash(i * 7) * 9, hash(i) * 3); c.fillStyle = i % 3 ? "rgba(20,8,20,0.25)" : "rgba(226,160,110,0.16)"; c.fill(); }
  for (let i = 0; i < 34; i++) { const x = hash(i * 11) * 1700, y = 130 + hash(i * 13) * 1600, r = 24 + hash(i * 17) * 58; if (Math.abs(x - 1100) < 150) continue; form(c, () => curve(c, Array.from({ length: 7 }, (_, k) => [x + Math.cos((k / 7) * TAU) * r * (0.8 + hash(i + k) * 0.35), y + Math.sin((k / 7) * TAU) * r * (0.55 + hash(i * 2 + k) * 0.25)])), { fill: mix("#8d6f73", "#6a5262", hash(i)), shade: "rgba(30,12,34,0.55)", rim: "rgba(255,215,190,0.35)", line: "#24131f", width: 4, size: r }); }
  c.lineCap = "round"; for (let i = 0; i < 16; i++) { let x = 40 + i * 108, y = 10; const long = 200 + hash(i * 9) * 420; if (Math.abs(x - 1100) < 90) continue; for (let k = 0; k < 14; k++) { const nx = x + noise(k * 0.6, i) * 30, ny = y + long / 14; c.strokeStyle = alpha("#b98a66", 0.75 - k * 0.03); c.lineWidth = 9 * (1 - k / 15); c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); if (k % 4 === 2) { c.lineWidth = 2.5; c.beginPath(); c.moveTo(nx, ny); c.lineTo(nx + (hash(i + k) - 0.5) * 120, ny + 50); c.stroke(); } [x, y] = [nx, ny]; } }
});
const hills = (tone) => bake(`hills${tone}`, 2000, 900, (c) => { for (let k = 0; k < 2; k++) { curve(c, [...Array.from({ length: 14 }, (_, i) => [-100 + i * 165, 170 + k * 170 + noise(i * 0.9, k + 4) * 80]), [2200, 1000], [-200, 1000]]); c.fillStyle = (tone ? ["#e7a878", "#a9a05a"] : ["#8a7590", "#655673"])[k]; c.fill(); } for (let i = 0; i < 30; i++) { const x = i * 70, y = 372 + noise(i * 0.4, 5) * 60; cloud(c, x, y, 70 + hash(i) * 60, tone ? "#7f8b45" : "#554862", i); } });

// ---- Characters ----
const sparrow = (c, t, d) => { const x = 672, y = roofY(672), hopUp = Math.max(0, Math.sin(clamp((t - T.roof - 0.55) / 0.4) * Math.PI)) * 58, far = Math.atan2(d.y - y + 60, d.x - x), near = d.y > 1500 && d.y < 5000, look = near ? [Math.cos(far), Math.sin(far)] : [wave(t, 5) * 0.6, -0.1], turn = near && d.x > x ? 1 : -1, wing = hopUp / 58;
  at(c, x, y - hopUp, 0.18 - wing * 0.2, turn * (1 - wing * 0.06), 1 + wing * 0.1 + wave(t, 24) * 0.012, () => {
    c.strokeStyle = C.ink; c.lineWidth = 5; for (const s of [-14, 12]) { c.beginPath(); c.moveTo(s, -24); c.lineTo(s + 2, 0); c.stroke(); }
    form(c, () => { c.beginPath(); c.moveTo(-56, -52); c.lineTo(-122, -66 - wing * 26); c.lineTo(-112, -36); c.closePath(); }, { fill: "#6b4436", line: C.ink, width: 5 });
    form(c, () => curve(c, [[-66, -50], [-40, -94], [10, -128], [52, -104], [54, -62], [24, -20], [-34, -18]]), { fill: "#a26e4e", shade: "rgba(50,20,50,0.4)", rim: "rgba(255,225,190,0.7)", line: C.ink, width: 6, size: 90, detail: () => { oval(c, 30, -34, 46, 44); c.fillStyle = "#f0d9bd"; c.fill(); } });
    form(c, () => curve(c, [[-10, -78], [-74, -56 - wing * 90], [-60, -34 - wing * 60], [-4, -40]]), { fill: "#714636", line: C.ink, width: 5 });
    form(c, () => { c.beginPath(); c.moveTo(56, -100); c.lineTo(88, -86); c.lineTo(54, -78); c.closePath(); }, { fill: "#f0b04a", line: C.ink, width: 4 });
    eye(c, 28, -94, 17, { look: [look[0] * turn, look[1]], lid: blink(t, 6), wide: 1 + wing * 0.25, line: C.ink, skin: "#a26e4e" });
  }); };
const face = (c, t, { lid, look, smile, skin, size = 1 }) => { for (const s of [-1, 1]) eye(c, s * 30 * size, 0, 24 * size, { look, lid, smile: smile * 0.45, iris: "#6b3d1f", line: C.ink, skin }); mouth(c, 0, 38 * size, 44 * size, { open: smile * 0.3, smile: 0.25 + smile * 0.9, line: C.ink, teeth: false }); for (const s of [-1, 1]) { oval(c, s * 58 * size, 26 * size, 13 * size, 8 * size); c.fillStyle = "rgba(240,80,90,0.4)"; c.fill(); } };
const seed = (c, t) => { const wake = seg(t, T.wake, T.wake + 0.16, ease.back), wet = seg(t, T.touch, T.wake, ease.sine), gone = seg(t, T.grow + 0.1, T.air); at(c, ...SEED, 0.06 * Math.sin(t * 1.4) * (1 - wet), 1 + ring(t, T.wake, 0.09, 3, 5), 1 + 0.02 * Math.sin(t * 2.2) - ring(t, T.wake, 0.12, 3, 5), () => {
  form(c, () => curve(c, [[0, -100], [66, -66], [90, 6], [58, 74], [0, 94], [-58, 74], [-90, 6], [-66, -66]]), { fill: mix("#a5835f", C.seed, wet), shade: "rgba(70,20,40,0.5)", rim: alpha("#d9f4ff", 0.35 + wet * 0.5), line: C.ink, width: 7, size: 130, detail: () => { for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-60 + i * 30, -92); c.quadraticCurveTo(-88 + i * 44, 0, -50 + i * 25, 92); c.strokeStyle = alpha("#6d3f2a", 0.4); c.lineWidth = 4; c.stroke(); } const g = c.createLinearGradient(0, -100, 0, -100 + 210 * wet + 1); g.addColorStop(0, alpha(C.drop, 0.6 * (1 - gone))); g.addColorStop(1, alpha(C.drop, 0)); c.fillStyle = g; c.fillRect(-100, -110, 200, 220); } });
  face(c, t, { lid: 1 - wake, look: [0, -0.9 * seg(t, T.wake + 0.1, T.grow)], smile: wake, skin: C.seed });
}); };
const plant = (c, t, d) => { if (t < T.grow) return; const top = tip(t), points = [[SEED[0], SEED[1] - 86]], out = seg(t, T.home, END, ease.sine); if (out >= 1) return;
  for (let i = 1; i <= 8; i++) { const k = i / 8, y = lerp(SEED[1] - 86, top, k); points.push([800 + Math.sin(y * 0.011) * 20 * (1 - k) + stemX(t, k), y]); }
  for (const [colour, width] of [[C.ink, 34], [C.leafDark, 22], [C.leaf, 12]]) { curve(c, points, false); c.strokeStyle = colour; c.lineWidth = width; c.lineCap = "round"; c.stroke(); }
  const arms = seg(t, T.air + 0.25, T.tall, ease.back), up = seg(t, T.lift - 0.2, T.lift + 0.5, ease.back) * (1 + 0.1 * Math.sin(t * 9)), joy = seg(t, T.bloom, T.bloom + 0.5, ease.back);
  if (arms > 0) for (const s of [-1, 1]) { const y = lerp(GROUND - 90, top + 210, seg(t, T.air + 0.3, T.tall)), turn = (s > 0 ? 0 : Math.PI) - s * (0.1 + joy * 0.35 + up * 0.55) + s * wave(t, 9, 1) * 0.05, size = 190 * arms; leaf(c, 800 + s * 4 + stemX(t, 0.8), y, size + 12, turn, C.ink); leaf(c, 800 + s * 8 + stemX(t, 0.8), y, size, turn, s > 0 ? "#83bf55" : C.leaf, C.leafDark); }
  const bud = seg(t, T.air + 0.1, T.tall, ease.sine), open = seg(t, T.bloom, T.bloom + 0.42, ease.back); if (!bud) return;
  at(c, 800 + stemX(t, 1), top, stemX(t, 1) * 0.004, 1, 1 + ring(t, T.bloom, 0.06, 2.4, 3), () => {
    if (open) for (const [count, r, long, colour, shift] of [[13, 98, 92, C.petalDark, 0], [12, 80, 78, C.petal, 0.25], [11, 64, 56, "#ffc04d", 0.1]]) for (let i = 0; i < count; i++) { const a = (i / count) * TAU + shift + wave(t, 7, i) * 0.02; at(c, Math.cos(a) * r * open, Math.sin(a) * r * open, a, open, open, () => { form(c, () => curve(c, [[-24, 0], [4, -30], [long * 0.62, -25], [long * 0.72, 0], [long * 0.62, 25], [4, 30]]), { fill: colour, shade: "rgba(170,40,20,0.22)", line: C.ink, width: 4, size: 50 }); }); }
    if (open < 0.6) form(c, () => curve(c, [[0, -74 * bud], [46 * bud, -20], [34 * bud, 34 * bud], [-34 * bud, 34 * bud], [-46 * bud, -20]]), { fill: mix(C.leaf, C.petal, bud * 0.45), shade: "rgba(20,70,40,0.4)", line: C.ink, width: 6, size: 80 });
    if (open > 0.1) at(c, 0, 0, 0, open, open, () => { form(c, () => oval(c, 0, 0, 82, 78), { fill: "#b9672f", shade: "rgba(90,20,30,0.4)", rim: "#ffd68c", line: C.ink, width: 5, size: 110 }); at(c, 0, -10, 0, 1, 1, () => face(c, t, { lid: Math.max(blink(t, 3, 2.3), 1 - seg(t, T.bloom + 0.2, T.bloom + 0.42)), look: [clamp((d.x - 800) / 200, -0.8, 0.8), t < T.bloom + 0.7 ? 0 : -0.95], smile: seg(t, T.bloom + 0.3, T.bloom + 0.8), skin: "#b9672f", size: 0.86 })); });
  }); };

// ---- The one thing that travels ----
const water = (c, t, d) => { const fast = d.fast || 0, r = { cloud: 66 + wave(t, 9) * 2, air: 64, roof: 62, edge: 56 + 10 * seg(t, T.edge, T.drip), soil: 54, seed: 54 * (1 - seg(t, T.touch, T.touch + 0.45, ease.sine)), flower: 54, mist: 54 + 12 * seg(t, T.home - 0.6, T.home) }[d.on]; if (!(r > 1)) { if (d.on === "stem") { glow(c, d.x, d.y + 24, 150, C.drop, 0.75); oval(c, d.x, d.y + 24, 15, 24); c.fillStyle = C.dropLight; c.fill(); } return; }
  const flat = d.on === "roof" ? 0.8 - ring(t, T.roof, 0.42, 2.6, 5) : d.on === "flower" ? 0.94 + ring(t, T.bloom + 0.3, 0.16, 2.4, 3) : d.on === "seed" ? 1 - 0.6 * seg(t, T.touch, T.touch + 0.3) : 1, long = d.on === "roof" || d.on === "flower" ? 0.25 : d.on === "mist" ? lerp(0.25, 0.75, seg(t, T.home - 0.9, T.home)) - 0.2 * d.rise : d.on === "edge" ? 0.6 : 0.75 + fast * 1.5, turn = d.on === "roof" ? 0.38 : d.on === "mist" ? Math.sin((t - T.lift) * 4) * 0.22 * d.rise : 0;
  const dark = d.on === "seed" ? 1 : d.on === "soil" ? seg(t, T.soil, T.soil + 0.6) : 0; glow(c, d.x, d.y, r * (3.2 + 2.3 * dark), C.drop, 0.42 + 0.28 * dark);
  if (fast > 0.25) { c.fillStyle = linear(c, 0, d.y - r * (3 + fast * 8), 0, d.y, alpha(C.drop, 0), alpha(C.drop, 0.55)); c.beginPath(); c.moveTo(d.x - r * 0.5, d.y); c.lineTo(d.x, d.y - r * (3 + fast * 8)); c.lineTo(d.x + r * 0.5, d.y); c.fill(); }
  at(c, d.x, d.y, turn, 1 / Math.sqrt(flat) - fast * 0.12, flat, () => { form(c, () => { c.beginPath(); c.moveTo(0, -r * (1 + long)); c.bezierCurveTo(r * 0.34, -r * (0.7 + long * 0.2), r, -r * 0.42, r, r * 0.12); c.bezierCurveTo(r, r * 0.72, r * 0.55, r, 0, r); c.bezierCurveTo(-r * 0.55, r, -r, r * 0.72, -r, r * 0.12); c.bezierCurveTo(-r, -r * 0.42, -r * 0.34, -r * (0.7 + long * 0.2), 0, -r * (1 + long)); c.closePath(); }, { fill: C.drop, shade: alpha(C.dropDark, 0.75), rim: C.dropLight, line: "#08386f", width: 5, size: r * 1.5, detail: () => { glow(c, r * 0.25, r * 0.45, r * 0.8, "#8fe9ff", 0.7); } }); oval(c, -r * 0.36, -r * 0.18, r * 0.17, r * 0.3, 0.4); c.fillStyle = "rgba(255,255,255,0.92)"; c.fill(); }); };

export const draw = (c, t) => {
  const d = drop(t), cam = camera(t), light = day(t), layer = makeView(c, W, H, cam), high = clamp(1 - cam.y / 2600), under = clamp((d.y - GROUND) / 620) * (t < T.grow ? 1 : 1 - seg(t, T.grow + 0.45, T.air + 0.1));
  c.fillStyle = linear(c, 0, 0, 0, H, mix(mix("#574a72", "#f2a55f", light), "#4a3f63", high * (1 - light)), mix("#8d7390", "#ffce85", light), mix("#c99d97", "#ffe9bd", light)); c.fillRect(0, 0, W, H);
  if (light > 0.02) { glow(c, 250, 560, 700, "#ffd08a", light * 0.24); }
  if (cam.y < 5400) { layer(0.16, () => { for (let i = 0; i < 12; i++) cloud(c, -260 + hash(i) * 1600 + wave(t, 1, i) * 40, -300 + i * 150, 190 + hash(i * 3) * 140, alpha(mix("#7d6a88", "#fff0d4", light), 0.5), i); });
    layer(0.34, () => { c.drawImage(hills(0), -460, 1690); c.save(); c.globalAlpha = clamp(light); c.drawImage(hills(1), -460, 1690); c.restore(); }); }
  if (cam.y < 2800) layer(0.62, () => { for (let i = 0; i < 9; i++) cloud(c, -200 + hash(i * 7) * 1500 + wave(t, 1, i) * 60, 520 + i * 250, 170 + hash(i * 3) * 120, alpha(mix("#a48fa6", "#fff4df", light), 0.42), i + 20); });
  layer(1, () => {
    if (cam.y > 1700) {
      c.drawImage(wall(), -440, 2400); if (light < 0.95) glow(c, 245, 3640, 420, "#ffb95c", 0.4 * (1 - light));
      c.fillStyle = "#5d3530"; c.fillRect(655, 2990, 40, 1310); c.fillStyle = "rgba(255,205,160,0.25)"; c.fillRect(657, 2990, 8, 1310);
      c.drawImage(tin(), -420, 2500); sparrow(c, t, d);
    }
    if (cam.y > 3000) {
      for (let i = 0; i < 90; i++) { const x = -420 + i * 19 + hash(i) * 10; if (Math.abs(x - 800) > 46) blade(c, x, GROUND + 14, 40 + hash(i * 3) * 90, wave(t, 12, i * 0.4) * 9, 7, mix(mix("#54684a", "#3c5145", hash(i)), "#86b04c", light * 0.75)); }
      c.drawImage(soil(), -300, GROUND); c.fillStyle = mix("#54684a", "#7aa348", light); c.fillRect(-500, GROUND - 5, 2200, 22);
      c.strokeStyle = "rgba(20,8,24,0.55)"; c.lineWidth = 26; c.lineCap = "round"; if (t > T.soil && t < T.air + 1) { c.beginPath(); for (let i = 0; i <= 24; i++) { const p = drop(lerp(T.soil, Math.min(t, T.touch - 0.01), i / 24)); c.lineTo(p.x, p.y); } c.stroke(); }
      const crawl = 330 + wave(t, 3) * 70, body = Array.from({ length: 9 }, (_, i) => [crawl + i * 26, 4910 + Math.sin(i * 0.9 + t * 5) * 13]); for (const [colour, width] of [[C.ink, 42], ["#d98a86", 31]]) { curve(c, body, false); c.strokeStyle = colour; c.lineWidth = width; c.stroke(); } eye(c, body[8][0], body[8][1] - 7, 12, { look: [clamp((d.x - body[8][0]) / 300, -1, 1), clamp((d.y - 4910) / 300, -1, 1)], line: C.ink, lid: blink(t, 8), skin: "#d98a86" }); // a worm turns its head
      seed(c, t);
    }
  });
  if (under > 0.01) { const s = (v, mid, from) => (v - from) * cam.zoom + mid, x = s(d.x, W / 2, cam.x), y = s(d.y, H / 2, cam.y), r = lerp(900, t < T.touch ? 520 : lerp(520, 330, seg(t, T.touch, T.wake - 0.3)), under); c.fillStyle = radial(c, x, y, r * 1.7, "rgba(16,6,24,0)", `rgba(16,6,24,${0.55 * under})`, `rgba(12,5,20,${0.95 * under})`); c.fillRect(0, 0, W, H); if (t > T.touch) glow(c, x, y + 110 * cam.zoom, 420, C.drop, 0.32 * seg(t, T.touch, T.touch + 0.5) * (1 - seg(t, T.grow, T.grow + 0.5))); }
  layer(1, () => {
    burst(c, t, T.bloom + 0.08, ...HEAD, { count: 20, speed: 620, life: 1.2, size: 8, gravity: 240, colour: "#ffd76a", glowing: true, seed: 4 });
    plant(c, t, d);
    burst(c, t, T.roof, 540, roofY(540) - 10, { count: 12, speed: 420, life: 0.5, size: 8, gravity: 1300, colour: "#bfeeff", spread: 2.4 });
    burst(c, t, T.soil, 800, GROUND - 6, { count: 16, speed: 460, life: 0.55, size: 9, gravity: 1300, colour: "#bfeeff", spread: 2.2, seed: 2 });
    burst(c, t, T.air, 800, GROUND - 4, { count: 18, speed: 440, life: 0.7, size: 15, gravity: 1200, colour: "#6d4033", spread: 2.6, seed: 3 });
    if (d.on === "cloud" || cam.y < 1500) { const tone = (k) => mix(mix("#8a7896", "#cdb6bd", k), "#fff1d8", light * 0.8); for (const [y, size, k] of [[-900, 620, 0], [-560, 520, 0.3], [-300, 420, 0.6], [-96, 320, 0.95]]) for (let i = 0; i < 6; i++) cloud(c, -160 + i * 270 + wave(t, 2, i + y) * 16, y + Math.abs(i - 2.6) * 20, size, tone(k), i + size); }
    water(c, t, d);
  });
  const wet = (1 - seg(t, T.touch, T.grow)) * (1 - under) + seg(t, T.home - 0.5, END, ease.sine); if (wet > 0.02) { c.save(); c.beginPath(); c.rect(0, 0, W, H / 2 + (GROUND - cam.y) * cam.zoom); c.clip(); c.lineCap = "round"; for (let i = 0; i < 70; i++) { const deep = 0.5 + hash(i * 3) * 0.7, span = 2600, y = ((((hash(i) * span + t * span - cam.y * deep) % span) + span) % span) - 340, long = 60 + deep * 70; c.strokeStyle = `rgba(240,226,232,${0.3 * wet * deep})`; c.lineWidth = 1.5 + deep * 1.8; c.beginPath(); c.moveTo(hash(i * 7) * W, y); c.lineTo(hash(i * 7) * W, y + long); c.stroke(); } c.restore(); }
  finish(c, W, H, t, { bloom: 0.07 + light * 0.03, vignette: 0.34, tint: light > 0.3 ? alpha("#ffb060", 0.16 * light) : undefined });
};
