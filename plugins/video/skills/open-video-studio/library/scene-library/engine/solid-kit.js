// Shapes and materials for the 3D stage. One unit is one unit of the flat picture, so a person is about 285 high. y is up, z comes towards the viewer.
import * as T from "./three.js";
import { canvas, clamp } from "./stage.js";
export const PI = Math.PI, TAU = PI * 2;

/** What a material is made of tells a finish how to treat it: skin, fur, hair, cloth, eye, mouth, metal, glass, wood, leaf, ground, wall, prop, light or sky. */
const ROUGH = { skin: 0.62, fur: 0.86, hair: 0.7, cloth: 0.88, eye: 0.16, mouth: 0.5, metal: 0.32, glass: 0.08, wood: 0.78, leaf: 0.85, ground: 0.95, wall: 0.95, prop: 0.66 };
export const mat = (colour, part, more = {}) => { const m = new T.MeshStandardMaterial({ color: colour, roughness: ROUGH[part] ?? 0.7, metalness: part === "metal" ? 0.55 : 0, ...more }); m.userData.part = part; return m; };
export const flatMat = (part, more) => { const m = new T.MeshBasicMaterial({ toneMapped: false, fog: false, ...more }); m.userData.part = part; return m; };
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const v = new T.Mesh(g, m); v.position.set(x, y, z); v.castShadow = v.receiveShadow = true; return v; };
export const group = (...list) => { const g = new T.Group(); if (list.length) g.add(...list); return g; };
const ROUND = new T.SphereGeometry(1, 36, 26), SMALL = new T.SphereGeometry(1, 18, 12);
export const ball = (m, x, y, z, rx, ry = rx, rz = rx) => { const v = mesh(Math.max(rx, ry, rz) < 14 ? SMALL : ROUND, m, x, y, z); v.scale.set(rx, ry, rz); return v; };
export const tube = (points, r, m, sides = 12) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), Math.max(8, points.length * 7), r, sides), m);
/** A box with soft edges. */
export const block = (w, h, d, r, m, x = 0, y = 0, z = 0) => {
  const g = new T.BoxGeometry(w, h, d, 8, 8, 8), p = g.attributes.position, v = new T.Vector3(), q = new T.Vector3(), edge = [w / 2 - r, h / 2 - r, d / 2 - r], warp = (n, size) => { const k = n / (size / 2); return Math.sign(k) * (Math.abs(k) > 0.99 ? 1 : 1 - (1 - Math.abs(k)) ** 2) * size / 2; };
  for (let i = 0; i < p.count; i++) { v.set(warp(p.getX(i), w), warp(p.getY(i), h), warp(p.getZ(i), d)); q.set(clamp(v.x, -edge[0], edge[0]), clamp(v.y, -edge[1], edge[1]), clamp(v.z, -edge[2], edge[2])); v.sub(q); const n = v.length(); if (n > 0) v.multiplyScalar(Math.min(1, r / n)); v.add(q); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return mesh(g, m, x, y, z);
};
/** A round shape from a side line of [radius, height] points. `deep` makes it flatter from front to back. */
export const turned = (points, m, deep = 1, sides = 40, from = 0, long = TAU) => { const line = new T.CatmullRomCurve3((points[0][1] > points.at(-1)[1] ? [...points].reverse() : points).map(([r, y]) => new T.Vector3(Math.max(0.01, r), y, 0)), false, "catmullrom", 0.35).getPoints(points.length * 6).map((v) => new T.Vector2(Math.max(0.01, v.x), v.y)); const g = new T.LatheGeometry(line, sides, from, long); const v = mesh(g, m); v.scale.z = deep; return v; };
/** Part of a ball, cut by a flat plane: hair, eyelids, caps. `keep` is the part from the top, 0 to 1. */
export const dome = (m, keep, sides = 36) => { const g = new T.SphereGeometry(1, sides, 20, 0, TAU, 0, PI * keep), v = mesh(g, m); return v; };
export const cone = (r, h, m, x, y, z, sides = 24) => mesh(new T.ConeGeometry(r, h, sides, 3), m, x, y, z);

/** A picture as a texture. draw(c) uses units with x from left to right and y down, starting at (x0, y0). */
export const sheet = (w, h, res, x0, y0) => {
  const s = canvas(Math.max(2, w * res), Math.max(2, h * res)), c = s.getContext("2d", { willReadFrequently: true }), t = new T.CanvasTexture(s); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = 1006; c.solid = false;
  return { canvas: s, c, texture: t, w, h, x0, y0, paint(draw) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, s.width, s.height); c.setTransform(res, 0, 0, res, -x0 * res, -y0 * res); c.save(); draw(c); c.restore(); t.needsUpdate = true; } };
};

// ---- Swell: any flat drawing becomes a rounded solid ----
// Its outline is blown up like a cushion: the height solves a smooth equation inside the outline, so a disc becomes half a ball and a thin arm stays thin.
const small = new Map();
export const swell = (pic, { fine = 72, fat = 0.8, most = 0.2, from = 46 } = {}) => {
  const { canvas: src, w, h } = pic, step = Math.max(w, h) / fine, nx = Math.max(4, Math.ceil(w / step)), ny = Math.max(4, Math.ceil(h / step)), key = `${nx}x${ny}`; if (!small.has(key)) small.set(key, canvas(nx, ny).getContext("2d", { willReadFrequently: true }));
  const s = small.get(key); s.globalCompositeOperation = "copy"; s.imageSmoothingQuality = "high"; s.drawImage(src, 0, 0, nx, ny); const a = s.getImageData(0, 0, nx, ny).data, X = nx + 2, Y = ny + 2, inside = new Uint8Array(X * Y), H = new Float32Array(X * Y); let any = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (a[(j * nx + i) * 4 + 3] > from) { inside[(j + 1) * X + i + 1] = 1; any++; } if (!any) return null;
  for (let n = 0; n < 90; n++) for (let j = 1; j <= ny; j++) for (let i = 1; i <= nx; i++) { const q = j * X + i; if (inside[q]) H[q] += 1.86 * ((H[q - 1] + H[q + 1] + H[q - X] + H[q + X]) / 4 + 0.5 - H[q]); }
  const edge = new Float32Array(X * Y); for (let q = X + 1; q < X * Y - X - 1; q++) if (inside[q]) edge[q] = Math.min(edge[q - 1] + 1, edge[q - X] + 1, edge[q - X - 1] + 1.4, edge[q - X + 1] + 1.4); for (let q = X * Y - X - 2; q > X; q--) if (inside[q]) edge[q] = Math.min(edge[q], edge[q + 1] + 1, edge[q + X] + 1, edge[q + X + 1] + 1.4, edge[q + X - 1] + 1.4); // a rim that is not too steep, or its picture breaks up when it is seen from the side
  let tallness = new Float32Array(X * Y); for (let q = 0; q < X * Y; q++) if (inside[q]) tallness[q] = Math.min(Math.sqrt(H[q] * 2) * fat, edge[q] * 1.5); for (let n = 0; n < 3; n++) { const next = new Float32Array(X * Y); for (let q = X + 1; q < X * Y - X - 1; q++) if (inside[q]) next[q] = tallness[q] / 2 + (tallness[q - 1] + tallness[q + 1] + tallness[q - X] + tallness[q + X]) / 8; tallness = next; }
  const top = most * Math.max(nx, ny), place = new Int32Array(X * Y).fill(-1), pos = [], uv = []; let count = 0;
  for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const q = j * X + i; let near = inside[q]; if (!near) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const x = i + dx, y = j + dy; if (x >= 0 && y >= 0 && x < X && y < Y && inside[y * X + x]) near = 1; } if (!near) continue; const z = tallness[q], u = (i - 0.5) / nx, v = (j - 0.5) / ny; place[q] = count++; pos.push(pic.x0 + u * w, -(pic.y0 + v * h), top * Math.tanh(z / top) * step); uv.push(u, 1 - v); }
  const face = []; for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) { const A = place[j * X + i], B = place[j * X + i + 1], C = place[(j + 1) * X + i], D = place[(j + 1) * X + i + 1]; if (A >= 0 && B >= 0 && C >= 0) face.push(A, C, B); if (B >= 0 && C >= 0 && D >= 0) face.push(B, C, D); }
  const all = new Float32Array(count * 6), at = new Float32Array(count * 4), index = new Uint32Array(face.length * 2);
  for (let i = 0; i < count; i++) { all.set([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], i * 3); all.set([pos[i * 3], pos[i * 3 + 1], -pos[i * 3 + 2]], (count + i) * 3); at.set([uv[i * 2], uv[i * 2 + 1]], i * 2); at.set([uv[i * 2], uv[i * 2 + 1]], (count + i) * 2); }
  index.set(face, 0); for (let i = 0; i < face.length; i += 3) index.set([face[i] + count, face[i + 2] + count, face[i + 1] + count], face.length + i);
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(all, 3)); g.setAttribute("uv", new T.BufferAttribute(at, 2)); g.setIndex(new T.BufferAttribute(index, 1)); g.computeVertexNormals(); return g;
};
/** A drawing on a solid. Its soft edge is blended with what is behind it, so a mesh with it needs renderOrder orderOf(z). */
export const pictureMat = (texture, part = "prop") => mat("#ffffff", part, { map: texture, alphaTest: 0.25, transparent: true });
/** Free what the graphics card holds for a thing that is not used any more. Shared shapes stay. */
export const drop = (root) => root.traverse((o) => { if (o.geometry && o.geometry !== ROUND && o.geometry !== SMALL) o.geometry.dispose(); if (o.dispose) o.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } });
const up = new T.Vector3(0, 1, 0), way = new T.Vector3();
/** Stretch a limb of length 1 from a to b. */
export const stretch = (o, a, b) => { way.subVectors(b, a); const n = Math.max(0.01, way.length()); o.position.copy(a); o.quaternion.setFromUnitVectors(up, way.multiplyScalar(1 / n)); o.scale.set(1, n, 1); };
/** Where the elbow or knee is, when a limb reaches from a to b and bends to the side `to`. b moves closer if it is too far. */
export const elbow = (a, b, upper, lower, to) => { const d = new T.Vector3().subVectors(b, a); let n = d.length() || 0.01; const most = (upper + lower) * 0.998; if (n > most) { d.multiplyScalar(most / n); b.copy(a).add(d); n = most; } n = Math.max(n, Math.abs(upper - lower) + 0.5); d.normalize(); const k = (upper * upper + n * n - lower * lower) / (2 * n), side = to.clone().sub(d.clone().multiplyScalar(to.dot(d))); if (side.lengthSq() < 1e-6) side.set(0, 0, 1); side.normalize(); return a.clone().add(d.multiplyScalar(k)).add(side.multiplyScalar(Math.sqrt(Math.max(0, upper * upper - k * k)))); };
export const V = (x, y, z) => new T.Vector3(x, y, z);
export { T };
