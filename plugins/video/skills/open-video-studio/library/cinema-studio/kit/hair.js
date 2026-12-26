// Hair, beards and fur: thousands of thin ribbons that grow from the skin of this very head, and are combed into a style.
import * as THREE from "three"; import { clamp, dice, Field, mix, noise, smooth } from "./field.js"; import { BONE_NAMES } from "./people.js"; import { paint } from "./surface.js";
const V = (...a) => new THREE.Vector3(...a), HEAD = BONE_NAMES.indexOf("head"), CHEST = BONE_NAMES.indexOf("chest"), NECK = BONE_NAMES.indexOf("neck1");

/** The landmarks of a head: eyes, crown, middle. */
export const headOf = (person) => { const at = (n) => V(...person.bones[BONE_NAMES.indexOf(n)].at), l = at("eyeL"), r = at("eyeR"), eye = l.clone().add(r).multiplyScalar(0.5), crown = person.height, H = crown - eye.y; return { eye, crown, H, gap: l.distanceTo(r), middle: V(0, eye.y + H * 0.22, eye.z - H * 0.82), chin: eye.y - H * 0.98, neck: at("neck1"), chest: at("chest") }; };
/** The height of the hairline at an angle: 0 is the front and 1 the back. */
const LINE = [[0, 0.55], [0.1, 0.545], [0.19, 0.49], [0.27, 0.36], [0.34, 0.12], [0.42, -0.1], [0.46, -0.02], [0.5, 0.06], [0.56, 0.08], [0.62, -0.2], [0.75, -0.75], [1, -0.9]];
/** Hair drawn to the sides from a parting shows a round forehead: high in the middle, low at the temples. */
const ARCH = [[0, 0.075], [0.04, 0.065], [0.08, 0.025], [0.12, -0.035], [0.16, -0.095], [0.2, -0.145], [0.24, -0.165], [0.3, -0.12], [0.36, -0.02], [0.4, 0], [1, 0]];
const between = (T, a) => { for (let i = 1; i < T.length; i++) if (a <= T[i][0]) return mix(T[i - 1][1], T[i][1], (a - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T.at(-1)[1]; };
const line = (a, high = 0) => { for (let i = 1; i < LINE.length; i++) if (a <= LINE[i][0]) { const [x, y] = LINE[i - 1], [u, v] = LINE[i]; return mix(y, v, (a - x) / (u - x)) + high * (1 - a); } return -0.86; };

/** Points on the skin where hair grows. where(x, y, z, normal) gives how thick it grows, from 0 to 1. */
export const roots = (part, count, where, seed = 1) => {
  const { position: P, normal: N, index } = part, rnd = dice(seed), tris = [], sums = []; let sum = 0;
  for (let i = 0; i < index.length; i += 3) { const [a, b, c] = [index[i], index[i + 1], index[i + 2]].map((v) => V(P[v * 3], P[v * 3 + 1], P[v * 3 + 2])), m = a.clone().add(b).add(c).divideScalar(3), n = V(N[index[i] * 3], N[index[i] * 3 + 1], N[index[i] * 3 + 2]), w = Math.max(where(m.x, m.y, m.z, n), ...[a, b, c].map((q) => where(q.x, q.y, q.z, n))); if (w <= 0) continue; sum += w * b.clone().sub(a).cross(c.clone().sub(a)).length(); tris.push([a, b, c, n, i, w]); sums.push(sum); }
  // A point counts only if hair grows at that very point, so the edge is smooth and does not follow the triangles of the skin
  const one = () => { const x = rnd() * sum; let lo = 0, hi = sums.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sums[m] < x) lo = m + 1; else hi = m; } const [a, b, c, n, i, w] = tris[lo]; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const p = a.clone().addScaledVector(b.clone().sub(a), u).addScaledVector(c.clone().sub(a), v); return { p, n: n.clone(), r: rnd(), s: rnd(), tri: i, ok: rnd() * w < where(p.x, p.y, p.z, n) }; };
  return Array.from({ length: tris.length ? count : 0 }, () => { let q = one(); for (let k = 0; k < 12 && !q.ok; k++) q = one(); return q; }).filter((q) => q.ok);
};

let streaks; const strandMap = () => (streaks ||= paint(256, 512, (c, w, h) => { const r = dice(7); c.clearRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = 8 + r() * (w - 16), l = h * (0.55 + r() * 0.45), g = 130 + r() * 125, y0 = r() < 0.6 ? r() * 70 : 0; c.strokeStyle = `rgb(${g},${g},${g})`; c.lineWidth = 1 + r() * 2.6; c.beginPath(); c.moveTo(x, y0); c.bezierCurveTo(x + r() * 16 - 8, h * 0.3, x + r() * 20 - 10, h * 0.6, x + r() * 30 - 15, l); c.stroke(); } }));

/** Hair shines in a band across its length, not in a spot. */
export const strandMaterial = (colour, { cut = 0.35, shine = 1, tone = "#b08a68" } = {}) => {
  const m = new THREE.MeshStandardMaterial({ map: strandMap(), color: colour, roughness: 0.75, alphaTest: cut, side: THREE.DoubleSide }); m.userData = { shine: { value: shine }, tone: { value: new THREE.Color(tone) } };
  m.onBeforeCompile = (s) => {
    s.uniforms.uShine = m.userData.shine; s.uniforms.uTone = m.userData.tone;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 along; attribute float deep; varying vec3 vAlong; varying float vDeep;").replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nvAlong = normalize(normalMatrix * along); vDeep = deep;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vAlong; varying float vDeep; uniform float uShine; uniform vec3 uTone;").replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb *= vDeep;")
      // Both sides of a ribbon take the light from outside, or the hair looks like paper
      .replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;")
      .replace("#include <lights_physical_pars_fragment>", THREE.ShaderChunk.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;", `
        float raw = dot(geometryNormal, directLight.direction); float dotNLw = clamp((raw + 0.35) / 1.35, 0.0, 1.0); vec3 irradiance = dotNLw * dotNLw * directLight.color;
        vec3 tHalf = normalize(directLight.direction + geometryViewDir); vec3 T = normalize(vAlong + geometryNormal * 0.08); float tH = dot(T, tHalf); float sinT = sqrt(max(0.0, 1.0 - tH * tH)); float vis = smoothstep(-0.35, 0.35, raw);
        reflectedLight.directSpecular += directLight.color * vis * uShine * vDeep * min(1.0, 4.0 / (1.0 + dot(directLight.color, vec3(0.33)))) * (pow(sinT, 110.0) * 0.016 * vec3(1.0) + pow(sinT, 26.0) * 0.024 * uTone);`).replace("reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;", ""));
  };
  return m;
};

/** Many ribbons as one mesh. Each strand: { points, normals, wide, dark, hold } with hold(u) = how much it follows the head, the rest follows the chest. */
export class Strands {
  constructor(list, material) {
    this.list = list; let n = 0, t = 0; for (const s of list) { n += s.points.length * 2; t += (s.points.length - 1) * 6; }
    const g = (this.geometry = new THREE.BufferGeometry()), uv = new Float32Array(n * 2), deep = new Float32Array(n), index = new Uint32Array(t); this.P = new Float32Array(n * 3); this.N = new Float32Array(n * 3); this.T = new Float32Array(n * 3); let v = 0, q = 0;
    for (const s of list) { const c = s.points.length, u0 = s.u ?? 0, u1 = u0 + (s.span ?? 0.5); for (let i = 0; i < c; i++, v += 2) { uv[v * 2] = u0; uv[v * 2 + 2] = u1; uv[v * 2 + 1] = uv[v * 2 + 3] = 1 - i / (c - 1); deep[v] = deep[v + 1] = s.dark * (s.fade ? mix(s.fade, 1, clamp(i / (c - 1) * 4)) : 1); if (i < c - 1) { index.set([v, v + 1, v + 2, v + 1, v + 3, v + 2], q); q += 6; } } }
    for (const [k, a, size] of [["position", this.P, 3], ["normal", this.N, 3], ["along", this.T, 3], ["uv", uv, 2], ["deep", deep, 1]]) g.setAttribute(k, new THREE.BufferAttribute(a, size)); g.setIndex(new THREE.BufferAttribute(index, 1));
    this.mesh = new THREE.Mesh(g, material); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.flat = list.map((s) => ({ p: Float32Array.from(s.points.flatMap((v) => v.toArray())), n: Float32Array.from(s.normals.flatMap((v) => v.toArray())), held: s.hold ? Float32Array.from(s.points, (_, i) => s.hold(i / (s.points.length - 1))) : null }));
  }
  /** M: the bone matrices of the figure. sway(u, strand, out): a small move at u along the strand, in the room. */
  bend(M, sway) {
    const { P, N, T, list, flat } = this, o = [0, 0, 0], X = (this.path ||= new Float32Array(3 * Math.max(...list.map((q) => q.points.length)))); let v = 0;
    for (let k = 0; k < list.length; k++) {
      const s = list[k], { p, n, held } = flat[k], c = p.length / 3, a = s.bone ?? HEAD, A = a * 12, C = (s.other ?? CHEST) * 12;
      for (let i = 0; i < c; i++) {
        const w = held ? held[i] : 1, x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; for (let j = 0; j < 3; j++) { const m = j * 4; let q = w * (M[A + m] * x + M[A + m + 1] * y + M[A + m + 2] * z + M[A + m + 3]); if (w < 1) q += (1 - w) * (M[C + m] * x + M[C + m + 1] * y + M[C + m + 2] * z + M[C + m + 3]); o[j] = q; }
        if (sway) sway(i / (c - 1), s, o); X[i * 3] = o[0]; X[i * 3 + 1] = o[1]; X[i * 3 + 2] = o[2];
      }
      for (let i = 0; i < c; i++, v += 2) {
        const e = Math.min(i + 1, c - 1) * 3, f = Math.max(i - 1, 0) * 3; let tx = X[e] - X[f], ty = X[e + 1] - X[f + 1], tz = X[e + 2] - X[f + 2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
        const m = a * 12, nx = M[m] * n[i * 3] + M[m + 1] * n[i * 3 + 1] + M[m + 2] * n[i * 3 + 2], ny = M[m + 4] * n[i * 3] + M[m + 5] * n[i * 3 + 1] + M[m + 6] * n[i * 3 + 2], nz = M[m + 8] * n[i * 3] + M[m + 9] * n[i * 3 + 1] + M[m + 10] * n[i * 3 + 2];
        let sx = ty * nz - tz * ny, sy = tz * nx - tx * nz, sz = tx * ny - ty * nx; const d = Math.hypot(sx, sy, sz) || 1, h = s.wide * (i === c - 1 ? 0.35 : i ? 1 : 0.2) / 2 / d; sx *= h; sy *= h; sz *= h;
        for (let k2 = -1; k2 < 2; k2 += 2) { const r = k2 < 0 ? v : v + 1; P[r * 3] = X[i * 3] + sx * k2; P[r * 3 + 1] = X[i * 3 + 1] + sy * k2; P[r * 3 + 2] = X[i * 3 + 2] + sz * k2; const q = 0.5 * k2 / (h * d || 1); const ax = nx + sx * q * 0.7, ay = ny + sy * q * 0.7, az = nz + sz * q * 0.7, al = Math.hypot(ax, ay, az) || 1; N[r * 3] = ax / al; N[r * 3 + 1] = ay / al; N[r * 3 + 2] = az / al; T[r * 3] = tx; T[r * 3 + 1] = ty; T[r * 3 + 2] = tz; }
      }
    }
    for (const k of ["position", "normal", "along"]) this.geometry.attributes[k].needsUpdate = true;
  }
}

/** Grow one ribbon: it starts at the root and follows pull(p, i, u) with steps of equal length, always outside the body. */
const grow = (field, root, { long, steps, lift, pull, gap = 0.004, stiff = 0.55, hug, above }) => {
  const p = root.p.clone(), d = root.n.clone().multiplyScalar(lift).add(pull(root.p, 0, 0)).normalize(), step = long / steps, points = [p.clone()], normals = [root.n.clone()], q = [0, 0, 0]; let n = root.n.clone();
  for (let i = 1; i <= steps; i++) { const u = i / steps; d.lerp(pull(p, i, u), 1 - stiff).normalize(); p.addScaledVector(d, step); q[0] = p.x; q[1] = p.y; q[2] = p.z; let hit = field.out(q, gap); if (hug && p.y > above) { const k = field.near(q[0], q[1], q[2], 0.25); if (k >= 0) { const { P, N } = field, far = (q[0] - P[k * 3]) * N[k * 3] + (q[1] - P[k * 3 + 1]) * N[k * 3 + 1] + (q[2] - P[k * 3 + 2]) * N[k * 3 + 2] - gap - hug; if (far > 0) for (let j = 0; j < 3; j++) q[j] -= N[k * 3 + j] * far * 0.8; hit = k; } } if (hit >= 0) n.lerp(V(field.N[hit * 3], field.N[hit * 3 + 1], field.N[hit * 3 + 2]), 0.4).normalize(); p.set(...q); points.push(p.clone()); normals.push(n.clone()); }
  return { points, normals };
};

/**
 * A head of hair. style:
 *   flow     long and open, combed back from the forehead (long: metres, wave: 0 to 1)
 *   part     long, parted in the middle and drawn behind the ears
 *   jata     the matted hair of the forest: wound up into a knot on the crown, a few locks free
 *   bun      drawn back smoothly into a low knot at the neck
 *   braid    drawn back, in one long plait
 *   short    short and thick
 */
export const growHair = (person, { style = "flow", colour = "#120c0a", long = 0.38, wave = 0.5, count = 2600, high = 0, wide = 0.0075, seed = 3, shine = 1, knot = 1, free = 0.1, tone, arch } = {}) => {
  const body = person.parts.body, h = headOf(person), { eye, H, middle } = h, field = new Field(body.position, body.normal), rnd = dice(seed), out = [], round = arch ?? (["braid", "bun", "part"].includes(style) ? 1 : 0.25);
  const where = (x, y, z) => { if (y < h.chin - H * 0.1 || y > h.crown + 0.01) return 0; const a = Math.abs(Math.atan2(x, z - middle.z)) / Math.PI, up = (y - eye.y) / H; return up > line(a, high) + round * between(ARCH, a) + 0.02 * noise(x * 700 + z * 610, 4) && !(a > 0.43 && a < 0.53 && up < 0.08 && Math.abs(x) > H * 0.66) ? 1 : 0; };
  const list = roots(body, count * (style === "flow" || style === "short" || style === "part" ? 1 : 1.5), where, seed), up = style === "jata" ? V(0, h.crown + H * 0.02, middle.z - H * 0.16) : V(0, eye.y - H * 0.1, middle.z - H * 1.02);
  const over = V(); const near = (p) => { const a = Math.abs(Math.atan2(p.x, p.z - middle.z)) / Math.PI; return a < 0.42 && (p.y - eye.y) / H - line(a, high) - round * between(ARCH, a) < 0.13; }; // close to the hairline the hair is fine
  const depth = (p) => { const a = Math.abs(Math.atan2(p.x, p.z - middle.z)) / Math.PI; return a < 0.42 ? (p.y - eye.y) / H - line(a, high) - round * between(ARCH, a) : 1; }, tied = ["jata", "bun", "braid"].includes(style);
  // Tied hair: many fine hairs at the edge, thick ribbons only behind them, so the forehead has no cut line
  if (tied) { const edge = roots(body, Math.round(count * 1.5), (x, y, z) => { const d = depth({ x, y, z }); return d < 0.2 && where(x, y, z) ? (0.12 + 0.88 * smooth(0, 0.07, d)) * (1 - 0.7 * clamp(d / 0.2)) : 0; }, seed + 1); for (const e of edge) e.fine = 1; list.splice(0, list.length, ...list.filter((q) => depth(q.p) > 0.045 + 0.05 * q.s), ...edge); }
  const add = (r, s, more) => out.push({ ...s, root: r, wide: wide * (0.7 + r.r * 0.6), dark: 0.55 + 0.45 * r.s, u: r.r * 0.5, span: 0.5, seed: r.s * 100, ...more });
  for (const r of list) {
    const side = Math.sign(r.p.x || 1), a = Math.abs(Math.atan2(r.p.x, r.p.z - middle.z)) / Math.PI, front = smooth(0.55, 0.1, a), bend = noise(r.p.x * 30 + r.p.y * 40, 1) * 0.5 + (r.s - 0.5) * 0.4, phase = r.r * 1.5 + Math.round(r.p.x * 45) * 2.1;
    if (style === "short") { add(r, grow(field, r, { long: long * (0.8 + r.r * 0.4), steps: 5, hug: 0.012, above: 0, lift: 0.7, stiff: 0.5, gap: 0.003 + 0.012 * r.s, pull: () => V(r.p.x * 3 + bend * 0.5, 0.05 - (1 - front) * 0.8, front * 0.25 - 0.55) })); continue; }
    if ((style === "jata" || style === "bun" || style === "braid") && r.r > (r.fine ? -1 : style === "braid" ? 0.012 : style === "jata" && r.p.z < middle.z - H * 0.2 ? free * 2.2 : 0)) { // along the skull to the knot
      const far = r.p.distanceTo(up), steps = 9; add(r, grow(field, r, { long: far * 1.12, steps, lift: 0.1, stiff: 0.15, ...(style === "braid" && { hug: 0.003, above: up.y + 0.01 }), gap: 0.002 + 0.006 * r.s, pull: (p) => { const d = up.clone().sub(p).normalize(); if (style === "braid") d.lerp(over.set(side * H * 0.62, eye.y + H * 0.5, middle.z - H * 0.35).sub(p).normalize(), 0.9 * smooth(middle.z - H * 0.4, middle.z + H * 0.35, p.z)); d.x += noise(p.x * 60 + r.s * 9, 2) * 0.12; return d; } }), { fade: 0.75, wide: wide * (0.7 + r.r * 0.6) * (r.fine ? 0.17 + 0.12 * r.s : near(r.p) ? 0.38 : 1) }); continue; }
    if (style === "braid") { add(r, grow(field, r, { long: H * (1.2 + r.s), steps: 9, lift: 0.1, stiff: 0.5, hug: 0.004, above: eye.y - H * 0.5, gap: 0.004, pull: (p) => (p.y > eye.y ? V(side * 0.8, -0.7, -0.35) : V(side * 0.1, -1, -0.1)) }), { wide: wide * 0.22, loose: 0.5, hold: (u) => 1 - 0.4 * u }); continue; } // a few fine hairs that came loose
    const L = long * (0.75 + 0.35 * r.r), steps = Math.max(9, Math.round(L / 0.028)), parted = style === "part", amp = 0.55 * wave;
    add(r, grow(field, r, { long: L + (r.p.y - h.chin) * 0.6, steps, lift: parted ? 0.25 : 0.5, stiff: 0.45, hug: parted ? 0.006 : 0.014, above: eye.y - H * 0.35, gap: 0.004 + (parted ? 0.012 : 0.02) * r.s, pull: (p, i, u) => {
      const over = p.y > eye.y + H * 0.3 && p.z > middle.z - H * 0.75, w = Math.sin(u * L * 42 + phase) * amp * smooth(0.12, 0.5, u), away = parted ? V(side * 0.75, -0.55, -0.62) : V(side * (0.42 + bend * 0.2), 0.1 * front - 0.3, -1.05);
      if (over) return away; const back = clamp((middle.z - p.z) / H + 0.75); return V(side * (0.05 + 0.16 * (1 - back)) + w * 0.6 * Math.cos(phase), -1, -0.38 * (1 - back) - 0.02 + w * 0.6 * Math.sin(phase)); } }),
    { hold: (u) => 1 - 0.75 * smooth(0.45, 1, u), loose: 1, fade: 0.8 });
  }
  if (style === "jata" || style === "bun") { // the knot itself: twisted ropes of hair
    const R = H * (style === "jata" ? 0.3 : 0.34) * knot, base = up.clone().add(style === "jata" ? V(0, R * 0.62, 0) : V(0, 0, -R * 0.45)); for (let i = 0; i < 420; i++) { const k = rnd(), t0 = rnd() * 6.283, rope = Math.floor(rnd() * 4), tall = style === "jata" ? 1.25 : 0.95, points = [], normals = [], n0 = 8, turn = 1.7;
      for (let j = 0; j <= n0; j++) { const u = j / n0, t = t0 + u * turn, y = -1 + 2 * ((k + u * 0.12) % 1.0001), q = Math.sqrt(Math.max(0.02, 1 - y * y)), ridge = 1 + 0.09 * Math.cos((y * 7 + t * 1.2) + rope); const n = style === "jata" ? V(Math.cos(t) * q, y * tall, Math.sin(t) * q) : V(Math.cos(t) * q, Math.sin(t) * q, y * tall * 0.8); normals.push(n.clone().normalize()); points.push(base.clone().addScaledVector(n, R * ridge)); }
      out.push({ points, normals, wide: wide * 1.3, dark: 0.5 + 0.5 * rnd(), u: rnd() * 0.5, span: 0.5, seed: k * 100 }); }
  }
  if (style === "braid") { // one long plait down the back: three ropes that cross
    const L = long, n = 30, R = H * 0.15 * knot, path = [], q = [0, 0, 0]; for (let j = 0; j <= n; j++) { const u = j / n, y = up.y - 0.01 - L * u; q[0] = 0.012 * Math.sin(u * 4); q[1] = y; q[2] = up.z - 0.012 - 0.035 * Math.sin(Math.min(1, u * 2) * Math.PI / 2); field.out(q, R * 1.1, 0.14); path.push(V(...q)); } for (let r = 0; r < 6; r++) for (let j = 1; j < n; j++) path[j].lerp(path[j - 1].clone().add(path[j + 1]).multiplyScalar(0.5), 0.5);
    for (let i = 0; i < 540; i++) { const rope = i % 3, a = rnd() * 6.283, b = Math.sqrt(rnd()) * R * 0.62, points = [], normals = []; for (let j = 0; j <= n; j++) { const u = j / n, t = u * L * 42 + rope * 2.094, thin = (1 - 0.55 * u) * (u > 0.93 ? 0.6 + (u - 0.93) * 9 * rnd() : 1), x = Math.sin(t) * R * 0.75 + Math.cos(a) * b, z = Math.sin(t * 2) * R * 0.32 + Math.sin(a) * b; points.push(path[j].clone().add(V(x * thin, 0, z * thin))); normals.push(V(Math.cos(a) + Math.sin(t) * 0.7, 0.1, Math.sin(a) - 0.25).normalize()); } out.push({ points, normals, wide: wide * 0.9, dark: 0.5 + 0.5 * rnd(), u: rnd() * 0.5, span: 0.5, seed: 7, loose: 0.35, hold: (u) => 1 - smooth(0.02, 0.22, u) }); } }
  // No strand hangs over the face
  const clear = out.filter((q) => !q.points.some((v) => (!tied || v.y < q.points[0].y - H * 0.08) && (v.z > middle.z + H * 0.42 && v.y < eye.y + H * 0.3 && v.y > h.chin - H * 0.3 || v.z > eye.z - 0.035 && v.y < eye.y + H * 0.5 && v.y > h.chin - H * 0.5 && Math.abs(v.x) < H * 0.6)));
  const s = new Strands(clear, strandMaterial(colour, { shine, ...(tone && { tone }) })); s.head = h; s.knot = up; const kept = new Set(clear.map((q) => q.root)); s.scalp = list.filter((r) => kept.has(r) && (!r.fine || r.s < 0.22 * smooth(0.0, 0.16, depth(r.p)))); return s;
};

/** A moustache of single hairs, combed out from the middle. curl turns the ends up, thick is how full it is. */
const growMoustache = (person, { colour = "#120c0a", long = 0.04, count = 1700, seed = 9, curl = 0.5, thick = 1 } = {}) => {
  const body = person.parts.body, { eye, H, middle } = headOf(person), field = new Field(body.position, body.normal), mouth = eye.y - H * 0.62, nose = eye.y - H * 0.42;
  const where = (x, y, z) => { const a = Math.abs(x) / H, top = nose - H * (0.015 + 0.22 * a), low = mouth + H * (0.075 - 0.1 * a); return a > 0.02 && a < 0.27 && z > middle.z + H * 0.6 && y < top && y > low ? 1 : 0; };
  const list = roots(body, count, where, seed), out = list.map((r) => { const side = Math.sign(r.p.x || 1), a = clamp(Math.abs(r.p.x) / (H * 0.3)), L = long * (0.42 + 0.5 * Math.sin(Math.PI * clamp(0.15 + a * 0.7))) * (0.75 + 0.45 * r.r), bend = r.s - 0.5;
    return { ...grow(field, r, { long: L, steps: 7, lift: 0.3, stiff: 0.35, gap: 0.0005 + 0.0024 * thick * r.s, pull: (p, i, u) => V(side * (0.7 + 0.5 * a), -0.72 + 0.5 * a + 0.12 * bend + curl * a * u * u * 2.4, 0.06 - 0.1 * u) }), wide: 0.0011 + 0.0008 * r.r, dark: 0.55 + 0.45 * r.s, u: r.r * 0.6, span: 0.2, seed: r.s * 6, loose: 0, lip: true }; });
  return Object.assign(new Strands(out, strandMaterial(colour, { cut: 0.12, shine: 0.6 })), { scalp: list });
};
/** A beard: full, long (a sage), short, or only a moustache. */
export const growBeard = (person, { style = "full", colour = "#120c0a", long = 0.05, count = 2400, seed = 9, wide = 0.0032, wave = 0.4, ...more } = {}) => {
  if (style === "moustache") return growMoustache(person, { colour, long, seed, ...more });
  const body = person.parts.body, { eye, H, chin, middle } = headOf(person), field = new Field(body.position, body.normal), mouth = eye.y - H * 0.62, nose = eye.y - H * 0.42, out = [];
  const where = (x, y, z, n) => { if (z < middle.z + H * 0.1 || y > eye.y - H * 0.02 || y < chin - H * 0.34) return 0; const a = Math.abs(x) / H, lip = y > mouth + H * 0.05 && y < nose + H * 0.0 && a < 0.36 && z > middle.z + H * 0.6; if (lip) return 1; const mouthHole = Math.hypot(a / 0.36, (y - mouth) / (H * 0.17)) < 1; if (mouthHole) return 0; const low = nose - H * 0.1 - 0.0 * a, cheek = a > 0.36 ? low + (a - 0.36) * H * 1.1 : low - (0.36 - a) * H * 0.6; return y < cheek && n.y < 0.5 ? (y < chin - H * 0.12 ? 0.5 : 1) : 0; };
  const list = roots(body, count, where, seed); for (const r of list) { const lip = r.p.y > mouth + H * 0.04 && Math.abs(r.p.x) < H * 0.36, side = Math.sign(r.p.x || 1), centre = 1 - clamp(Math.abs(r.p.x) / (H * 0.6)), L = lip ? Math.min(long, 0.026) * (0.7 + r.r * 0.5) : long * (0.45 + 0.75 * centre) * (0.75 + r.r * 0.5), steps = Math.max(4, Math.round(L / 0.02)); const ph = r.s * 6;
    out.push({ ...grow(field, r, { long: L, steps, lift: 0.45, stiff: 0.45, gap: 0.0015 + 0.004 * r.s, pull: (p, i, u) => (lip ? V(side * 1.1, -0.65, 0.12) : V(-r.p.x * (long > 0.12 ? 3 * u : 0) + Math.sin(u * L * 60 + ph) * wave * 0.5, -1, 0.22 * (1 - u) + 0.1)) }), wide: wide * (0.7 + 0.6 * r.r), dark: 0.6 + 0.4 * r.s, u: r.r * 0.6, span: 0.35, seed: ph, hold: long > 0.12 ? (u) => 1 - 0.4 * u : undefined, loose: long > 0.12 ? 0.5 : 0, lip }); }
  return Object.assign(new Strands(out, strandMaterial(colour, { cut: 0.3, shine: 0.15 })), { scalp: list });
};
export { CHEST, HEAD, NECK };
