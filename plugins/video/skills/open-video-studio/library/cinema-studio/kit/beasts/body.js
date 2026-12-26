// The body of an animal: a skeleton, flesh around it, a skin that is one smooth surface, and the bending of that skin.
// Flesh is a list of rounded cones that melt into each other, so shoulders, throats and hocks have no seams.
import * as THREE from "three"; import { clamp, mix, smooth } from "../field.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** One piece of flesh as numbers. { bone, a, b, ra, rb, k, wide, cut, tag }: a cone from a to b with round ends; k: how softly it melts; wide: [x, y, z] stretch around its middle; cut: taken away. */
const cone = (f) => {
  const w = f.wide || [1, 1, 1], b0 = f.b || f.a, rb0 = f.rb ?? f.ra, c = f.a.map((v, i) => (v + b0[i]) / 2), A = f.a.map((v, i) => (v - c[i]) / w[i]), B = b0.map((v, i) => (v - c[i]) / w[i]), d = B.map((v, i) => v - A[i]), l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, rr = f.ra - rb0, a2 = l2 - rr * rr, flat = Math.min(...w), k = f.k ?? 0.05;
  const [cx, cy, cz] = c, [wx, wy, wz] = w, big = f.ra >= rb0, [ox, oy, oz] = a2 <= 1e-9 ? (big ? A : B) : A, r = Math.max(f.ra, rb0), il2 = 1 / l2, [dx, dy, dz] = d, ra = f.ra, rb = rb0;
  const far = a2 <= 1e-9 ? (x, y, z) => (Math.hypot((x - cx) / wx - ox, (y - cy) / wy - oy, (z - cz) / wz - oz) - r) * flat : (x, y, z) => {
    const px = (x - cx) / wx - ox, py = (y - cy) / wy - oy, pz = (z - cz) / wz - oz, s = px * dx + py * dy + pz * dz, e = s - l2, qx = px * l2 - dx * s, qy = py * l2 - dy * s, qz = pz * l2 - dz * s, x2 = qx * qx + qy * qy + qz * qz, y2 = s * s * l2, z2 = e * e * l2, g = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(e) * a2 * z2 > g) return (Math.sqrt(x2 + z2) * il2 - rb) * flat; if (Math.sign(s) * a2 * y2 < g) return (Math.sqrt(x2 + y2) * il2 - ra) * flat; return ((Math.sqrt(x2 * a2 * il2) + s * rr) * il2 - ra) * flat; };
  return { ...f, k, far };
};
/** Pieces named with L have a twin on the other side. */
export const both = (list) => list.flatMap((f) => { if (!/L$/.test(f.bone) && !f.twin) return [f]; const m = (p) => p && [-p[0], p[1], p[2]]; return [f, { ...f, bone: f.bone.replace(/L$/, "R"), a: m(f.a), b: m(f.b) }]; });
const melt = (a, b, k) => { const h = k > 0 ? Math.max(k - Math.abs(a - b), 0) / k : 0; return Math.min(a, b) - h * h * k * 0.25; };
/** How far a point is from the skin. detail(x, y, z, d) may move the skin a little. */
export const fleshOf = (list, detail) => { const all = both(list).map(cone), at = (x, y, z, some = all) => { let d = 1e3; for (let i = 0; i < some.length; i++) { const f = some[i], e = f.far(x, y, z); d = f.cut ? -melt(-d, e, f.k) : melt(d, e, f.k); } return detail ? detail(x, y, z, d) : d; }; return { all, at }; };

/** The skin as triangles. cell: their size in metres. keep(x, y, z): leave parts out, for a finer piece in their place. */
export const skinOf = (flesh, { cell = 0.012, keep, room = 0.03 } = {}) => {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const f of flesh.all) if (!f.cut) for (const p of [f.a, f.b || f.a]) for (let i = 0; i < 3; i++) { const r = Math.max(f.ra, f.rb ?? 0) * (f.wide?.[i] ?? 1) + room; lo[i] = Math.min(lo[i], p[i] - r); hi[i] = Math.max(hi[i], p[i] + r); }
  const S = 5, n = lo.map((v, i) => Math.ceil((hi[i] - v) / cell / S) * S + 1), [X, Y, Z] = n, D = new Float32Array(X * Y * Z).fill(1), R = cell * S * 0.87 + cell, at = (i, j, k) => i + X * (j + Y * k);
  for (let k = 0; k < Z; k += S) for (let j = 0; j < Y; j += S) for (let i = 0; i < X; i += S) {
    const cx = lo[0] + (i + S / 2) * cell, cy = lo[1] + (j + S / 2) * cell, cz = lo[2] + (k + S / 2) * cell, d = flesh.at(cx, cy, cz); const I = Math.min(X, i + S), J = Math.min(Y, j + S), K = Math.min(Z, k + S);
    if (Math.abs(d) > R * 2.2) { if (d < 0) for (let c = k; c < K; c++) for (let b = j; b < J; b++) D.fill(-1, at(i, b, c), at(I - 1, b, c) + 1); continue; }
    const near = flesh.all.map((f) => f.far(cx, cy, cz)), least = Math.min(...near.filter((_, q) => !flesh.all[q].cut)), some = flesh.all.filter((f, q) => near[q] < (f.cut ? 0 : Math.max(0, least)) + 2.5 * R + f.k * 2);
    for (let c = k; c < K; c++) for (let b = j; b < J; b++) for (let a = i; a < I; a++) D[at(a, b, c)] = flesh.at(lo[0] + a * cell, lo[1] + b * cell, lo[2] + c * cell, some);
  }
  // One point in each cell that the skin goes through, moved onto the skin
  const id = new Int32Array(X * Y * Z).fill(-1), P = [], N = [], index = [], e = cell * 0.3; const grad = (x, y, z) => { const g = [flesh.at(x + e, y, z) - flesh.at(x - e, y, z), flesh.at(x, y + e, z) - flesh.at(x, y - e, z), flesh.at(x, y, z + e) - flesh.at(x, y, z - e)], l = Math.hypot(...g) || 1; return [g[0] / l, g[1] / l, g[2] / l, l / (2 * e)]; };
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    let s = 0, x = 0, y = 0, z = 0, c = 0; const d = []; for (let q = 0; q < 8; q++) { const v = D[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; d.push(v); if (v < 0) s++; } if (s === 0 || s === 8) continue;
    for (let q = 0; q < 8; q++) for (const m of [1, 2, 4]) if (!(q & m) && d[q] < 0 !== d[q | m] < 0) { const u = d[q] / (d[q] - d[q | m]); x += (q & 1) + (m === 1 ? u : 0); y += ((q >> 1) & 1) + (m === 2 ? u : 0); z += (q >> 2) + (m === 4 ? u : 0); c++; }
    let p = [lo[0] + (i + x / c) * cell, lo[1] + (j + y / c) * cell, lo[2] + (k + z / c) * cell]; if (keep && !keep(...p)) continue;
    let g = grad(...p); for (let r = 0; r < 2; r++) { const w = clamp(flesh.at(...p) / Math.max(0.5, g[3]), -cell * 0.6, cell * 0.6); p = p.map((v, o) => v - g[o] * w); g = grad(...p); }
    id[at(i, j, k)] = P.length / 3; P.push(...p); N.push(g[0], g[1], g[2]);
  }
  const quad = (a, b, c, d, turn) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; turn ? index.push(a, c, b, a, d, c) : index.push(a, b, c, a, c, d); };
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const v = D[at(i, j, k)] < 0; if (v !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !v);
    if (v !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !v); if (v !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !v);
  }
  return { position: Float32Array.from(P), normal: Float32Array.from(N), index: Uint32Array.from(index) };
};

/** Which bones move each point: the bone whose flesh is nearest, and a little of its neighbours. */
export const bindSkin = (part, flesh, skeleton, { soft = 0.03, pick } = {}) => {
  const { position: P } = part, n = P.length / 3, bone = new Uint16Array(n * 4), weight = new Float32Array(n * 4), list = flesh.all.filter((f) => !f.cut).map((f) => ({ f, i: skeleton.index[f.bone] })), near = new Float32Array(skeleton.bones.length);
  for (let v = 0; v < n; v++) {
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], only = pick?.(x, y, z); if (only) { bone[v * 4] = skeleton.index[only]; weight[v * 4] = 1; continue; }
    near.fill(1e3); for (const { f, i } of list) near[i] = Math.min(near[i], f.far(x, y, z)); let sum = 0; const best = Array.from(near, (d, i) => [d, i]).filter((q) => q[0] < 1e2).sort((a, b) => a[0] - b[0]).slice(0, 4), d0 = best[0][0];
    best.forEach(([d, i], j) => { const w = Math.exp(-((d - d0) / soft) * 2); bone[v * 4 + j] = i; weight[v * 4 + j] = w; sum += w; }); for (let j = 0; j < 4; j++) weight[v * 4 + j] /= sum;
  }
  return Object.assign(part, { bone, weight });
};

/** The skeleton: [name, parent, [x, y, z]]. At rest every bone has the frame of the room. Names with L get a twin. */
export class Skeleton {
  constructor(list) {
    const all = list.flatMap(([n, p, a]) => (/L$/.test(n) ? [[n, p, a], [n.replace(/L$/, "R"), p?.replace(/L$/, "R"), [-a[0], a[1], a[2]]]] : [[n, p, a]])); this.index = Object.fromEntries(all.map(([n], i) => [n, i]));
    this.bones = all.map(([name, p, a]) => ({ name, parent: p ? this.index[p] : -1, rest: V(...a), rot: new THREE.Quaternion(), world: new THREE.Quaternion(), pos: V(), free: false })); this.shift = V(); this.M = new Float32Array(all.length * 12);
  }
  bone(n) { return this.bones[this.index[n]]; }
  reset() { for (const b of this.bones) b.rot.identity(); this.shift.set(0, 0, 0); }
  /** Turn a bone against its parent: x nods, y looks round, z tips to the side. In radians. */
  turn(n, x = 0, y = 0, z = 0) { const q = Skeleton.q.setFromEuler(Skeleton.e.set(x, y, z, "YXZ")); this.bone(n).rot.multiply(q); return this; }
  place(b) { if (b.free) return; if (b.parent < 0) { b.world.copy(b.rot); b.pos.copy(b.rest).add(this.shift); } else { const p = this.bones[b.parent]; b.world.copy(p.world).multiply(b.rot); b.pos.copy(b.rest).sub(p.rest).applyQuaternion(p.world).add(p.pos); } }
  solve() { for (const b of this.bones) this.place(b); return this; }
  matrices() { const M = this.M; this.bones.forEach((b, i) => { const { x, y, z, w } = b.world, o = i * 12, r = b.rest, m = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]; for (let j = 0; j < 3; j++) { for (let c = 0; c < 3; c++) M[o + j * 4 + c] = m[j * 3 + c]; M[o + j * 4 + 3] = b.pos.getComponent(j) - m[j * 3] * r.x - m[j * 3 + 1] * r.y - m[j * 3 + 2] * r.z; } }); return M; }
  /** Where a point of the resting body is now. */
  carry(n, p, out = V()) { const b = this.bone(n); return out.copy(p).sub(b.rest).applyQuaternion(b.world).add(b.pos); }
}
Skeleton.q = new THREE.Quaternion(); Skeleton.e = new THREE.Euler();

/** A surface that the bones bend. part: position, normal, index, bone, weight, and uv or colour. */
export class Hide {
  constructor(part, material, { shadow = true } = {}) {
    this.part = part; const g = (this.geometry = new THREE.BufferGeometry()), set = (n, a, s) => { const q = new THREE.BufferAttribute(a, s); g.setAttribute(n, q); return q; };
    this.P = set("position", new Float32Array(part.position), 3); this.N = set("normal", new Float32Array(part.normal), 3); this.P.usage = this.N.usage = THREE.DynamicDrawUsage; set("rest", part.position, 3); if (part.colour) set("color", part.colour, 3); if (part.uv) set("uv", part.uv, 2); if (part.mark) set("mark", part.mark, 1); g.setIndex(new THREE.BufferAttribute(part.index, 1));
    this.mesh = new THREE.Mesh(g, material); this.mesh.castShadow = shadow; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
  }
  bend(M) {
    const { position: R, normal: Q, bone, weight } = this.part, X = this.P.array, Y = this.N.array, n = R.length / 3;
    for (let i = 0; i < n; i++) { const a = i * 3, x = R[a], y = R[a + 1], z = R[a + 2], nx = Q[a], ny = Q[a + 1], nz = Q[a + 2]; let px = 0, py = 0, pz = 0, qx = 0, qy = 0, qz = 0;
      for (let j = i * 4; j < i * 4 + 4; j++) { const w = weight[j]; if (w < 0.002) continue; const m = bone[j] * 12; px += w * (M[m] * x + M[m + 1] * y + M[m + 2] * z + M[m + 3]); py += w * (M[m + 4] * x + M[m + 5] * y + M[m + 6] * z + M[m + 7]); pz += w * (M[m + 8] * x + M[m + 9] * y + M[m + 10] * z + M[m + 11]); qx += w * (M[m] * nx + M[m + 1] * ny + M[m + 2] * nz); qy += w * (M[m + 4] * nx + M[m + 5] * ny + M[m + 6] * nz); qz += w * (M[m + 8] * nx + M[m + 9] * ny + M[m + 10] * nz); }
      const l = Math.hypot(qx, qy, qz) || 1; X[a] = px; X[a + 1] = py; X[a + 2] = pz; Y[a] = qx / l; Y[a + 1] = qy / l; Y[a + 2] = qz / l; }
    this.P.needsUpdate = this.N.needsUpdate = true;
  }
}
/** Colours for every point. paint(x, y, z, normal) returns a THREE.Color or [r, g, b] in linear light. */
export const colourOf = (part, paint) => { const { position: P, normal: N } = part, C = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { const c = paint(P[i], P[i + 1], P[i + 2], [N[i], N[i + 1], N[i + 2]]); c.isColor ? c.toArray(C, i) : C.set(c, i); } part.colour = C; return part; };
export const tone = (c) => new THREE.Color(c), blend = (a, b, t, out = new THREE.Color()) => out.copy(a).lerp(b, clamp(t));
/** A soft random value from 0 to 1 for a place in the room. */
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const cloud = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = (v) => v * v * (3 - 2 * v), u = s(x - i), v = s(y - j), w = s(z - k), q = (a, b) => mix(hash(i, j + a, k + b), hash(i + 1, j + a, k + b), u); return mix(mix(q(0, 0), q(1, 0), v), mix(q(0, 1), q(1, 1), v), w); };

/** Round marks in uneven rows, a little different in size. mark says where they are. */
const SPOTS = `{ vec2 sp = vec2(vRest.z, vRest.y + abs(vRest.x) * 0.55 * sign(vRest.y)) * uSpots.x; float s = 0.0; vec2 si = floor(sp); for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 c = si + vec2(float(i), float(j)); float a = hh(vec3(c, 3.0 + step(0.0, vRest.x))), b = hh(vec3(c, 9.0 + step(0.0, vRest.x))); vec2 o = c + vec2(0.5 + 0.5 * mod(c.y, 2.0), 0.5) + (vec2(a, b) - 0.5) * 0.5; float r = uSpots.y * (0.7 + 0.6 * hh(vec3(c, 17.0))); s = max(s, 1.0 - smoothstep(r - uSpots.z, r + uSpots.z, length((sp - o) * vec2(0.85, 1.0)))); } diffuseColor.rgb = mix(diffuseColor.rgb, uSpot, s * vMark); }`;
/** The same marks for hair that is coloured one by one. */
export const spotAt = ({ gap, size, soft = 0.05 }, x, y, z) => { const f = (v) => v - Math.floor(v), hh = (a, b, c) => { let p = f(a * 0.1031), q = f(b * 0.103), r = f(c * 0.0973); const d = p * (q + 33.33) + q * (p + 33.33) + r * (r + 33.33); p += d; q += d; r += d; return f((p + q) * r); }, sx = z / gap, sy = (y + Math.abs(x) * 0.55 * Math.sign(y)) / gap, side = x >= 0 ? 1 : 0; let s = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const cx = Math.floor(sx) + i, cy = Math.floor(sy) + j, ox = cx + 0.5 + 0.5 * (((cy % 2) + 2) % 2) + (hh(cx, cy, 3 + side) - 0.5) * 0.5, oy = cy + 0.5 + (hh(cx, cy, 9 + side) - 0.5) * 0.5, r = size * (0.7 + 0.6 * hh(cx, cy, 17)); s = Math.max(s, 1 - smooth(r - soft, r + soft, Math.hypot((sx - ox) * 0.85, sy - oy))); } return s; };
/** Skin or a short coat. grain: size of the pattern in metres; along: how much longer it is up and down; relief: how deep; vary: how much the colour changes. */
export const hideMaterial = ({ rough = 0.7, grain = 0.004, along = 1, relief = 0.4, vary = 0.25, creases = 0, sheen = 0, sheenColour = "#ffffff", shine = 0.4, coat = 0, spots, metal = 0 } = {}) => {
  const m = new THREE.MeshPhysicalMaterial({ color: "#ffffff", vertexColors: true, roughness: rough, sheen, sheenColor: new THREE.Color(sheenColour), sheenRoughness: 0.45, specularIntensity: shine, clearcoat: coat, metalness: metal, clearcoatRoughness: 0.4 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uGrain: { value: new THREE.Vector3(1 / grain, 1 / grain / along, 1 / grain) }, uHide: { value: new THREE.Vector4(relief * grain, vary, creases, 0) }, uSpot: { value: new THREE.Color(spots?.colour || "#ffffff") }, uSpots: { value: new THREE.Vector3(spots ? 1 / spots.gap : 1, spots?.size || 0, spots?.soft || 0.06) } });
    if (spots) { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float mark; varying float vMark;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvMark = mark;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vMark; uniform vec3 uSpot, uSpots;"); }
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 rest; varying vec3 vRest;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = rest;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vRest; uniform vec3 uGrain; uniform vec4 uHide;
      float hh(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float cloud(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hh(i), hh(i + vec3(1,0,0)), f.x), mix(hh(i + vec3(0,1,0)), hh(i + vec3(1,1,0)), f.x), f.y), mix(mix(hh(i + vec3(0,0,1)), hh(i + vec3(1,0,1)), f.x), mix(hh(i + vec3(0,1,1)), hh(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float hideAt() { float g = cloud(vRest * uGrain + 50.0) * 0.65 + cloud(vRest * uGrain * 2.3 + 90.0) * 0.35; if (uHide.z > 0.0) { vec3 q = vRest * uGrain * 0.22 + 0.6 * cloud(vRest * uGrain * 0.4 + 20.0); float a = abs(cloud(q * vec3(0.6, 1.7, 0.6) + 10.0) - 0.5), b = abs(cloud(q * vec3(1.3, 0.8, 1.3) + 70.0) - 0.5); g = mix(g, min(1.0, 7.0 * min(a, b)), uHide.z); } return g; }`)
      .replace("#include <color_fragment>", "#include <color_fragment>\nfloat hideH = hideAt(); float hideFar = clamp(1.0 - 0.7 * length(fwidth(vRest * uGrain)), 0.0, 1.0); diffuseColor.rgb *= 1.0 + uHide.y * 2.0 * (hideH - 0.55) * hideFar;" + (spots ? SPOTS : ""))
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n{ vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1); vec3 gr = sign(det) * (dFdx(hideH) * r1 + dFdy(hideH) * r2) * uHide.x * hideFar; normal = normalize(abs(det) * normal - gr); }");
  };
  return m;
};
/** An eye: a ball with a painted iris, a clear front, and two lids that close over it. */
export const makeEye = ({ r = 0.02, iris = "#5a3414", rim = "#1a0e08", white = "#d8cfc0", pupil = 0.42, slit = 1, skin = "#7c7068", out = [1, 0, 0], open = 0.75, size = 0.62 } = {}) => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), dot = (q, col) => { g.fillStyle = col; g.beginPath(); g.arc(128, 128, q, 0, 7); g.fill(); }; g.fillStyle = white; g.fillRect(0, 0, 256, 256); const R = 128 * size; dot(R * 1.08, rim);
  const grad = g.createRadialGradient(128, 128, R * pupil, 128, 128, R); grad.addColorStop(0, iris); grad.addColorStop(0.75, iris); grad.addColorStop(1, rim); dot(R, grad); for (let i = 0; i < 90; i++) { const a = i * 2.399, l = R * (0.6 + 0.35 * ((i * 37) % 11) / 11); g.strokeStyle = i % 2 ? "rgba(255,220,150,.13)" : "rgba(0,0,0,.18)"; g.lineWidth = 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * R * pupil, 128 + Math.sin(a) * R * pupil); g.lineTo(128 + Math.cos(a) * l, 128 + Math.sin(a) * l); g.stroke(); } g.fillStyle = "#040302"; g.beginPath(); g.ellipse(128, 128, R * pupil * slit, R * pupil, 0, 0, 7); g.fill();
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; const ball = new THREE.SphereGeometry(r, 28, 20), P = ball.attributes.position, U = ball.attributes.uv; for (let i = 0; i < P.count; i++) { const z = P.getZ(i) / r, k = z > 0 ? 0.5 : 0.49 / Math.max(0.2, Math.hypot(P.getX(i), P.getY(i)) / r); U.setXY(i, 0.5 + (P.getX(i) / r) * k, 0.5 + (P.getY(i) / r) * k); }
  const eye = new THREE.Group(), turn = new THREE.Group(), front = new THREE.Mesh(ball, new THREE.MeshPhysicalMaterial({ map, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.02 })), lid = new THREE.MeshPhysicalMaterial({ color: skin, roughness: 0.6 }), cap = new THREE.SphereGeometry(r * 1.09, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), up = new THREE.Mesh(cap, lid), low = new THREE.Mesh(cap, lid);
  turn.add(front); eye.add(turn, up, low); eye.quaternion.setFromUnitVectors(V(0, 0, 1), V(...out).normalize());
  /** shut: 0 is open and 1 is closed. at: where it looks, two small angles. */
  eye.blink = (shut, at = [0, 0]) => { turn.rotation.set(at[1], at[0], 0); const w = open * (1 - shut); up.rotation.x = -w; low.rotation.x = Math.PI + w * 0.75; }; eye.blink(0); return eye;
};
/** When an animal blinks: from 0 to 1, from the time alone. */
export const blinkAt = (t, seed = 0, every = 4.3) => { const k = Math.floor(t / every), s = Math.sin((k + 1) * 78.233 + seed * 12.9898) * 43758.5453, at = (s - Math.floor(s)) * (every - 0.6), u = (t - k * every - at) / 0.32; return u > 0 && u < 1 ? smooth(0, 0.35, u) * (1 - smooth(0.5, 1, u)) : 0; };
export { V };
