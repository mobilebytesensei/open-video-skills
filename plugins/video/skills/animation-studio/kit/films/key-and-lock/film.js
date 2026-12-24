// The Key and the Lock. A shy key wakes a grumpy old padlock, and a forgotten door opens.
import { TAU, alpha, at, bake, blade, blink, box, burst, clamp, cloud, curve, ease, eye, finish, fireflies, form, glow, hash, hop, keys, leaf, lerp, limb, linear, makeView, mix, noise, oval, radial, ring, seg, shadow } from "../../stage.js";

export const settings = { width: 1080, height: 1920, seconds: 17, fps: 24 };
const W = 1080, H = 1920, GROUND = 1560;
const T = { hop: [2.7, 3.3, 3.9], look: 4.7, wave: 5.0, wake: 6.1, see: 6.9, nod: 7.7, leap: 8.55, hit: 9.25, strain: 9.9, click: 10.75, pop: 11.0, open: 11.45, done: 13.4 };
export const cues = [
  { t: 0, sound: "night" }, ...T.hop.map((t) => ({ t: t + 0.46, sound: "step" })), { t: T.wave, sound: "chirp" }, { t: 1.0, sound: "snore" }, { t: 4.2, sound: "snore" }, { t: T.wake, sound: "creak" }, { t: T.see, sound: "hum" },
  { t: T.leap + 0.2, sound: "whoosh" }, { t: T.hit, sound: "clank" }, { t: T.strain, sound: "creak" }, { t: T.click, sound: "click" }, { t: T.pop, sound: "pop" }, { t: T.open, sound: "door" }, { t: T.open + 0.5, sound: "shimmer" },
];
const C = { ink: "#1d1230", stone: "#6a6596", stoneDark: "#3b3767", wood: "#8a4b2c", woodDark: "#4d2419", gold: "#f4b83f", goldDark: "#b86a1d", iron: "#7f8db8", ironDark: "#454f80", leaf: "#3f8f6a", leafDark: "#1f5550", warm: "#ffc765", light: "#ffe7a6" };
const DOOR = { left: 425, right: 965, top: 905, r: 270 }, LOCK = [432, 985], HOLE = 214;
const doorway = (c, grow = 0) => { const { left: l, right: r, top, r: rad } = DOOR; c.beginPath(); c.moveTo(l - grow, GROUND + 6); c.lineTo(l - grow, top); c.arc((l + r) / 2, top, rad + grow, Math.PI, 0); c.lineTo(r + grow, GROUND + 6); c.closePath(); };

// ---- Sky and distance ----
const sky = (c, t) => {
  c.fillStyle = linear(c, 0, -500, 0, 1000, "#0b1033", "#1d1d58", "#4a2f7c", "#a85a8e", "#f0a07c"); c.fillRect(-700, -900, 2500, 2700);
  for (let i = 0; i < 150; i++) { const on = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.5 + hash(i)) + i)); oval(c, -500 + hash(i * 3) * 2100, -600 + hash(i * 5) * 1150, 1 + 2.2 * hash(i * 7) ** 3); c.fillStyle = `rgba(255,246,220,${on * (0.9 - hash(i * 5) * 0.6)})`; c.fill(); }
  glow(c, 770, 250, 460, "#8f86d8", 0.55);
  form(c, () => oval(c, 770, 250, 104), { fill: "#fff1cf", shade: "#e6c7b4", size: 150, light: [-0.5, -0.4], detail: () => { for (const [x, y, r] of [[735, 215, 20], [800, 290, 27], [812, 208, 13], [740, 300, 11]]) { oval(c, x, y, r); c.fillStyle = "rgba(196,150,150,0.28)"; c.fill(); } } });
};
const hills = (c, t, back) => {
  const base = back ? 640 : 730, colour = back ? ["#6a4a93", "#8b5a96"] : ["#352f68", "#5a4384"];
  const points = Array.from({ length: 16 }, (_, i) => [-800 + i * 180, base + noise(i * 0.8, back ? 3 : 8) * (back ? 95 : 65)]);
  curve(c, [...points, [2100, 2000], [-900, 2000]]); c.fillStyle = linear(c, 0, base - 80, 0, base + 320, ...colour); c.fill();
  if (back) {
    const x = 265, y = 610; c.fillStyle = "#4b3a80";
    for (const [dx, w, h] of [[0, 60, 180], [-70, 40, 120], [62, 44, 145], [115, 32, 95], [-118, 30, 80]]) { c.fillRect(x + dx - w / 2, y - h, w, h + 70); c.beginPath(); c.moveTo(x + dx - w * 0.68, y - h); c.lineTo(x + dx, y - h - w * 1.25); c.lineTo(x + dx + w * 0.68, y - h); c.fill(); }
    for (const [dx, dy] of [[0, -120], [-12, -70], [62, -90], [-70, -70], [14, -30], [115, -50]]) { const on = 0.75 + 0.25 * noise(t * 2, dx + 200); glow(c, x + dx, y + dy, 26, "#ffb95c", on * 0.7); c.fillStyle = "#ffd98a"; c.fillRect(x + dx - 4, y + dy - 7, 8, 14); }
  } else for (let i = 0; i < 34; i++) { const x = -700 + i * 74 + hash(i) * 40, h = 90 + hash(i * 3) * 120, y = base + 45 + noise(i, 4) * 25, sway = Math.sin(t * 0.8 + i) * 3; c.fillStyle = mix("#2b2960", "#40376f", hash(i * 9)); for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x - h * (0.3 - k * 0.07), y - k * h * 0.27); c.lineTo(x + sway * (k + 1) * 0.6, y - h * (0.5 + k * 0.27)); c.lineTo(x + h * (0.3 - k * 0.07), y - k * h * 0.27); c.fill(); } }
};

// ---- The garden wall, painted once ----
const wall = () => bake("wall", 1900, 1700, (c) => {
  c.translate(400, 0); const top = 720;
  c.save(); c.beginPath(); c.rect(-400, top, 1900, GROUND - top + 20); c.clip(); c.beginPath(); c.rect(-400, 0, 1900, 1700); const { left: l, right: r, r: rad } = DOOR; c.moveTo(l - 88, GROUND); c.lineTo(l - 88, DOOR.top); c.arc((l + r) / 2, DOOR.top, rad + 88, Math.PI, 0); c.lineTo(r + 88, GROUND); c.clip("evenodd");
  c.fillStyle = C.stoneDark; c.fillRect(-400, 0, 1900, 1700);
  for (let row = 0; row < 26; row++) for (let i = -1; i < 17; i++) {
    const s = row * 31 + i, y = 505 + row * 44, x = -420 + i * 112 + (row % 2) * 56 + hash(s) * 10, w = 100 + hash(s * 3) * 14, h = 36;
    box(c, x, y, w, h, 9 + hash(s) * 6); c.fillStyle = mix(mix("#4b467c", "#7a73a6", hash(s * 7)), "#3a5a72", hash(s * 11) * 0.35); c.fill();
    c.save(); c.clip(); c.fillStyle = "rgba(210,196,255,0.17)"; c.fillRect(x, y, w, 5); c.fillStyle = "rgba(16,10,44,0.28)"; c.fillRect(x, y + h - 9, w, 9); for (let k = 0; k < 5; k++) { oval(c, x + hash(s * 13 + k) * w, y + hash(s * 17 + k) * h, 1 + 3 * hash(s + k)); c.fillStyle = k % 2 ? "rgba(20,14,50,0.25)" : "rgba(220,210,255,0.13)"; c.fill(); } c.restore();
  }
  c.restore();
  for (let i = -4; i < 18; i++) { const x = i * 92, y = 690; if (x > 300 && x < 1010) continue; box(c, x, y, 88, 44, 10); c.fillStyle = mix("#7d76ab", "#6a6496", hash(i + 9)); c.fill(); c.fillStyle = "rgba(230,220,255,0.3)"; c.fillRect(x + 6, y + 3, 76, 6); }
  const cx = (l + r) / 2; // the arch, stone by stone
  const block = (path, s) => { path(); c.fillStyle = mix("#8f86bb", "#6e6699", hash(s * 5)); c.fill(); c.save(); c.clip(); for (let k = 0; k < 9; k++) { c.fillStyle = k % 2 ? "rgba(25,16,58,0.16)" : "rgba(235,225,255,0.14)"; oval(c, l - 90 + hash(s * 7 + k) * 720, 560 + hash(s * 9 + k) * 1000, 26); c.fill(); } c.restore(); path(); c.strokeStyle = "#2c2656"; c.lineWidth = 5; c.stroke(); };
  for (let i = 0; i < 13; i++) { const a = Math.PI + (i / 13) * Math.PI, b = Math.PI + ((i + 1) / 13) * Math.PI, o = i === 6 ? 112 : 84; block(() => { c.beginPath(); c.arc(cx, DOOR.top, rad + o, a, b); c.arc(cx, DOOR.top, rad, b, a, true); c.closePath(); }, i + 40); }
  for (let i = 0; i < 9; i++) for (const side of [0, 1]) { const y = DOOR.top + i * 73, x = side ? r : l - 84; block(() => box(c, x - (i % 2 ? 10 : 0) * (side ? 0 : 1), y, 84 + (i % 2 ? 10 : 0), 72, 6), i * 2 + side); }
  c.lineCap = "round"; for (let i = 0; i < 60; i++) { const x = l - 90 + hash(i * 3) * 720; if (Math.abs(x - cx) < 300) continue; oval(c, x, GROUND - hash(i) * 60, 10 + hash(i * 2) * 26, 8 + hash(i * 4) * 9); c.fillStyle = alpha(mix("#3f8f6a", "#23605a", hash(i * 9)), 0.55); c.fill(); }
});
const ground = () => bake("ground", 1900, 700, (c) => {
  c.fillStyle = linear(c, 0, 0, 0, 640, "#4c4377", "#2a2355", "#15102f"); c.fillRect(0, 0, 1900, 700);
  for (let row = 0; row < 9; row++) { const y = 6 + row * row * 5.2 + row * 22, h = 18 + row * 9; for (let i = 0; i < 30; i++) { const s = row * 41 + i, w = 46 + row * 17, x = -60 + i * (w + 7) + hash(s) * 14 - row * 40; if (x > 1960) break; oval(c, x + w / 2, y + h / 2, w / 2, h / 2); c.fillStyle = linear(c, 0, y, 0, y + h, mix("#8a7db4", "#6d609c", hash(s)), "#3d3468"); c.fill(); c.strokeStyle = "rgba(24,16,54,0.7)"; c.lineWidth = 3; c.stroke(); } }
});
const doorSheet = () => bake("door", 560, 960, (c) => {
  c.translate(10 - DOOR.left, 960 - GROUND - 10); doorway(c); c.save(); c.clip(); c.fillStyle = C.wood; c.fillRect(400, 600, 620, 1000);
  for (let i = 0; i < 6; i++) { const x = 425 + i * 90; c.fillStyle = linear(c, x, 0, x + 90, 0, mix("#a55e35", "#7e4226", hash(i * 3)), mix("#8d4c2b", "#6b3521", hash(i * 5))); c.fillRect(x, 600, 90, 1000); c.strokeStyle = "rgba(48,18,16,0.4)"; for (let k = 0; k < 9; k++) { const gx = x + 8 + k * 9.5; c.lineWidth = 1 + hash(i * 9 + k) * 2.4; c.beginPath(); c.moveTo(gx, 600); for (let y = 600; y <= 1600; y += 50) c.lineTo(gx + noise(y / 130, i * 7 + k) * 5, y); c.stroke(); } if (hash(i * 13) > 0.35) { const y = 820 + hash(i) * 520; for (let k = 4; k > 0; k--) { oval(c, x + 45, y, 5 * k, 8 * k); c.strokeStyle = "rgba(48,18,16,0.5)"; c.lineWidth = 2; c.stroke(); } } c.fillStyle = "rgba(30,8,14,0.75)"; c.fillRect(x - 3, 600, 6, 1000); c.fillStyle = "rgba(255,190,130,0.22)"; c.fillRect(x + 4, 600, 3, 1000); }
  for (const y of [845, 1390]) { c.beginPath(); c.moveTo(965, y - 32); c.lineTo(600, y - 22); c.quadraticCurveTo(530, y - 62, 520, y); c.quadraticCurveTo(530, y + 62, 600, y + 22); c.lineTo(965, y + 32); c.closePath(); c.fillStyle = linear(c, 0, y - 40, 0, y + 40, "#6d78a8", "#3a416c"); c.fill(); c.strokeStyle = C.ink; c.lineWidth = 6; c.stroke(); for (let x = 590; x < 960; x += 82) { oval(c, x, y, 11); c.fillStyle = radial(c, x - 4, y - 4, 14, "#d2dcff", "#5a6594"); c.fill(); c.lineWidth = 3; c.stroke(); } }
  c.fillStyle = linear(c, 425, 0, 965, 0, "rgba(255,190,110,0.16)", "rgba(20,10,50,0.42)"); c.fillRect(400, 600, 620, 1000); c.fillStyle = linear(c, 0, 630, 0, 900, "rgba(14,6,36,0.75)", "rgba(14,6,36,0)"); c.fillRect(400, 600, 620, 320); c.restore();
  doorway(c); c.strokeStyle = C.ink; c.lineWidth = 9; c.stroke();
});
const door = (c, open) => { // drawn in strips, so the far edge gets smaller as it swings away
  const sheet = doorSheet(), n = 60, turn = open * 1.28, near = Math.cos(turn), depth = Math.sin(turn) * 0.3; let x = DOOR.right + 10;
  for (let i = n - 1; i >= 0; i--) { const k = 1 - (i + 0.5) / n, scale = 1 / (1 + depth * k), w = (560 / n) * near * scale, h = 960 * scale; x -= w; c.drawImage(sheet, (i * 560) / n, 0, 560 / n + 1, 960, x, GROUND + 10 - h - (960 - h) * 0.45, w + 1.2, h); }
  if (open > 0.02) { c.save(); doorway(c); c.clip(); c.fillStyle = `rgba(30,10,30,${0.35 * open})`; c.fillRect(x, 600, DOOR.right - x, 1000); c.fillStyle = alpha(C.light, 0.9 * open); c.fillRect(x - 2, 660, 7, 880); c.restore(); }
};

// ---- Behind the door: a tree that grows keys ----
const beyond = (c, t, open) => {
  c.save(); doorway(c); c.clip(); c.fillStyle = linear(c, 0, 640, 0, GROUND, "#e8763f", "#f7a24e", "#ffd07a", "#ffc36a"); c.fillRect(400, 600, 600, 1000); glow(c, 690, 1080, 420, "#ffdf8a", 0.4);
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.27 + Math.sin(t * 0.3 + i) * 0.03; c.save(); c.translate(695, 1090); c.rotate(a); c.fillStyle = linear(c, 0, 0, 760, 0, "rgba(255,244,196,0.42)", "rgba(255,240,180,0)"); c.beginPath(); c.moveTo(0, -8); c.lineTo(760, -70); c.lineTo(760, 70); c.lineTo(0, 8); c.fill(); c.restore(); }
  curve(c, [[380, 1430], [520, 1380], [700, 1400], [860, 1370], [1010, 1420], [1010, 1640], [380, 1640]]); c.fillStyle = linear(c, 0, 1370, 0, 1570, "#8fa84a", "#4d7a45"); c.fill();
  c.fillStyle = linear(c, 0, 1390, 0, 1570, "#ffe9b0", "#f2b765"); c.beginPath(); c.moveTo(680, 1392); c.quadraticCurveTo(760, 1450, 560, 1575); c.lineTo(850, 1575); c.quadraticCurveTo(830, 1450, 712, 1392); c.fill();
  c.fillStyle = "#6b3029"; curve(c, [[660, 1420], [676, 1300], [640, 1190], [668, 1180], [696, 1240], [738, 1160], [762, 1176], [722, 1300], [742, 1420], [700, 1402]]); c.fill();
  for (const [k, colour] of [[0, "#a8422f"], [1, "#d8692f"], [2, "#f49a3c"]]) for (let i = 0; i < 26; i++) { const a = hash(i * 3 + k * 40) * TAU, d = Math.sqrt(hash(i * 5 + k * 40)) * 185, sway = Math.sin(t * 1.3 + i) * 5; oval(c, 700 + Math.cos(a) * d + sway - k * 9, 1040 + Math.sin(a) * d * 0.74 - k * 18, 48 - k * 11, 42 - k * 9); c.fillStyle = alpha(colour, 0.92); c.fill(); }
  for (let i = 0; i < 9; i++) { const x = 545 + i * 39, y = 1085 + Math.sin(i * 2.1) * 48, swing = Math.sin(t * 1.7 + i * 1.3) * 0.16; at(c, x, y, swing, 1, 1, () => { c.strokeStyle = "#a2602d"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 48); c.stroke(); glow(c, 0, 72, 50, "#ffe08a", 0.5); c.strokeStyle = "#fff0b0"; c.lineWidth = 7; oval(c, 0, 62, 11); c.stroke(); c.beginPath(); c.moveTo(0, 74); c.lineTo(0, 108); c.moveTo(0, 104); c.lineTo(11, 104); c.moveTo(0, 93); c.lineTo(9, 93); c.stroke(); }); }
  c.globalAlpha = (1 - open) * 0.9; c.fillStyle = "#ffeeb8"; c.fillRect(400, 600, 600, 1000); c.restore();
};

// ---- The lock ----
const lock = (c, p) => at(c, LOCK[0], LOCK[1], p.swing, 1, 1, () => {
  c.save(); c.translate(0, -p.lift); c.translate(46, 80); c.rotate(p.lift * 0.012); c.translate(-46, -80);
  const bow = () => { c.beginPath(); c.moveTo(-50, 108 - (p.lift > 4 ? 30 : 0)); c.lineTo(-50, 34); c.arc(0, 34, 50, Math.PI, 0); c.lineTo(50, 116 + p.lift); };
  c.lineCap = "round"; bow(); c.strokeStyle = C.ink; c.lineWidth = 40; c.stroke(); bow(); c.strokeStyle = linear(c, -60, 0, 60, 0, "#e2e9ff", "#8d99c4", "#59648f"); c.lineWidth = 28; c.stroke(); bow(); c.strokeStyle = "rgba(255,255,255,0.45)"; c.lineWidth = 6; c.translate(-6, -5); c.stroke(); c.restore();
  at(c, 0, 292, 0, 2 - p.squash, p.squash, () => { c.translate(0, -292);
    const body = () => box(c, -122, 78, 244, 214, 54);
    form(c, body, { fill: linear(c, 0, 78, 0, 292, "#8f9ccb", "#5d6a9f"), shade: "rgba(38,34,92,0.55)", rim: p.rim, line: C.ink, width: 9, light: p.light, size: 210, detail: () => { for (let i = 0; i < 26; i++) { oval(c, -120 + hash(i * 3) * 240, 80 + hash(i * 7) * 210, 5 + hash(i) * 16, 3 + hash(i * 2) * 8); c.fillStyle = i % 3 ? "rgba(40,40,96,0.12)" : "rgba(196,112,66,0.22)"; c.fill(); } } });
    form(c, () => box(c, -96, 100, 192, 170, 42), { fill: linear(c, 0, 100, 0, 270, "#e0a551", "#b06a2c"), shade: "rgba(104,44,40,0.42)", rim: alpha("#ffe2a0", 0.6), line: C.ink, width: 6, light: p.light, size: 160 });
    for (const [x, y] of [[-105, 95], [105, 95], [-105, 275], [105, 275]]) { oval(c, x, y, 8); c.fillStyle = "#c7d2f5"; c.fill(); c.strokeStyle = C.ink; c.lineWidth = 3; c.stroke(); }
    for (const s of [-1, 1]) { oval(c, s * 74, 190, 21, 13); c.fillStyle = `rgba(232,92,74,${0.18 + 0.4 * p.blush})`; c.fill(); eye(c, s * 43, 140, 35, { look: p.look, lid: Math.max(p.lid[s < 0 ? 0 : 1], p.blink), wide: p.wide, smile: p.smile, iris: "#2f6f7a", line: C.ink, skin: "#c88a42" }); c.strokeStyle = "#4b2a2c"; c.lineCap = "round"; c.lineWidth = 15; c.beginPath(); c.moveTo(s * 18, 100 - p.brow[0] * 16 + p.brow[1] * 13); c.quadraticCurveTo(s * 45, 82 - p.brow[0] * 20, s * 76, 98 - p.brow[0] * 15 - p.brow[1] * 7); c.stroke(); }
    c.fillStyle = "#1c0d1e"; oval(c, 0, 206, 19 * p.hole); c.fill(); c.beginPath(); c.moveTo(-9 * p.hole, 210); c.lineTo(9 * p.hole, 210); c.lineTo(16 * p.hole, 206 + 42 * p.hole); c.lineTo(-16 * p.hole, 206 + 42 * p.hole); c.fill(); c.strokeStyle = "#6b3b1c"; c.lineWidth = 4; oval(c, 0, 206, 21 * p.hole); c.stroke();
  });
});

// ---- The key ----
const face = (c, p, r) => {
  const lobes = () => { c.beginPath(); for (const [x, y] of [[0, -r * 1.02], [-r * 1.02, -r * 0.12], [r * 1.02, -r * 0.12]]) { c.moveTo(x + r * 0.4, y); c.arc(x, y, r * 0.4, 0, TAU); } };
  form(c, lobes, { fill: C.goldDark, line: C.ink, width: 7 }); c.save(); lobes(); c.clip(); c.fillStyle = linear(c, 0, -r * 1.4, 0, r * 0.3, "#ffdc7c", C.gold); lobes(); c.fill(); c.restore();
  for (const [x, y] of [[0, -r * 1.06], [-r * 1.07, -r * 0.14], [r * 1.07, -r * 0.14]]) { oval(c, x, y, r * 0.16); c.fillStyle = "#6a2f1e"; c.fill(); }
  form(c, () => oval(c, 0, 0, r), { fill: radial(c, -r * 0.35, -r * 0.45, r * 1.7, "#ffe796", C.gold, "#d98a26"), shade: "rgba(150,70,24,0.5)", rim: p.rim, line: C.ink, width: 7, light: p.light, size: r * 1.7 });
  c.save(); c.globalAlpha = 0.75; oval(c, -r * 0.48, -r * 0.58, r * 0.2, r * 0.1, -0.7); c.fillStyle = "#fffbe2"; c.fill(); c.restore();
  for (const s of [-1, 1]) { eye(c, s * r * 0.37 + p.look[0] * 3, -r * 0.06, r * 0.31, { look: p.look, lid: p.blink, wide: p.wide, smile: p.smile, iris: "#6b3a8a", line: C.ink, skin: "#f0b03c" }); oval(c, s * r * 0.64, r * 0.36, r * 0.16, r * 0.1); c.fillStyle = "rgba(238,96,72,0.5)"; c.fill(); c.strokeStyle = C.ink; c.lineWidth = r * 0.09; c.lineCap = "round"; c.beginPath(); c.moveTo(s * r * 0.19, -r * (0.56 + 0.1 * p.brow)); c.quadraticCurveTo(s * r * 0.34, -r * 0.62, s * r * 0.52, -r * (0.5 - 0.1 * p.brow)); c.stroke(); }
  c.strokeStyle = C.ink; c.lineWidth = r * 0.085; const open = p.mouth; c.beginPath(); c.moveTo(-r * 0.18, r * 0.4); c.quadraticCurveTo(0, r * (0.4 + 0.2 * p.happy), r * 0.18, r * 0.4); if (open > 0.05) { c.bezierCurveTo(r * 0.2, r * (0.45 + 0.5 * open), -r * 0.2, r * (0.45 + 0.5 * open), -r * 0.18, r * 0.4); c.fillStyle = "#6a1a28"; c.fill(); } c.stroke();
};
const mitten = (c, [x, y], angle) => at(c, x, y, angle, 1, 1, () => { form(c, () => { c.beginPath(); c.ellipse(9, 0, 16, 13, 0, 0, TAU); c.closePath(); }, { fill: "#fff3dc", shade: "rgba(150,110,170,0.35)", line: C.ink, width: 5, size: 30 }); oval(c, 6, -12, 6, 8, 0.4); c.fillStyle = "#fff3dc"; c.fill(); c.lineWidth = 4; c.strokeStyle = C.ink; c.stroke(); });
const boot = (c, [x, y], turn) => at(c, x, y, turn, 1, 1, () => form(c, () => { c.beginPath(); c.moveTo(-13, -17); c.lineTo(10, -17); c.quadraticCurveTo(12, -5, 26, -3); c.quadraticCurveTo(33, 9, 24, 11); c.lineTo(-13, 11); c.quadraticCurveTo(-18, -2, -13, -17); c.closePath(); }, { fill: "#c9423f", shade: "rgba(74,12,44,0.5)", rim: "rgba(255,190,150,0.5)", line: C.ink, width: 5, size: 40 }));
const key = (c, p) => {
  const arm = { upper: 40, lower: 38, width: 14, tip: 12, fill: "#e2992e", line: C.ink, outline: 4.5 };
  if (p.inLock) return at(c, LOCK[0], LOCK[1], p.swing, 1, 1, () => at(c, 0, HOLE, 0, 1, 1, () => {
    const r = 40; for (const s of [-1, 1]) { const foot = [s * 15 + p.dangle * 13, r + 42 - Math.abs(p.dangle * s) * 5]; at(c, 0, 0, p.turn, 1, 1, () => {}); const root = [Math.sin(-p.turn) * r * 0.8 + s * 9 * Math.cos(p.turn), Math.cos(p.turn) * r * 0.8 + s * 9 * Math.sin(p.turn)]; const l = limb(c, root, [root[0] + (foot[0] - s * 9), root[1] + foot[1] - r], { ...arm, upper: 22, lower: 24, bend: s, width: 12 }); boot(c, l.end, p.dangle * 0.5 + s * 0.12); }
    for (const s of [-1, 1]) { const a = s * Math.cos(p.turn) * r * 0.85, b = s * Math.sin(p.turn) * r * 0.85, grip = p.cheer ? [s * (104 + Math.sin(p.time * 14 + s) * 5), 8 - p.cheer * 34 + Math.sin(p.time * 14) * 8] : [s * 76, 10 + s * p.effort * 8]; const l = limb(c, [a, b], [lerp(s * 70, grip[0], p.cheer || 1), grip[1]], { ...arm, bend: -s }); mitten(c, l.end, l.angle); }
    at(c, 0, 0, p.turn, 1 + p.effort * 0.04, 1 - p.effort * 0.05, () => face(c, p, r));
  }));
  shadow(c, p.x, GROUND + 26, 78 - p.air * 26, 15, 0.55 - p.air * 0.25);
  at(c, p.x, p.y + 22, p.lean, p.scale * (2 - p.squash), p.scale * p.squash, () => {
    for (const s of [-1, 1]) { const lift = p.air * (s < 0 ? 18 : 6), l = limb(c, [s * 10, -48], [s * 21 - p.lean * 30, -10 - lift], { ...arm, upper: 24, lower: 24, bend: -1, width: 13 }); boot(c, l.end, p.lean * -0.6 + p.air * 0.35); }
    limb(c, [-6, -116], p.hands[0], { ...arm, bend: 1 });
    form(c, () => { c.beginPath(); c.roundRect(-14, -140, 28, 100, 10); c.roundRect(10, -92, 27, 17, 4); c.roundRect(10, -66, 34, 19, 4); }, { fill: linear(c, -14, 0, 40, 0, "#ffd873", C.gold, "#c97a22"), rim: p.rim, line: C.ink, width: 6, light: p.light, size: 50 });
    form(c, () => box(c, -22, -132, 44, 14, 7), { fill: "#ffd977", line: C.ink, width: 5 });
    const l = limb(c, [8, -116], p.hands[1], { ...arm, bend: -1 }); mitten(c, l.end, l.angle); mitten(c, p.hands[0], 1.4);
    at(c, 0, -134, p.tilt, 1, 1, () => { c.translate(0, -58); face(c, p, 62); });
  });
};

// ---- Small lives and plants ----
const owl = (c, t, look) => { const nod = seg(t, 9.2, 9.4) - seg(t, 9.7, 10), y = 690 - Math.abs(Math.sin(t * 1.4)) * 2; at(c, 150, y, 0, 1, 1 - nod * 0.12, () => { form(c, () => curve(c, [[0, -118], [46, -96], [54, -40], [32, 0], [-32, 0], [-54, -40], [-46, -96]]), { fill: "#7a5a94", shade: "rgba(34,18,72,0.55)", rim: "rgba(210,190,255,0.7)", line: C.ink, width: 6, size: 90, detail: () => { oval(c, 0, -18, 30, 38); c.fillStyle = "#b79ac2"; c.fill(); for (let i = 0; i < 9; i++) { c.strokeStyle = "#7a5a94"; c.lineWidth = 3; c.beginPath(); c.arc(-18 + (i % 3) * 18, -34 + Math.floor(i / 3) * 14, 7, 0.2, Math.PI - 0.2); c.stroke(); } } }); for (const s of [-1, 1]) { c.fillStyle = "#7a5a94"; c.strokeStyle = C.ink; c.lineWidth = 5; c.beginPath(); c.moveTo(s * 18, -112); c.lineTo(s * 46, -136); c.lineTo(s * 45, -92); c.fill(); c.stroke(); eye(c, s * 20 + look[0] * 4, -78, 21, { look, lid: blink(t, 5, 2.6), wide: 1 + nod * 0.2, iris: "#e0922e", line: C.ink, skin: "#7a5a94" }); } c.beginPath(); c.moveTo(-7 + look[0] * 5, -64); c.lineTo(7 + look[0] * 5, -64); c.lineTo(look[0] * 6, -48); c.closePath(); c.fillStyle = "#f0a94a"; c.fill(); c.lineWidth = 4; c.stroke(); }); };
const lantern = (c, t) => { const swing = Math.sin(t * 1.1) * 0.045, f = 0.86 + 0.14 * noise(t * 7, 3); c.strokeStyle = C.ink; c.lineCap = "round"; c.lineWidth = 16; c.beginPath(); c.moveTo(60, 860); c.quadraticCurveTo(130, 800, 190, 838); c.stroke(); c.strokeStyle = "#59638f"; c.lineWidth = 8; c.stroke(); at(c, 190, 838, swing, 1, 1, () => { glow(c, 0, 108, 520, "#ff9d42", 0.42 * f); glow(c, 0, 108, 150, "#ffd98a", 0.8 * f); c.strokeStyle = C.ink; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 40); c.stroke(); box(c, -38, 58, 76, 98, 10); c.fillStyle = `rgba(255,214,128,${0.55 * f + 0.25})`; c.fill(); c.lineWidth = 7; c.stroke(); c.save(); c.translate(0, 134); c.scale(f, 0.8 + f * 0.35); c.beginPath(); c.moveTo(0, -54); c.bezierCurveTo(24, -24, 17, 0, 0, 0); c.bezierCurveTo(-17, 0, -24, -24, 0, -54); c.fillStyle = "#fff8d6"; c.fill(); c.restore(); for (const x of [-13, 13]) { c.lineWidth = 3; c.beginPath(); c.moveTo(x, 58); c.lineTo(x, 156); c.stroke(); } form(c, () => { c.beginPath(); c.moveTo(-50, 60); c.lineTo(-22, 34); c.lineTo(22, 34); c.lineTo(50, 60); c.closePath(); }, { fill: "#4b5484", rim: "rgba(255,200,130,0.6)", line: C.ink, width: 6 }); form(c, () => box(c, -46, 152, 92, 16, 6), { fill: "#4b5484", line: C.ink, width: 6 }); }); };
const ivy = (c, t, light) => { for (let i = 0; i < 210; i++) { const h = (n) => hash(i * 3.7 + n); let x, y; if (i < 130) { const a = Math.PI * (1.02 + 0.98 * h(1)), d = 318 + h(2) * 80; x = 695 + Math.cos(a) * d; y = 905 + Math.sin(a) * d + h(3) * (i % 3 ? 26 : 120); } else { x = 1035 + h(1) * 130; y = 700 + h(2) * 840; } const gust = Math.sin(t * 1.5 + x * 0.012) * 0.14 + noise(t * 0.9, i) * 0.1; leaf(c, x, y, 26 + h(4) * 24, 1.2 + h(5) * 1.4 + gust, mix(mix(C.leafDark, C.leaf, h(6)), "#d9b25a", light * 0.4 * h(7)), "rgba(180,235,190,0.28)"); } };
const plants = (c, t, light) => { for (let i = 0; i < 95; i++) { const x = -260 + i * 17 + hash(i) * 10; if (x > 395 && x < 985) continue; blade(c, x, GROUND + 16 + hash(i * 3) * 14, 36 + hash(i * 5) * 72, Math.sin(t * 1.6 + x * 0.02) * 10 + noise(t, i) * 6, 6, mix("#1f5552", mix("#4aa277", "#d6b65c", light * 0.5), hash(i * 7))); } for (const [x, s, hue] of [[70, 1, "#d6453f"], [118, 0.65, "#e0764a"], [1030, 0.85, "#b8478a"]]) at(c, x, GROUND + 24, Math.sin(t + x) * 0.02, s, s, () => { form(c, () => box(c, -13, -54, 26, 58, 11), { fill: "#f3e2cf", shade: "rgba(110,80,140,0.4)", line: C.ink, width: 5, size: 40 }); form(c, () => { c.beginPath(); c.moveTo(-50, -48); c.bezierCurveTo(-46, -112, 46, -112, 50, -48); c.quadraticCurveTo(0, -34, -50, -48); c.closePath(); }, { fill: hue, shade: "rgba(70,14,58,0.45)", rim: "rgba(255,210,180,0.55)", line: C.ink, width: 6, size: 90, detail: () => { for (const [a, b, r] of [[-24, -66, 8], [6, -80, 10], [28, -60, 7]]) { oval(c, a, b, r, r * 0.8); c.fillStyle = "#ffeedd"; c.fill(); } } }); }); };
const nearLeaves = (c, t) => {
  const sheet = bake("near", 760, 760, (s) => { for (let i = 0; i < 22; i++) { const k = hash(i * 3), lean = (i - 10.5) * 26 + (hash(i) - 0.5) * 60; blade(s, 380 + (i - 10.5) * 19, 750, 330 + hash(i * 7) * 330, lean, 17 + k * 9, mix("#0a1230", "#1a4054", k * 0.8)); } for (let i = 0; i < 5; i++) { const x = 250 + i * 64, y = 330 + hash(i * 5) * 150; oval(s, x, y, 15, 21, 0.3); s.fillStyle = mix("#d9698f", "#8a5bb8", hash(i)); s.fill(); } }, 5);
  for (const [x, y, size, turn] of [[-30, 2150, 1, 0.12], [1110, 2170, 1.1, -0.14]]) at(c, x, y, turn + Math.sin(t * 0.9 + x) * 0.03, size, size, () => c.drawImage(sheet, -380, -750));
};

const OWL = (t) => keys([[2.4, [0.4, 0.3]], [2.8, [-0.6, 0.8]], [4.6, [0.4, 0.9]], [9, [0.6, 0.8]], [11.6, [1, 0.6]]], t);

// ---- Performance: every pose is a function of time ----
const actKey = (t, p) => {
  const inLock = t >= T.hit, spots = [[-90, GROUND], [40, GROUND], [150, GROUND], [232, GROUND]];
  let body = { x: spots[0][0], y: GROUND, squash: 1, lean: 0, air: 0 };
  T.hop.forEach((start, i) => { if (t >= start) body = hop(t, start, 0.58, spots[i], spots[i + 1], 74 - i * 14); });
  const breathe = Math.sin(t * 3.2) * 0.012, crouch = seg(t, T.nod, T.nod + 0.35, ease.sine) * 0.07 + seg(t, 8.15, 8.5, ease.sine) * 0.2, wave = seg(t, T.wave - 0.15, T.wave + 0.1) - seg(t, 5.95, 6.2), point = seg(t, 7.05, 7.25, ease.back) - seg(t, 7.6, 7.8);
  body.squash += breathe - crouch; body.scale = 1;
  if (t > T.leap) { const k = seg(t, T.leap, T.hit, ease.linear), up = 1 - (1 - k) ** 1.7; body.x = lerp(232, LOCK[0], k); body.y = lerp(GROUND, LOCK[1] + HOLE + 104, up) - Math.sin(k * Math.PI) * 150; body.squash = 1 + 0.3 * Math.sin(k * Math.PI) ** 0.6; body.lean = lerp(0.42, 0, ease.sine(k)); body.scale = lerp(1, 0.66, ease.in(k)); body.air = 1; }
  const swingArms = t < T.look ? Math.sin(t * 9) * 8 : 0, right = [lerp(lerp(44, 66, wave), 58, point), lerp(-74 + swingArms, -178 + Math.sin(t * 17) * 15, wave) - point * 70], left = [lerp(-44, -20, point), -72 - swingArms + point * -42];
  const flying = seg(t, T.leap, T.leap + 0.12); const hands = [[lerp(left[0], -52, flying), lerp(left[1], -166, flying)], [lerp(right[0], 58, flying), lerp(right[1], -178, flying)]];
  const look = keys([[0, [0.9, 0]], [4.1, [0.9, 0]], [4.35, [0.9, -0.95]], [7.0, [0.75, -0.95]], [8.0, [0.5, -1]], [9.3, [0, -0.7]], [10.8, [0, -0.6]], [11.6, [1, 0]], [14.2, [1, -0.1]], [14.6, [0.1, -1]]], t);
  const cheer = seg(t, T.pop, T.pop + 0.25, ease.back) - 0.75 * seg(t, 13.2, 14), effort = inLock ? seg(t, T.strain, T.strain + 0.3) - seg(t, T.click, T.click + 0.08) : 0;
  const turn = keys([[T.strain, 0], [T.strain + 0.3, -0.24, ease.sine], [T.click - 0.28, -0.16], [T.click, Math.PI / 2, ease.in]], t) + ring(t, T.click, -0.22, 4.2, 7) - (Math.PI / 2) * seg(t, 11.35, 12, ease.back);
  return { ...p, ...body, inLock, hands, look, tilt: Math.sin(t * 2.1) * 0.03 + wave * Math.sin(t * 8.5) * 0.07 - seg(t, 4.1, 4.4) * 0.14 + ring(t, 4.4, 0.08), blink: Math.max(blink(t, 2), effort * 0.0), wide: 1 + 0.16 * (seg(t, T.wake, T.wake + 0.15) - seg(t, 7, 7.3)) + 0.2 * flying - effort * 0.5, smile: clamp(effort * 0.9 + 0.75 * (seg(t, T.pop, T.pop + 0.2) - seg(t, 11.5, 11.7)) + 0.6 * seg(t, 14.6, 14.9)), mouth: clamp(wave * 0.7 + flying * 0.8 * (1 - seg(t, 9.6, 9.8)) + cheer * 0.8), happy: lerp(0.6, 1, wave + cheer) - effort * 1.6, brow: -effort * 1.4 + 0.5 * flying, turn, effort, dangle: ring(t, T.hit, 1.3, 1.6, 1.9) + Math.sin(t * 2) * 0.12 + ring(t, T.click, 0.9, 2, 2.4), cheer: clamp(cheer), time: t };
};
const actLock = (t, p) => {
  const sleep = Math.sin(t * 1.9) * 0.02 * (1 - seg(t, T.wake, T.wake + 0.3)), hit = ring(t, T.hit, 0.13, 1.35, 1.25) + ring(t, T.click, -0.07, 2, 2) + ring(t, T.wake, 0.04, 2.6, 2.5) + ring(t, T.pop, 0.06, 1.6, 1.4);
  const left = keys([[T.wake, 1], [T.wake + 0.25, 0.45, ease.out], [6.55, 0.62], [6.75, 0, ease.out], [7.35, 0.22], [T.hit, 0.1], [T.hit + 0.08, 0], [10.6, 0], [11.4, 0]], t), other = keys([[T.wake + 0.35, 1], [6.75, 0, ease.out], [7.35, 0.42], [T.hit, 0.2], [T.hit + 0.08, 0]], t);
  const look = keys([[6.3, [0, 0]], [6.5, [0.8, 0.2]], [T.see, [-0.95, 0.9]], [9.2, [-0.75, 0.8]], [9.35, [0, 1]], [11.2, [0, 0.9]], [11.7, [1, 0.1]], [14.2, [1, 0.1]], [14.6, [0, 1]]], t), relief = seg(t, T.pop, T.pop + 0.3);
  return { ...p, swing: sleep * 0.5 + hit + Math.sin(t * 1.3) * 0.008, squash: 1 + sleep + ring(t, T.hit, -0.16, 3.4, 6) + ring(t, T.click, 0.12, 4, 6) + relief * 0.02, lid: [left, other], blink: t > 7.4 ? blink(t, 8, 2.8) : 0, look, wide: 1 + 0.2 * (seg(t, T.hit, T.hit + 0.08) - seg(t, 10.2, 10.6)) + 0.16 * (seg(t, T.click, T.click + 0.05) - relief), smile: 0.7 * relief * (1 - seg(t, 11.5, 11.75)) + 0.62 * seg(t, 14.6, 14.9), brow: [keys([[6, -0.4], [6.8, 0.5], [7.4, -0.5], [T.hit, -0.3], [T.hit + 0.1, 1.3], [10.7, 0.8], [11.2, 0.9], [12, 1]], t), keys([[6.7, 0], [7.2, 1], [T.hit, 0.9], [T.hit + 0.1, -0.7], [11, -0.6]], t)], lift: 40 * seg(t, T.pop, T.pop + 0.14, ease.back) + ring(t, T.pop + 0.14, 9, 5, 7), hole: 1 + ring(t, T.see, 0.14, 3, 3) + (t < T.wake ? 0.1 * Math.max(0, Math.sin(t * 1.9)) : 0), blush: relief };
};

export const draw = (c, t) => {
  const open = seg(t, T.open, T.done, ease.inOut), crack = seg(t, T.click, T.open + 0.3), light = clamp(crack * 0.25 + open);
  const shake = ring(t, T.hit, 9, 9, 7) + ring(t, T.click, 6, 11, 9);
  const cam = { x: keys([[0, 600], [2.6, 540], [4.0, 440], [6.2, 400], [8.4, 400], [9.3, 440], [10.6, 440], [11.6, 480], [14, 640], [17, 610]], t) + noise(t * 0.5, 2) * 7, y: keys([[0, 470], [2.8, 1010], [4.2, 1165], [6.2, 1170], [8.4, 1185], [9.3, 1150], [10.6, 1160], [11.6, 1090], [14, 1055], [17, 1085]], t) + noise(t * 0.45, 5) * 6 + shake, zoom: keys([[0, 1.02], [2.8, 1.05], [4.2, 1.42], [6.2, 1.5], [8.3, 1.46], [8.7, 1.36], [9.4, 1.95], [10.7, 2.12], [11.0, 2.0], [12.4, 1.32], [14.2, 1.26], [17, 1.4]], t), roll: noise(t * 0.4, 7) * 0.006 + 0.03 * (seg(t, T.strain, T.click) - seg(t, T.click, T.click + 0.3, ease.back)) };
  const layer = makeView(c, W, H, cam), side = mix("#ffb866", C.light, light), rim = alpha(side, 0.75), shine = { rim, light: [lerp(-0.7, 0.85, light), lerp(-0.7, -0.35, light)] };
  layer(0.04, () => sky(c, t)); layer(0.08, () => { for (let i = 0; i < 6; i++) cloud(c, ((i * 430 + t * (9 + i * 3)) % 2500) - 600, 330 + hash(i * 3) * 300, 130 + hash(i) * 110, alpha("#c98bb5", 0.3), i); });
  layer(0.2, () => hills(c, t, true)); layer(0.42, () => hills(c, t, false));
  const k = actKey(t, shine), l = actLock(t, shine);
  layer(1, () => {
    beyond(c, t, open); door(c, open); c.drawImage(wall(), -400, 0); c.drawImage(ground(), -400, GROUND - 4);
    c.save(); doorway(c); c.clip(); shadow(c, 695, GROUND + 4, 330, 60, 0.5 * (1 - open)); c.restore();
    lantern(c, t); owl(c, t, OWL(t)); ivy(c, t, light); plants(c, t, light);
    for (let i = 0; i < 26; i++) { const x = -160 + hash(i * 3) * 1400, y = GROUND + 50 + hash(i * 7) * 420; leaf(c, x, y, 17 + hash(i) * 14 + (y - GROUND) * 0.03, hash(i * 5) * TAU + Math.sin(t * 1.2 + i) * 0.08, mix("#a65a7e", "#d98a6a", hash(i * 9)), "rgba(40,16,50,0.35)"); }
    if (light > 0) { // light that spills out of the door
      c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = light * 0.5; const w = lerp(20, 540, open); c.fillStyle = linear(c, 0, GROUND, 0, GROUND + 560, "rgba(255,206,112,0.95)", "rgba(255,160,70,0)"); c.beginPath(); c.moveTo(DOOR.left, GROUND); c.lineTo(DOOR.left + w, GROUND); c.lineTo(DOOR.left + w * 1.4 + 60, GROUND + 600); c.lineTo(DOOR.left - 420 * open - 50, GROUND + 600); c.fill();
      for (let i = 0; i < 6; i++) { const a = 2.55 + i * 0.13 + Math.sin(t * 0.5 + i) * 0.03; c.save(); c.translate(690, 1110); c.rotate(a); c.globalAlpha = open * 0.16; c.fillStyle = linear(c, 0, 0, 1100, 0, "rgba(255,236,170,0.95)", "rgba(255,210,120,0)"); c.beginPath(); c.moveTo(150, -14); c.lineTo(1100, -95); c.lineTo(1100, 95); c.lineTo(150, 14); c.fill(); c.restore(); } c.restore(); glow(c, 690, 1180, 820, "#ff9d45", open * 0.2);
    }
    fireflies(c, t, 16, [-60, 1010, 1150, 560], "#ffe07a", 5);
    form(c, () => box(c, 404, 958, 54, 50, 12), { fill: "#59638f", line: C.ink, width: 6 }); lock(c, l);
    if (t < T.wake + 0.1) { const b = (t * 1.9 / TAU) % 1; for (let i = 0; i < 2; i++) { const q = (b + i * 0.5) % 1; c.save(); c.globalAlpha = Math.sin(q * Math.PI) * 0.75; c.fillStyle = "#dfe3ff"; c.font = `800 ${30 + q * 34}px Georgia, serif`; at(c, LOCK[0] + 118 + q * 58 + Math.sin(q * 7) * 10, LOCK[1] + 70 - q * 150, 0.2, 1, 1, () => c.fillText("z", 0, 0)); c.restore(); } }
    key(c, k); T.hop.forEach((s, i) => burst(c, t, s + 0.46, [40, 150, 232][i], GROUND + 24, { count: 9, speed: 150, life: 0.55, size: 11, gravity: -40, spread: 2.8, colour: "#b7a6d8", seed: i }));
    burst(c, t, T.leap, 232, GROUND + 24, { count: 14, speed: 230, life: 0.6, size: 14, gravity: -50, spread: 2.9, colour: "#b7a6d8" });
    burst(c, t, T.wake + 0.05, LOCK[0], LOCK[1] + 80, { count: 12, speed: 170, life: 0.9, size: 8, gravity: 420, colour: "#a89cc8", spread: 3 });
    burst(c, t, T.click, LOCK[0], LOCK[1] + HOLE, { count: 30, speed: 460, life: 0.75, size: 9, gravity: 260, colour: "#ffcf5e", glowing: true });
    if (t > T.click && t < T.click + 0.35) { const q = (t - T.click) / 0.35; c.save(); c.globalAlpha = 1 - q; c.strokeStyle = "#fff2b8"; c.lineWidth = 16 * (1 - q); oval(c, LOCK[0], LOCK[1] + HOLE, 60 + ease.out(q) * 230); c.stroke(); c.restore(); }
    for (let i = 0; i < 26; i++) { const born = T.open + 0.3 + hash(i) * 2.6, s = t - born; if (s < 0) continue; const x = 690 - s * (110 + hash(i * 3) * 150) + Math.sin(s * 3 + i) * 30, y = 1130 + (hash(i * 5) - 0.5) * 520 - s * 40 + Math.sin(s * 2 + i) * 40; leaf(c, x, y, 22 + hash(i * 7) * 16, s * 3 + i, mix("#ffd46a", "#ff9e6b", hash(i * 9)), "rgba(255,255,255,0.5)"); }
  });
  layer(1.5, () => { nearLeaves(c, t); fireflies(c, t, 6, [-200, 700, 1500, 1200], "#ffd36b", 11, 4); });
  finish(c, W, H, t, { bloom: 0.3 - light * 0.08, vignette: 0.62 - light * 0.2, tint: alpha(mix("#5a4ab8", "#ff9a4a", light), 0.14) });
  const fade = Math.max(1 - seg(t, 0, 0.7), seg(t, 16.5, 17)); if (fade > 0) { c.fillStyle = `rgba(8,5,24,${fade})`; c.fillRect(0, 0, W, H); }
};
