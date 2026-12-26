// Animation Studio: a small library for rich 2D films on a canvas.
// Every picture is a pure function of time, so any frame can be drawn alone and always looks the same.

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const mix = (a, b, k) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(lerp(v, y[i], clamp(k))).toString(16).padStart(2, "0")).join("")}`;
};
export const alpha = (hex, a) => hex + Math.round(clamp(a) * 255).toString(16).padStart(2, "0");
export const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, seed = 0) => {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 57), hash(i + 1 + seed * 57), u) * 2 - 1;
};

// ---- Timing ----
export const ease = {
  linear: (k) => k,
  in: (k) => k * k * k,
  out: (k) => 1 - (1 - k) ** 3,
  inOut: (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2),
  sine: (k) => 0.5 - Math.cos(k * Math.PI) / 2,
  back: (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2,
  anticipate: (k) => k * k * (2.7 * k - 1.7),
  hold: (k) => (k < 1 ? 0 : 1),
};
export const seg = (t, a, b, e = ease.inOut) => e(clamp((t - a) / (b - a)));
/** Keyframes: [[time, value, easing into this key], ...]. Values can be numbers or arrays. */
export const keys = (track, t) => {
  if (t <= track[0][0]) return track[0][1];
  for (let i = 1; i < track.length; i++) {
    const [b, vb, e = ease.inOut] = track[i], [a, va] = track[i - 1];
    if (t < b) { const k = e((t - a) / (b - a)); return Array.isArray(va) ? va.map((v, n) => lerp(v, vb[n], k)) : lerp(va, vb, k); }
  }
  return track[track.length - 1][1];
};
/** A wobble that starts at `at` with the given strength and dies away: follow-through and settling. */
export const ring = (t, at, strength = 1, speed = 3, fade = 4) => (t < at ? 0 : strength * Math.sin((t - at) * speed * TAU) * Math.exp(-(t - at) * fade));
/** Blink amount, 0 open to 1 closed, at natural uneven intervals. */
export const blink = (t, seed = 1, every = 3.2) => {
  const n = Math.floor(t / every), at = (n + 0.25 + hash(n + seed * 9) * 0.6) * every, d = Math.abs(t - at);
  return d < 0.09 ? 1 - d / 0.09 : 0;
};
/** A hop from a to b. Returns position, squash (1 = normal) and lean, with crouch, stretch and landing. */
export const hop = (t, start, length, a, b, height) => {
  const k = (t - start) / length;
  if (k <= 0) return { x: a[0], y: a[1], squash: 1, lean: 0, air: 0 };
  const dir = Math.sign(b[0] - a[0]) || 1, crouch = 0.24, land = 0.8;
  if (k < crouch) { const c = ease.sine(k / crouch); return { x: a[0] - dir * 8 * c, y: a[1], squash: 1 - 0.28 * c, lean: -0.12 * dir * c, air: 0 }; }
  if (k < land) {
    const f = (k - crouch) / (land - crouch), speed = Math.abs(1 - 2 * f);
    return { x: lerp(a[0], b[0], f), y: lerp(a[1], b[1], f) - height * 4 * f * (1 - f), squash: 1 + 0.24 * speed, lean: dir * lerp(0.26, -0.12, f), air: 1 };
  }
  const s = t - start - length * land;
  return { x: b[0], y: b[1], squash: 1 - 0.3 * Math.exp(-s * 9) * Math.cos(s * 24), lean: 0.1 * dir * Math.exp(-s * 8) * Math.cos(s * 20), air: 0 };
};

// ---- Drawing ----
export const at = (c, x, y, turn, sx, sy, draw) => { c.save(); c.translate(x, y); if (turn) c.rotate(turn); c.scale(sx, sy); draw(); c.restore(); };
export const canvas = (w, h) => (typeof document === "undefined" ? new OffscreenCanvas(Math.ceil(w), Math.ceil(h)) : Object.assign(document.createElement("canvas"), { width: Math.ceil(w), height: Math.ceil(h) }));
/** Draw something heavy once, then reuse it. Optional blur gives depth of field. */
const baked = new Map();
export const bake = (name, w, h, draw, blur = 0) => {
  if (!baked.has(name)) {
    let sheet = canvas(w, h); draw(sheet.getContext("2d"), w, h);
    if (blur) { const soft = canvas(w, h), s = soft.getContext("2d"); s.filter = `blur(${blur}px)`; s.drawImage(sheet, 0, 0); sheet = soft; }
    baked.set(name, sheet);
  }
  return baked.get(name);
};
export const linear = (c, x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
export const radial = (c, x, y, r, ...stops) => { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
export const oval = (c, x, y, rx, ry = rx, turn = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), turn, 0, TAU); };
export const box = (c, x, y, w, h, r = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
/** A smooth closed or open curve through points. */
export const curve = (c, points, closed = true) => {
  const n = points.length, p = (i) => points[closed ? (i + n) % n : clamp(i, 0, n - 1)];
  c.beginPath(); c.moveTo(...p(0));
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, d, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
  }
  if (closed) c.closePath();
};
/**
 * A solid form: base colour, a shadow side, a light edge, then an outline that is thicker below.
 * `light` is the direction the light comes from, such as [-0.6, -0.8].
 */
export const form = (c, path, { fill, shade, rim, line, width = 5, light = [-0.6, -0.8], size = 100, detail }) => {
  c.save(); path(); c.fillStyle = fill; c.fill(); c.clip();
  if (detail) detail();
  if (shade) { c.save(); c.translate(light[0] * size * 0.22, light[1] * size * 0.22); path(); c.rect(5000, -5000, -10000, 10000); c.fillStyle = shade; c.fill("evenodd"); c.restore(); }
  if (rim) { c.save(); c.translate(-light[0] * size * 0.055, -light[1] * size * 0.055); path(); c.rect(5000, -5000, -10000, 10000); c.globalCompositeOperation = "screen"; c.fillStyle = rim; c.fill("evenodd"); c.restore(); }
  c.restore();
  if (line) { c.save(); path(); c.strokeStyle = line; c.lineWidth = width; c.lineJoin = c.lineCap = "round"; c.stroke(); c.restore(); }
};
export const glow = (c, x, y, r, colour, strength = 1) => { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = clamp(strength); c.fillStyle = radial(c, x, y, r, colour, alpha(colour, 0.35), alpha(colour, 0)); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
export const shadow = (c, x, y, rx, ry, strength = 0.45) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); c.fillStyle = radial(c, 0, 0, rx, `rgba(8,6,20,${strength})`, `rgba(8,6,20,${strength * 0.6})`, "rgba(8,6,20,0)"); c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); };

// ---- Acting ----
/** Two-bone limb. Reaches from the joint to the target, and bends to the chosen side. */
export const limb = (c, from, to, { upper, lower, bend = 1, width = 16, tip = width * 0.8, fill, line, outline = 5 }) => {
  const dx = to[0] - from[0], dy = to[1] - from[1], d = clamp(Math.hypot(dx, dy), 1, upper + lower - 0.5), base = Math.atan2(dy, dx);
  const a = Math.acos(clamp((upper ** 2 + d ** 2 - lower ** 2) / (2 * upper * d), -1, 1)) * bend;
  const joint = [from[0] + Math.cos(base + a) * upper, from[1] + Math.sin(base + a) * upper];
  const end = [from[0] + Math.cos(base) * d, from[1] + Math.sin(base) * d];
  c.save(); c.lineCap = c.lineJoin = "round";
  for (const [colour, extra] of [[line, outline * 2], [fill, 0]]) {
    c.strokeStyle = colour; c.lineWidth = (width + tip) / 2 + extra; c.beginPath(); c.moveTo(...from); c.quadraticCurveTo(...joint, ...end); c.stroke();
  }
  c.restore();
  return { joint, end, angle: Math.atan2(end[1] - joint[1], end[0] - joint[0]) };
};
/** An eye that can look, blink, widen and squint. `lid` is 0 open to 1 closed; `smile` lifts the lower lid. */
export const eye = (c, x, y, r, { look = [0, 0], lid = 0, wide = 1, smile = 0, iris = "#5a3a1c", line = "#2a1410", skin = "#d9a441", tilt = 0 }) => at(c, x, y, tilt, 1, wide, () => {
  oval(c, 0, 0, r * 0.86, r); c.fillStyle = line; c.fill();
  c.save(); oval(c, 0, 0, r * 0.76, r * 0.9); c.clip();
  c.fillStyle = linear(c, 0, -r, 0, r, "#cfc6d8", "#fffdf6", "#fffdf6"); c.fillRect(-r, -r, r * 2, r * 2);
  const px = look[0] * r * 0.3, py = look[1] * r * 0.36, s = r * 0.56;
  oval(c, px, py, s); c.fillStyle = radial(c, px, py + s * 0.4, s * 1.2, mix(iris, "#ffd27a", 0.6), iris, line); c.fill();
  oval(c, px, py, s * 0.56); c.fillStyle = "#120a10"; c.fill();
  oval(c, px - s * 0.36, py - s * 0.42, s * 0.3); c.fillStyle = "#fff"; c.fill(); oval(c, px + s * 0.34, py + s * 0.36, s * 0.14); c.fill();
  c.fillStyle = skin; c.strokeStyle = line; c.lineWidth = r * 0.12;
  if (lid > 0.01) { c.beginPath(); c.ellipse(0, -r * 1.9 + lid * r * 1.95, r * 1.6, r * 1.05, 0, 0, TAU); c.fill(); c.stroke(); }
  if (smile > 0.01) { c.beginPath(); c.ellipse(0, r * 1.95 - smile * r * 1.05, r * 1.5, r * 1.05, 0, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
  if (lid > 0.9) { c.beginPath(); c.arc(0, -r * 0.35, r * 0.78, 0.18 * Math.PI, 0.82 * Math.PI); c.strokeStyle = line; c.lineWidth = r * 0.17; c.lineCap = "round"; c.stroke(); }
});
/** A mouth: `open` 0 to 1, `smile` -1 to 1, `width` in pixels. */
export const mouth = (c, x, y, width, { open = 0, smile = 0.5, round = 0, line = "#2a1410", teeth = true, edge = false }) => at(c, x, y, 0, 1, 1, () => { // round: -1 as in "oo", 1 as in "ee"
  const w = (width / 2) * (1 + round * (round < 0 ? 0.46 : 0.18)), bend = smile * w * 0.55, drop = open * w * 1.5; c.lineCap = c.lineJoin = "round"; c.strokeStyle = line; c.lineWidth = Math.max(3, width * 0.075);
  c.beginPath(); c.moveTo(-w, -bend * 0.5); c.quadraticCurveTo(0, bend, w, -bend * 0.5);
  if (open > 0.03) {
    c.bezierCurveTo(w * 0.9, bend + drop, -w * 0.9, bend + drop, -w, -bend * 0.5); c.closePath(); c.fillStyle = "#4a1220"; c.fill(); if (edge) c.stroke(); c.save(); c.clip();
    oval(c, 0, bend + drop * 0.85, w * 0.6, drop * 0.42); c.fillStyle = "#e0607a"; c.fill(); if (teeth) { c.fillStyle = "#fff6e6"; box(c, -w * 0.62, -bend, w * 1.24, bend * 1.45 + drop * 0.16, 6); c.fill(); } c.restore();
  }
  if (!edge || open <= 0.03) c.stroke(); // edge: the line goes around the open mouth, and not around the tongue
});

// ---- World ----
/** Camera with depth. depth 0 is infinitely far, 1 is the acting plane, above 1 is in front of it. */
export const makeView = (c, W, H, cam) => (depth, draw) => {
  const zoom = 1 + (cam.zoom - 1) * lerp(0.35, 1, Math.min(depth, 1.6));
  c.save(); c.translate(W / 2, H / 2); c.rotate(cam.roll || 0); c.scale(zoom, zoom); c.translate(-W / 2 - (cam.x - W / 2) * depth, -H / 2 - (cam.y - H / 2) * depth); draw(); c.restore();
};
export const leaf = (c, x, y, size, turn, colour, vein) => at(c, x, y, turn, size, size, () => {
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(0.5, -0.55, 0.85, -0.3, 1, 0); c.bezierCurveTo(0.85, 0.3, 0.5, 0.5, 0, 0); c.fillStyle = colour; c.fill();
  if (vein) { c.strokeStyle = vein; c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.08, 0); c.lineTo(0.86, 0); c.stroke(); }
});
export const blade = (c, x, y, height, sway, width, colour) => { c.beginPath(); c.moveTo(x - width, y); c.quadraticCurveTo(x - width * 0.4 + sway * 0.3, y - height * 0.6, x + sway, y - height); c.quadraticCurveTo(x + width * 0.8 + sway * 0.3, y - height * 0.5, x + width, y); c.fillStyle = colour; c.fill(); };
export const cloud = (c, x, y, size, colour, seed = 1) => { c.beginPath(); for (let i = 0; i < 9; i++) { const px = x + (i - 4) * size * 0.32, r = size * (0.24 + 0.2 * hash(seed * 3 + i)); c.moveTo(px + r, y); c.ellipse(px, y - Math.sin((i / 8) * Math.PI) * size * 0.35 * (0.6 + hash(seed + i)), r, r * 0.8, 0, 0, TAU); } c.fillStyle = colour; c.fill(); };
export const fireflies = (c, t, count, area, colour, size = 5, seed = 1) => { for (let i = 0; i < count; i++) { const h = (n) => hash(i * 7.3 + n + seed * 31), x = area[0] + h(1) * area[2] + noise(t * 0.35 + h(2) * 50, i) * 90, y = area[1] + h(3) * area[3] + noise(t * 0.3 + h(4) * 50, i + 9) * 80, on = clamp(0.5 + Math.sin(t * (1 + h(5)) + h(6) * TAU)); glow(c, x, y, size * (5 + 3 * h(7)), colour, on * 0.8); oval(c, x, y, size * 0.45 * on + 0.2); c.fillStyle = "#fffbd6"; c.fill(); } };
/** A burst from one moment: dust, sparks or petals. */
export const burst = (c, t, start, x, y, { count = 14, speed = 260, life = 0.8, size = 12, gravity = 300, colour = "#cbb994", spread = TAU, turn = -Math.PI / 2, glowing = false, seed = 1 }) => {
  const s = t - start; if (s < 0 || s > life) return;
  for (let i = 0; i < count; i++) {
    const h = (n) => hash(i * 5.1 + n + seed * 17), a = turn + (h(1) - 0.5) * spread, v = speed * (0.35 + h(2)), k = s / life, px = x + Math.cos(a) * v * s * (1 - k * 0.4), py = y + Math.sin(a) * v * s * (1 - k * 0.4) + gravity * s * s / 2, r = size * (0.4 + h(3)) * (glowing ? 1 - k : 0.6 + k);
    if (glowing) { glow(c, px, py, r * 4, colour, 1 - k); oval(c, px, py, r * 0.5); c.fillStyle = "#fffbe0"; c.fill(); } else { oval(c, px, py, r); c.fillStyle = alpha(colour, (1 - k) * 0.55); c.fill(); }
  }
};

// ---- Finish ----
let small, grain;
/** Bloom, colour, vignette and a little film grain. */
export const finish = (c, W, H, t, { bloom = 0.35, vignette = 0.5, grainAmount = 0.05, tint } = {}) => {
  if (small?.width !== Math.ceil(W / 8) || small.height !== Math.ceil(H / 8)) small = canvas(W / 8, H / 8); const s = small.getContext("2d", { willReadFrequently: true }); // always drawn by the processor, so the first glow at a size is the same as the next
  s.globalCompositeOperation = "copy"; s.filter = "brightness(0.82) contrast(2.1) blur(5px)"; s.drawImage(c.canvas, 0, 0, W / 8, H / 8); s.filter = "none";
  c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = bloom; c.drawImage(small, 0, 0, W, H); c.restore();
  if (tint) { c.save(); c.globalCompositeOperation = "soft-light"; c.fillStyle = tint; c.fillRect(0, 0, W, H); c.restore(); }
  c.save(); const v = c.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.42, W / 2, H * 0.5, Math.hypot(W, H) * 0.56); v.addColorStop(0, "rgba(6,4,18,0)"); v.addColorStop(1, `rgba(6,4,18,${vignette})`); c.fillStyle = v; c.fillRect(0, 0, W, H); c.restore();
  if (!grain) { grain = canvas(256, 256); const g = grain.getContext("2d"), d = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { d.data.fill(hash(i * 1.37) * 255, i * 4, i * 4 + 3); d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); }
  c.save(); c.globalAlpha = grainAmount; c.globalCompositeOperation = "overlay"; const f = Math.floor(t * 12); c.translate(-hash(f) * 256, -hash(f + 5) * 256); c.fillStyle = c.createPattern(grain, "repeat"); c.fillRect(0, 0, W + 256, H + 256); c.restore();
};
