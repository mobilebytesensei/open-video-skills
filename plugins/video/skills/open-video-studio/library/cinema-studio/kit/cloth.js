// Cloth that hangs, swings and folds: small weights joined by threads that keep their length, pushed out of the body that wears them.
import * as THREE from "three"; import { clamp, Field, mix, noise, smooth } from "./field.js"; import { BONE_NAMES } from "./people.js"; import { paint } from "./surface.js";
const V = (...a) => new THREE.Vector3(...a), TAU = Math.PI * 2;

export class Cloth {
  /**
   * place(i, j) gives the resting place of a point on a net of w by h, in the resting pose. pin(i, j): 0 is free, 1 sits on the body, and between
   * them the body only leads it. round: the net closes in a ring.
   */
  constructor(person, { w, h, place, pin, round = false, gap = 0.006, stiff = 0.9, fold = 0.25, heavy = 1, drag = 0.02, even = 0, wrap = false, material, u = 1, v = 1 }) {
    Object.assign(this, { person, w, h, round, gap, fold, heavy, drag, n: w * h }); const n = this.n, X = (this.X = new Float32Array(n * 3)), B = person.parts.body, field = (person.field ||= new Field(B.position, B.normal)); this.pin = new Float32Array(n); this.rest = new Float32Array(n * 3);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, p = place(i, j), a = [p.x, p.y, p.z]; X.set(a, k * 3); this.pin[k] = pin(i, j); }
    // Lumps of the body underneath are ironed out of the cloth before it falls
    for (let r = 0; r < even; r++) { const C = X.slice(), q = [0, 0, 0]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = (j * w + i) * 3, l = [i > 0 && k - 3, i < w - 1 && k + 3, j > 0 && k - w * 3, j < h - 1 && k + w * 3], pair = [l[0] !== false && l[1] !== false, l[2] !== false && l[3] !== false]; for (let c = 0; c < 3; c++) { let sum = 0, n = 0; if (pair[0]) { sum += C[l[0] + c] + C[l[1] + c]; n += 2; } if (pair[1]) { sum += C[l[2] + c] + C[l[3] + c]; n += 2; } q[c] = n ? C[k + c] * 0.4 + sum / n * 0.6 : C[k + c]; } field.out(q, gap, 0.1); X.set(q, k); } }
    this.rest.set(X); this.O = Float32Array.from(X); this.anchor = new Int32Array(n).fill(-1); for (let k = 0; k < n; k++) if (this.pin[k] > 0) this.anchor[k] = field.near(X[k * 3], X[k * 3 + 1], X[k * 3 + 2], 0.4);
    // Cloth that goes round the body knows which part of the skin it covers, and never passes to the other side of it
    if (wrap) { const mid = V(...person.bones[0].at), { position: P, normal: N, bone } = B, legs = []; this.cover = new Int32Array(n).fill(-1); this.follow = new Int32Array(n); for (let i = 0; i < P.length / 3; i++) if (/^(hips|spine1|thigh|shin)/.test(BONE_NAMES[bone[i * 4]])) legs.push(i); for (let k = 0; k < n; k++) { const x = X[k * 3], y = X[k * 3 + 1], z = X[k * 3 + 2], r = Math.hypot(x, z - mid.z) || 1; let best = -1, d = 1e9, any = -1, e = 1e9; for (const i of legs) { const q = (P[i * 3] - x) ** 2 + (P[i * 3 + 1] - y) ** 2 + (P[i * 3 + 2] - z) ** 2; if (q < e) { e = q; any = i; } if (q < d && (N[i * 3] * x + N[i * 3 + 2] * (z - mid.z)) / r > 0.6) { d = q; best = i; } } this.follow[k] = any; if (d < 0.035) this.cover[k] = best; } }
    // Threads: along, across, on the slant, and every second point against sharp folds
    const L = [], add = (a, b, s) => { const d = Math.hypot(X[a * 3] - X[b * 3], X[a * 3 + 1] - X[b * 3 + 1], X[a * 3 + 2] - X[b * 3 + 2]); L.push([a, b, d, s]); }, at = (i, j) => (round ? ((i % w) + w) % w : i) + j * w, ok = (i) => round || i < w;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (ok(i + 1)) add(at(i, j), at(i + 1, j), stiff); if (j + 1 < h) { add(at(i, j), at(i, j + 1), 1); if (ok(i + 1)) { add(at(i, j), at(i + 1, j + 1), stiff * 0.35); add(at(i + 1, j), at(i, j + 1), stiff * 0.35); } } if (ok(i + 2)) add(at(i, j), at(i + 2, j), fold); if (j + 2 < h) add(at(i, j), at(i, j + 2), fold); }
    this.a = Int32Array.from(L, (l) => l[0]); this.b = Int32Array.from(L, (l) => l[1]); this.d = Float32Array.from(L, (l) => l[2]); this.s = Float32Array.from(L, (l) => l[3]);
    const g = (this.geometry = new THREE.BufferGeometry()), cw = round ? w + 1 : w, uv = [], idx = []; this.cw = cw; for (let j = 0; j < h; j++) for (let i = 0; i < cw; i++) uv.push(i / (cw - 1) * u, 1 - j / (h - 1) * v); for (let j = 0; j < h - 1; j++) for (let i = 0; i < cw - 1; i++) { const a = j * cw + i, b = a + cw; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(cw * h * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(cw * h * 3), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); this.mesh = new THREE.Mesh(g, material); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.goal = new Float32Array(n * 3);
  }
  /** Where the body wants the points: carried by the skin next to them. */
  lead(figure, anchor = this.anchor) {
    const { bone, weight } = this.person.parts.body, { M } = figure, R = this.rest, G = this.goal; for (let k = 0; k < this.n; k++) { const s = anchor[k]; if (s < 0) continue; const x = R[k * 3], y = R[k * 3 + 1], z = R[k * 3 + 2]; let a = 0, b = 0, c = 0; for (let j = 0; j < 4; j++) { const w = weight[s * 4 + j]; if (!w) continue; const m = bone[s * 4 + j] * 12; a += w * (M[m] * x + M[m + 1] * y + M[m + 2] * z + M[m + 3]); b += w * (M[m + 4] * x + M[m + 5] * y + M[m + 6] * z + M[m + 7]); c += w * (M[m + 8] * x + M[m + 9] * y + M[m + 10] * z + M[m + 11]); } G[k * 3] = a; G[k * 3 + 1] = b; G[k * 3 + 2] = c; }
  }
  /** Put the whole cloth on the body as it is now: at the start of a shot. */
  dress(figure) { const pose = figure.bone("hips"), q = pose.world, p = V(), hip = pose.rest; for (let k = 0; k < this.n; k++) { p.set(this.rest[k * 3], this.rest[k * 3 + 1], this.rest[k * 3 + 2]).sub(hip).applyQuaternion(q).add(pose.pos); this.X.set([p.x, p.y, p.z], k * 3); } if (this.follow) { this.lead(figure, this.follow); this.X.set(this.goal); } this.lead(figure); for (let k = 0; k < this.n; k++) if (this.pin[k] > 0) for (let j = 0; j < 3; j++) this.X[k * 3 + j] = this.goal[k * 3 + j]; this.O.set(this.X); }
  /** One step of time. field: the skin as it is now. wind(x, y, z, out) in metres per second. */
  step(figure, field, dt, { wind, floor = 0, loops = 9, parts = 3 } = {}) {
    this.lead(figure); const { X, O, n, pin, goal, a, b, d, s, gap } = this, h = dt / parts, air = 1 - this.drag, w = [0, 0, 0], q = [0, 0, 0];
    for (let r = 0; r < parts; r++) {
      const near = r === 0 || r === parts - 1;
      for (let k = 0; k < n; k++) { const i = k * 3; if (pin[k] >= 1) { const t = (r + 1) / parts; for (let j = 0; j < 3; j++) { X[i + j] += (goal[i + j] - X[i + j]) * (1 / (parts - r)); O[i + j] = X[i + j]; } void t; continue; } if (wind) wind(X[i], X[i + 1], X[i + 2], w); for (let j = 0; j < 3; j++) { const x = X[i + j], v = clamp((x - O[i + j]) * air, -0.05, 0.05); O[i + j] = x; X[i + j] = x + v + (w[j] * 1.6 / this.heavy - (j === 1 ? 9.8 : 0)) * h * h; if (pin[k] > 0) X[i + j] += (goal[i + j] - X[i + j]) * pin[k] * 0.5; } }
      for (let l = 0; l < loops; l++) for (let c = 0; c < a.length; c++) { const p = a[c] * 3, o = b[c] * 3, dx = X[o] - X[p], dy = X[o + 1] - X[p + 1], dz = X[o + 2] - X[p + 2], e = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9, fa = pin[a[c]] >= 1 ? 0 : 1, fb = pin[b[c]] >= 1 ? 0 : 1; if (!(fa + fb)) continue; const f = (e - d[c]) / e * s[c] / (fa + fb); X[p] += dx * f * fa; X[p + 1] += dy * f * fa; X[p + 2] += dz * f * fa; X[o] -= dx * f * fb; X[o + 1] -= dy * f * fb; X[o + 2] -= dz * f * fb; }
      if (this.cover) { const { P, N } = field, C = this.cover; for (let k = 0; k < n; k++) { if (pin[k] >= 1 || C[k] < 0) continue; const i = k * 3, c = C[k] * 3, m = (X[i] - P[c]) * N[c] + (X[i + 1] - P[c + 1]) * N[c + 1] + (X[i + 2] - P[c + 2]) * N[c + 2] - gap; if (m < 0) for (let j = 0; j < 3; j++) { X[i + j] -= N[c + j] * m; O[i + j] -= N[c + j] * m * 0.6; } } }
      for (let k = 0; k < n; k++) { const i = k * 3; if (pin[k] >= 1) continue; if (near) { q[0] = X[i]; q[1] = X[i + 1]; q[2] = X[i + 2]; const hit = field.out(q, gap, 0.07); if (hit >= 0 && (q[0] !== X[i] || q[1] !== X[i + 1] || q[2] !== X[i + 2])) for (let j = 0; j < 3; j++) { O[i + j] += (q[j] - O[i + j]) * 0.35; X[i + j] = q[j]; } } if (X[i + 1] < floor + 0.006) { X[i + 1] = floor + 0.006; O[i] = mix(O[i], X[i], 0.6); O[i + 2] = mix(O[i + 2], X[i + 2], 0.6); } }
    }
  }
  show() {
    const { X, w, h, cw } = this, P = this.geometry.attributes.position.array, N = this.geometry.attributes.normal.array, at = (i, j) => ((this.round ? (i + w) % w : clamp(i, 0, w - 1)) + clamp(j, 0, h - 1) * w) * 3;
    for (let j = 0; j < h; j++) for (let i = 0; i < cw; i++) { const o = (j * cw + i) * 3, k = at(i % w, j), l = at(i - 1, j), r = at(i + 1, j), u = at(i, j - 1), d = at(i, j + 1), ax = X[r] - X[l], ay = X[r + 1] - X[l + 1], az = X[r + 2] - X[l + 2], bx = X[d] - X[u], by = X[d + 1] - X[u + 1], bz = X[d + 2] - X[u + 2]; let nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax; const e = Math.hypot(nx, ny, nz) || 1; P[o] = X[k]; P[o + 1] = X[k + 1]; P[o + 2] = X[k + 2]; N[o] = nx / e; N[o + 1] = ny / e; N[o + 2] = nz / e; }
    this.geometry.attributes.position.needsUpdate = this.geometry.attributes.normal.needsUpdate = true;
  }
}

/** Fabric with a woven border of gold. kind: silk, cotton, bark. motif: small gold signs all over it. */
export const fabric = ({ colour = "#e0962a", border = "#d9a441", edge = 0.09, second, kind = "silk", motif = 0, side = 0, folds = 0 } = {}) => {
  const W = 1024, H = 1024, seed = (x) => { const s = Math.sin(x * 91.7) * 47453.5; return s - Math.floor(s); };
  const map = paint(W, H, (c) => { c.fillStyle = colour; c.fillRect(0, 0, W, H); if (kind === "bark") for (let i = 0; i < 2600; i++) { c.strokeStyle = `rgba(${seed(i) > 0.5 ? "30,14,4" : "220,170,110"},${0.05 + 0.12 * seed(i + 0.3)})`; c.lineWidth = 1 + 3 * seed(i + 0.7); const x = seed(i + 0.1) * W, y = seed(i + 0.2) * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (seed(i + 0.4) - 0.5) * 10, y + 40 + 120 * seed(i + 0.5)); c.stroke(); } else for (let i = 0; i < H; i += 3) { c.fillStyle = `rgba(255,255,255,${0.03 * seed(i)})`; c.fillRect(0, i, W, 1); c.fillStyle = `rgba(0,0,0,${0.05 * seed(i + 0.5)})`; c.fillRect(i, 0, 1, H); }
    if (motif) for (let y = 60; y < H * (1 - edge) - 40; y += 88) for (let x = (Math.round(y / 88) % 2) * 44; x < W; x += 88) { c.save(); c.translate(x, y); c.fillStyle = border; for (let p = 0; p < 6; p++) { c.rotate(Math.PI / 3); c.beginPath(); c.ellipse(0, -9 * motif, 3.4 * motif, 7 * motif, 0, 0, 7); c.fill(); } c.restore(); }
    const hem = (at, size, turn) => { c.save(); if (turn) { c.translate(W / 2, H / 2); c.rotate(turn); c.translate(-W / 2, -H / 2); } c.fillStyle = second || border; c.fillRect(0, at, W, size); c.fillStyle = border; c.fillRect(0, at, W, size * 0.09); c.fillRect(0, at + size * 0.16, W, size * 0.05); c.fillRect(0, at + size * 0.9, W, size * 0.1); const s = size * 0.5; c.fillStyle = second ? border : "rgba(90,30,10,.75)"; for (let x = 0; x < W; x += W / 32) { c.save(); c.translate(x + W / 64, at + size * 0.55); c.beginPath(); c.moveTo(0, -s * 0.52); c.quadraticCurveTo(s * 0.4, 0, 0, s * 0.52); c.quadraticCurveTo(-s * 0.4, 0, 0, -s * 0.52); c.fill(); c.beginPath(); c.arc(W / 64, 0, s * 0.13, 0, 7); c.fill(); c.restore(); } c.restore(); };
    if (edge) { hem(H * (1 - edge), H * edge); } if (side) { hem(H * (1 - side), H * side, Math.PI / 2); hem(H * (1 - side), H * side, -Math.PI / 2); } });
  const shine = paint(256, 1024, (c, w, h) => { c.fillStyle = "rgb(0,205,0)"; c.fillRect(0, 0, w, h); if (edge) { c.fillStyle = "rgb(0,100,190)"; c.fillRect(0, h * (1 - edge), w, h * edge); } if (side) { c.fillStyle = "rgb(0,100,190)"; c.fillRect(0, 0, w * side, h); c.fillRect(w * (1 - side), 0, w * side, h); } }, { data: true });
  const bump = paint(1024, 64, (c, w, h) => { const g = c.createImageData(w, h); for (let x = 0; x < w; x++) { const t = x / w * TAU * (folds || 24), k = 1 - Math.abs(Math.cos(x / w * Math.PI)) ** 24, v = 128 + (66 * Math.sin(t + 1.3 * noise(x / w * folds * 0.6, 3)) + 30 * Math.sin(t * 2 + 2 * noise(x / w * folds * 0.6, 5)) + 5 * noise(x / 9, 8)) * k; for (let y = 0; y < h; y++) g.data.set([v, v, v, 255], (y * w + x) * 4); } c.putImageData(g, 0, 0); }, { data: true });
  for (const t of [map, shine, bump]) t.wrapS = THREE.RepeatWrapping; const rough = { silk: 0.75, cotton: 1, bark: 1.15 }[kind] ?? 0.9;
  return new THREE.MeshPhysicalMaterial({ map, roughnessMap: shine, metalnessMap: shine, metalness: 1, roughness: rough, bumpMap: folds ? bump : null, bumpScale: folds ? 4 : 0, side: THREE.DoubleSide, sheen: kind === "silk" ? 0.6 : 0.12, sheenRoughness: 0.45, sheenColor: new THREE.Color(colour).lerp(new THREE.Color("#ffffff"), 0.35) });
};

const at = (person, n) => V(...person.bones[BONE_NAMES.indexOf(n)].at);
/** The outline of the body at a height: how far the skin reaches in each direction from the middle. */
const outline = (person, y, n, half = 0.02) => { const P = person.parts.body.position, b = person.parts.body.bone, R = new Float64Array(n), z0 = at(person, "hips").z, arm = new Set(BONE_NAMES.map((q, i) => (/^(arm|fore|hand|f\d)/.test(q) ? i : -1))); for (let i = 0; i < P.length / 3; i++) { if (Math.abs(P[i * 3 + 1] - y) > half || arm.has(b[i * 4])) continue; const x = P[i * 3], z = P[i * 3 + 2] - z0, a = Math.atan2(x, z), r = Math.hypot(x, z); for (let d = -2; d <= 2; d++) { const k = ((Math.round(a / TAU * n) + d) % n + n) % n; R[k] = Math.max(R[k], r * Math.cos(d / n * TAU)); } } for (let s = 0; s < 3; s++) { const c = R.slice(); for (let k = 0; k < n; k++) R[k] = (c[(k + n - 1) % n] + 2 * c[k] + c[(k + 1) % n]) / 4; } return { R, z0 }; };

/** Cloth round the hips down to `to` (a share of the leg, 1 is the floor): a dhoti, a skirt, a robe. pleats: deep folds in front. */
export const skirt = (person, material, { from = 0.06, to = 0.9, wide = 0.1, pleats = 0.02, front = 0.03, w = 96, h = 26, heavy = 1.2, gap = 0.007 } = {}) => {
  const hip = at(person, "hips").y, foot = 0.02, top = hip + from, low = mix(hip, foot, to), rows = []; let last = null; const N = w;
  for (let j = 0; j < h; j++) { const u = j / (h - 1), y = mix(top, low, u), o = outline(person, y, N, 0.025), R = o.R.map((r, i) => Math.max(r, last ? last[i] * 0.985 : 0)); last = R; rows.push({ y, R, z0: o.z0, u }); }
  return new Cloth(person, { w, h, round: true, wrap: true, material, gap, heavy, stiff: 0.85, fold: 0.18, u: 3, pin: (i, j) => (j === 0 ? 1 : j === 1 ? 0.8 : j === 2 ? 0.25 : 0), place: (i, j) => { const { y, R, z0, u } = rows[j], a = i / N * TAU, f = Math.max(0, Math.cos(a)) ** 3, r = R[i] + gap + 0.004 + wide * u ** 1.2 * (0.8 + 0.2 * f) + smooth(0, 0.35, u) * (pleats * (0.4 + 0.6 * u) * Math.sin(a * 16 + 0.6) * (1 - 0.35 * f) + front * f * u * (0.5 + 0.5 * Math.cos(a * 32))); return V(Math.sin(a) * r, y, z0 + Math.cos(a) * r); } });
};

/** A strip of cloth along a path over the body: a shawl, a sash, the end of a sari. path(t) gives { p, wide, across } at t from 0 to 1. */
export const strip = (person, material, { path, w = 9, h = 70, pin, gap = 0.009, heavy = 1, folds = 0.006, waves = 3, fold = 0.06 }) => {
  const B = person.parts.body, field = (person.field ||= new Field(B.position, B.normal));
  return new Cloth(person, { w, h, material, gap, heavy, even: 10, stiff: 0.55, fold, pin: (i, j) => pin(j / (h - 1), i / (w - 1)), place: (i, j) => {
    // Where the body holds the cloth, its width follows the skin, so that it lies on a shoulder and does not stand up
    const t = j / (h - 1), s = i / (w - 1) - 0.5, { p, wide, across, along } = path(t), hold = pin(t, i / (w - 1)), c = p.toArray(), m = field.near(...c, 0.3), side = across.clone(); if (hold > 0 && along && m >= 0) { const n = V(field.N[m * 3], field.N[m * 3 + 1], field.N[m * 3 + 2]), x = along.clone().cross(n); if (x.lengthSq() > 0.05) { x.normalize(); if (x.dot(across) < 0) x.negate(); side.copy(x); } }
    const q = p.clone().addScaledVector(side, s * wide), a = q.toArray(); if (hold > 0) { const f = field.near(...a, 0.3); if (f >= 0) { const { P, N } = field, d = (a[0] - P[f * 3]) * N[f * 3] + (a[1] - P[f * 3 + 1]) * N[f * 3 + 1] + (a[2] - P[f * 3 + 2]) * N[f * 3 + 2] - gap; if (d > 0) for (let e = 0; e < 3; e++) a[e] -= N[f * 3 + e] * d * Math.min(1, hold * 1.1); } }
    const k = field.out(a, gap, 0.16); q.set(...a); if (k >= 0) q.addScaledVector(V(field.N[k * 3], field.N[k * 3 + 1], field.N[k * 3 + 2]), folds * (1 + Math.sin(s * TAU * waves + 1.4 * noise(t * 5, 2)))); return q; } });
};

/** Across a path, seen from outside: it turns over the shoulder without a jump. */
const flat = (d, p) => { const out = V(0, clamp(1 - Math.abs(p.z) * 9), p.z * 9 + 0.001).normalize(), c = d.clone().cross(out); return c.lengthSq() < 1e-4 ? V(1, 0, 0) : c.normalize(); };

/** Points given by hand become a smooth path. rows: [t, x, y, z, width] */
export const pathOf = (rows, across) => { const c = new THREE.CatmullRomCurve3(rows.map((r) => V(r[1], r[2], r[3])), false, "centripetal"), n = rows.length - 1; return (t) => { let i = 0; while (i < n - 1 && t > rows[i + 1][0]) i++; const f = clamp((t - rows[i][0]) / (rows[i + 1][0] - rows[i][0])); const p = c.getPoint((i + f) / n), d = c.getTangent((i + f) / n); return { p, wide: mix(rows[i][4], rows[i + 1][4], f), along: across ? null : d, across: across ? across(p, d, t) : flat(d, p) }; }; };
