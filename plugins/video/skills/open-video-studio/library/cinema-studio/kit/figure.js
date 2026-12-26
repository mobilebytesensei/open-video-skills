// A person you can see and move: takes the parts from people.js, gives them surfaces, and bends them with the skeleton.
// Bending happens here and not on the graphics card, so that cloth, hair and jewels know where the body is.
import * as THREE from "three"; import { BONE_NAMES, buildPerson, FACE_NAMES } from "./people.js"; import { corneaMaterial, eyeMaterial, hairMaterial, picture, skinMaterial, skinPicture } from "./surface.js"; import { growBeard, growHair, headOf } from "./hair.js"; import { Arms, Heads, mould, Tail, Tears, vanaraFur } from "./beings.js";
const B = Object.fromEntries(BONE_NAMES.map((n, i) => [n, i])); export { B as BONE };
const v = new THREE.Vector3(), q = new THREE.Quaternion();

/** A mesh of the body that is bent on the processor. */
class Bent {
  constructor(part, material) {
    Object.assign(this, { part, rest: part.position, n0: part.normal, work: Float32Array.from(part.position) });
    const g = (this.geometry = new THREE.BufferGeometry()); this.P = new THREE.BufferAttribute(new Float32Array(part.position), 3); this.N = new THREE.BufferAttribute(new Float32Array(part.normal), 3); this.P.usage = this.N.usage = THREE.DynamicDrawUsage;
    g.setAttribute("position", this.P); g.setAttribute("normal", this.N); g.setAttribute("uv", new THREE.BufferAttribute(part.uv, 2)); g.setIndex(new THREE.BufferAttribute(part.index, 1));
    this.mesh = new THREE.Mesh(g, material); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.used = new Float32Array(FACE_NAMES.length);
    // Which points each face shape moves, so that only those are touched
    this.moves = part.faces?.map((f) => { const at = []; for (let i = 0; i < f.length; i += 3) if (f[i] || f[i + 1] || f[i + 2]) at.push(i); return Uint32Array.from(at); });
  }
  bend(M, face) {
    const { rest, part, work, n0, P, N } = this; let from = rest;
    if (part.faces) { work.set(rest); FACE_NAMES.forEach((_, k) => { const w = face[k]; if (Math.abs(w) < 0.002) return; const f = part.faces[k], at = this.moves[k]; for (let j = 0; j < at.length; j++) { const i = at[j]; work[i] += f[i] * w; work[i + 1] += f[i + 1] * w; work[i + 2] += f[i + 2] * w; } }); from = work; }
    const { bone, weight } = part, X = P.array, Y = N.array, n = rest.length / 3;
    for (let i = 0; i < n; i++) {
      const a = i * 3, x = from[a], y = from[a + 1], z = from[a + 2], nx = n0[a], ny = n0[a + 1], nz = n0[a + 2]; let px = 0, py = 0, pz = 0, qx = 0, qy = 0, qz = 0;
      for (let j = 0; j < 4; j++) { const w = weight[i * 4 + j]; if (!w) continue; const m = bone[i * 4 + j] * 12; px += w * (M[m] * x + M[m + 1] * y + M[m + 2] * z + M[m + 3]); py += w * (M[m + 4] * x + M[m + 5] * y + M[m + 6] * z + M[m + 7]); pz += w * (M[m + 8] * x + M[m + 9] * y + M[m + 10] * z + M[m + 11]); qx += w * (M[m] * nx + M[m + 1] * ny + M[m + 2] * nz); qy += w * (M[m + 4] * nx + M[m + 5] * ny + M[m + 6] * nz); qz += w * (M[m + 8] * nx + M[m + 9] * ny + M[m + 10] * nz); }
      X[a] = px; X[a + 1] = py; X[a + 2] = pz; const l = Math.hypot(qx, qy, qz) || 1; Y[a] = qx / l; Y[a + 1] = qy / l; Y[a + 2] = qz / l;
    }
    P.needsUpdate = N.needsUpdate = true; if (part.faces) this.smile();
  }
  /** Folds of a moving face: the directions are worked out again where a shape moved the skin. */
  smile() {
    const { index, point } = this.part, X = this.P.array, Y = this.N.array; if (!this.soft) { const head = new Uint8Array(X.length / 3); this.moves.forEach((l) => l.forEach((i) => (head[i / 3] = 1))); const tri = []; for (let i = 0; i < index.length; i += 3) if (head[index[i]] || head[index[i + 1]] || head[index[i + 2]]) tri.push(index[i], index[i + 1], index[i + 2]); this.tri = Uint32Array.from(tri); this.soft = head; this.sum = new Float32Array(Math.max(...point) * 3 + 3); }
    const { tri, sum, soft } = this; sum.fill(0);
    for (let i = 0; i < tri.length; i += 3) { const a = tri[i] * 3, b = tri[i + 1] * 3, c = tri[i + 2] * 3, ux = X[b] - X[a], uy = X[b + 1] - X[a + 1], uz = X[b + 2] - X[a + 2], wx = X[c] - X[a], wy = X[c + 1] - X[a + 1], wz = X[c + 2] - X[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; for (let j = 0; j < 3; j++) { const p = point[tri[i + j]] * 3; sum[p] += x; sum[p + 1] += y; sum[p + 2] += z; } }
    for (let i = 0; i < soft.length; i++) if (soft[i]) { const p = point[i] * 3, x = sum[p], y = sum[p + 1], z = sum[p + 2], l = Math.hypot(x, y, z); if (l > 1e-12) { Y[i * 3] = x / l; Y[i * 3 + 1] = y / l; Y[i * 3 + 2] = z / l; } }
  }
}

export class Figure {
  constructor(person, spec) {
    Object.assign(this, { person, spec, group: new THREE.Group(), bent: {}, face: new Float32Array(FACE_NAMES.length), height: person.height, at: new THREE.Vector3(), turn: 0 });
    const n = BONE_NAMES.length; this.bones = person.bones.map((b) => ({ ...b, rest: new THREE.Vector3(...b.at), end: new THREE.Vector3(...b.tail), rot: new THREE.Quaternion(), world: new THREE.Quaternion(), pos: new THREE.Vector3() })); this.M = new Float32Array(n * 12);
    this.shift = new THREE.Vector3(); this.extra = {}; this.wet = 0;
  }
  add(name, part, material) { const b = (this.bent[name] = new Bent(part, material)); b.mesh.name = name; this.group.add(b.mesh); return b; }
  grow(name, strands) { (this.strands ||= {})[name] = strands; this.group.add(strands.mesh); return strands; }
  /** Something that is worked out after the skin: fur, a tail, more heads. It has mesh or group, and bend(figure, time). */
  more(name, part) { this.extra[name] = part; this.group.add(part.mesh || part.group); return part; }
  reset() { for (const b of this.bones) b.rot.identity(); this.shift.set(0, 0, 0); this.face.fill(0); }
  /** Work out where every bone is. The turn of a bone is written in the frame of its parent, and at rest all frames are those of the room. */
  solve() {
    q.setFromAxisAngle(v.set(0, 1, 0), this.turn);
    for (const b of this.bones) { if (b.parent < 0) { b.world.copy(q).multiply(b.rot); b.pos.copy(b.rest).add(this.shift).applyQuaternion(q).add(this.at); } else { const p = this.bones[b.parent]; b.world.copy(p.world).multiply(b.rot); b.pos.copy(b.rest).sub(p.rest).applyQuaternion(p.world).add(p.pos); } }
  }
  /** Bend the skin after solve(). */
  update(t = 0) {
    const m = new THREE.Matrix4(), M = this.M; this.bones.forEach((b, i) => { const e = m.makeRotationFromQuaternion(b.world).elements, r = b.rest, o = i * 12; M[o] = e[0]; M[o + 1] = e[4]; M[o + 2] = e[8]; M[o + 4] = e[1]; M[o + 5] = e[5]; M[o + 6] = e[9]; M[o + 8] = e[2]; M[o + 9] = e[6]; M[o + 10] = e[10]; for (let j = 0; j < 3; j++) M[o + j * 4 + 3] = b.pos.getComponent(j) - (M[o + j * 4] * r.x + M[o + j * 4 + 1] * r.y + M[o + j * 4 + 2] * r.z); });
    for (const b of Object.values(this.bent)) b.bend(M, this.face); for (const s of Object.values(this.strands || {})) s.bend(M, this.sway); for (const [n, e] of Object.entries(this.extra)) if (e.mesh?.visible !== false || n === "tears") e.bend(this, t, this.wet);
  }
  bone(name) { return this.bones[B[name]]; }
  /** Where a point of the resting body is now, when it hangs on one bone. */
  carry(name, rest, out = new THREE.Vector3()) { const b = this.bone(name); return out.copy(rest).sub(b.rest).applyQuaternion(b.world).add(b.pos); }
}

/** Build a figure. spec: { body, skin: { picture, tint, ... }, eyes, brows, lashes, hair, hairColour } */
export const makeFigure = async (people, spec) => {
  const person = await buildPerson(people, spec.body, { brows: spec.brows, lashes: spec.lashes, hair: spec.hair, teeth: spec.teeth }), f = new Figure(person, spec), { parts } = person; if (spec.mould) mould(person, spec.mould);
  if (spec.locks) f.grow("locks", growHair(person, spec.locks)); if (spec.beard) f.grow("beard", growBeard(person, spec.beard)); if (spec.fur) f.more("fur", vanaraFur(person, spec.fur === true ? {} : spec.fur));
  const shades = [[f.strands?.locks, spec.locks, 0.4, 16], [f.strands?.beard, spec.beard, 0.22, 11], [f.extra.fur, spec.fur, 0.3, 13]].filter((q) => q[0]).map(([g, q, alpha, size]) => ({ list: g.scalp, colour: g.where ? q.under || "#8a5a26" : q.colour || "#1a120e", alpha, size, fill: g.where }));
  f.add("body", parts.body, skinMaterial(await skinPicture(person, { ...spec.skin, shades }), spec.skin));
  f.add("eyes", parts.eyes, await eyeMaterial(spec.eyes || "darkbrown")); f.add("cornea", parts.eyes, corneaMaterial());
  const mouth = async (part, colour, rough) => new THREE.MeshStandardMaterial({ map: await picture(part.material.diffuse), color: colour, roughness: rough, alphaTest: 0.3 });
  { // The lower teeth hang on the jaw: they go down with the chin when the mouth opens, and stay behind the lip when it is shut
    const { body, teeth } = parts, h = headOf(person), low = FACE_NAMES.indexOf("open"), F = body.faces[low]; let down = 0, back = 0; for (let i = 0; i < F.length; i += 3) if (F[i + 1] < down && Math.abs(body.position[i]) < 0.02) { down = F[i + 1]; back = F[i + 2]; } const T = teeth.position, up = Int32Array.from({ length: T.length / 3 }, (_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, first = new Map(); teeth.point.forEach((p, i) => (first.has(p) ? (up[root(i)] = root(first.get(p))) : first.set(p, i))); for (let i = 0; i < teeth.index.length; i += 3) { up[root(teeth.index[i])] = root(teeth.index[i + 1]); up[root(teeth.index[i + 1])] = root(teeth.index[i + 2]); }
    // Each tooth is a piece of its own; the gums are one. The upper teeth start higher, and between the rows lies the plane of the bite
    const pieces = new Map(); for (let i = 0; i < up.length; i++) { const r = root(i), q = pieces.get(r) || { n: 0, z: 0, a: 9, b: -9 }; q.n++; q.z += T[i * 3 + 2]; q.a = Math.min(q.a, T[i * 3 + 1]); q.b = Math.max(q.b, T[i * 3 + 1]); pieces.set(r, q); } const all = [...pieces.values()].filter((q) => q.n < 400).sort((p, q) => p.b - q.b); let cut = 0; for (let i = 1; i < all.length; i++) if (all[i].b - all[i - 1].b > (all[cut + 1]?.b ?? 0) - (all[cut]?.b ?? 0) || !cut) cut = i - 1; const line = all.map((q, i) => [q.z / q.n, i <= cut ? q.b : q.a]), mz = line.reduce((s, p) => s + p[0], 0) / line.length, my = line.reduce((s, p) => s + p[1], 0) / line.length, k = line.reduce((s, p) => s + (p[0] - mz) * (p[1] - my), 0) / (line.reduce((s, p) => s + (p[0] - mz) ** 2, 0) || 1), under = new Set(all.slice(0, cut + 1)), lower = (i) => { const q = pieces.get(root(i / 3)); return q.n < 400 ? under.has(q) : T[i + 1] < my + k * (T[i + 2] - mz); }, low3 = Uint8Array.from({ length: T.length / 3 }, (_, i) => lower(i * 3));
    for (const [p, all] of [[teeth, false], [parts.tongue, true]]) { p.faces ||= FACE_NAMES.map(() => new Float32Array(p.position.length)); for (let i = 0; i < p.position.length; i += 3) if (all || low3[i / 3]) { p.faces[low][i] = 0; p.faces[low][i + 1] = down; p.faces[low][i + 2] = back; p.position[i + 1] -= all ? 0.0095 : 0.004; p.position[i + 2] -= all ? 0.012 : 0.003; } else p.position[i + 1] -= 0.0035; } }
  for (let i = 0; i < parts.tongue.position.length; i += 3) { parts.tongue.position[i + 1] -= 0.0045; parts.tongue.position[i + 2] -= 0.006; }
  f.add("teeth", parts.teeth, await mouth(parts.teeth, "#b4a896", 0.45)); f.add("tongue", parts.tongue, await mouth(parts.tongue, "#6a302e", 0.8));
  const strands = async (part, colour, cut) => hairMaterial(await picture(part.material.dye || part.material.diffuse), colour, cut);
  if (parts.brows) f.add("brows", parts.brows, await strands(parts.brows, spec.browColour || spec.hairColour || "#17110e", 0.35));
  if (parts.lashes) f.add("lashes", parts.lashes, await strands(parts.lashes, "#0c0808", 0.3));
  if (parts.hair) f.add("hair", parts.hair, await strands(parts.hair, spec.hairColour || "#17110e", 0.42));
  for (const n of ["eyes", "cornea", "teeth", "tongue", "brows", "lashes"]) if (f.bent[n]) f.bent[n].mesh.castShadow = false;
  if (spec.tail) f.more("tail", new Tail(spec.tail === true ? {} : spec.tail)); f.more("tears", new Tears(f));
  f.reset(); f.solve(); f.update(); return f;
};
