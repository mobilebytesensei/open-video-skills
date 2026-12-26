// Dresses a figure from a short description, so that a character is a few lines of data.
import * as THREE from "three"; import { fabric, pathOf, skirt, strip } from "./cloth.js"; import { clamp, Field, mix, smooth } from "./field.js"; import { Arms, Heads } from "./beings.js"; import { BONE_NAMES } from "./people.js"; import { crown, tusks, Forge, hide, JEWELS, shell, shellMaterial, wearMaterials } from "./wear.js";
const V = (...a) => new THREE.Vector3(...a);

/** Measures of a resting body that clothes are cut to. */
export const measure = (person) => {
  const at = (n) => V(...person.bones[BONE_NAMES.indexOf(n)].at), hips = at("hips"), chest = at("chest"), neck = at("neck1"), arm = { L: at("armL"), R: at("armR") }, fore = { L: at("foreL"), R: at("foreR") }, k = person.height / 1.75;
  /** How far down the upper arm a point is, in metres; below 0 it is on the trunk. */
  const sleeve = (x, y, z) => { const s = x > 0 ? "L" : "R", d = fore[s].clone().sub(arm[s]).normalize(); return (x - arm[s].x) * d.x + (y - arm[s].y) * d.y + (z - arm[s].z) * d.z; };
  return { hips, chest, neck, arm, fore, k, sleeve, shoulder: arm.L.x };
};
/** Where a garment covers the body, in metres to its edge. */
export const CUTS = {
  /** A short blouse: low to the ribs, an open neck, and sleeves to the middle of the upper arm. */
  blouse: (m, { sleeve = 0.17, low = 0.17, neck = 0.1 } = {}) => (x, y, z) => { const t = m.sleeve(x, y, z), body = Math.min(m.neck.y + 0.035 * m.k - y, y - (m.chest.y - low * m.k), Math.hypot(x * 0.85, y - m.neck.y - 0.02, (z - m.neck.z) * 0.55) - neck * m.k); return t > 0 && Math.abs(x) > m.shoulder * 0.9 ? Math.min(sleeve * m.k - t, body + 0.2) : body; },
  /** A breastplate that ends at the waist, without arms. */
  plate: (m) => (x, y, z) => { const t = m.sleeve(x, y, z); return Math.min(m.neck.y + 0.03 * m.k - y, y - (m.hips.y + 0.08 * m.k), Math.hypot(x, y - m.neck.y - 0.02, (z - m.neck.z) * 0.6) - 0.095 * m.k, Math.max(mix(0.1, -0.038 - t, smooth(0.45, 0.62, Math.abs(x) / m.shoulder)), Math.min(m.arm.L.y - 0.07 * m.k - y - 0.6 * Math.max(0, Math.abs(x) - m.shoulder * 0.62), m.shoulder * 1.02 - Math.abs(x)))); },
  belt: (m, { from = 0.035, to = 0.105 } = {}) => (x, y) => (Math.abs(x) > m.shoulder * 1.25 ? -1 : Math.min(y - (m.hips.y + from * m.k), m.hips.y + to * m.k - y)),
  /** What always stays covered, whatever the costume is. */
  modest: (m, woman) => (x, y) => (Math.abs(x) > m.shoulder * 1.4 ? -1 : woman ? Math.min(y - (m.hips.y - 0.28 * m.k), m.chest.y + 0.16 * m.k - y) : Math.min(y - (m.hips.y - 0.3 * m.k), m.hips.y + 0.06 * m.k - y)),
};

/** Ways to lay a strip of cloth. Each gives { path, pin }. */
const DRAPES = {
  /** A shawl behind the neck, with both ends falling in front. */
  shawl: (m, person, { long = 0.62, wide = 0.17 } = {}) => { const { neck, k, shoulder: s } = m, y = neck.y; return { path: pathOf([[0, s * 0.72, y - long * k - 0.12, 0.2, wide], [0.2, s * 0.66, y - 0.3 * k, 0.24, wide], [0.36, s * 0.62, y - 0.02, 0.06, wide], [0.43, s * 0.45, y + 0.02, -0.07, wide * 0.9], [0.5, 0, y + 0.0, -0.12, wide * 0.85], [0.57, -s * 0.45, y + 0.02, -0.07, wide * 0.9], [0.64, -s * 0.62, y - 0.02, 0.06, wide], [0.8, -s * 0.66, y - 0.3 * k, 0.24, wide], [1, -s * 0.72, y - long * k - 0.12, 0.2, wide]]), pin: (t, a) => (Math.abs(t - 0.5) < 0.12 ? 0.9 : Math.abs(t - 0.5) < 0.17 ? 0.35 : 0) }; },
  /** One end over the left shoulder, across the chest to the right hip, and the other end free behind. */
  across: (m, person, { long = 0.75, wide = 0.15 } = {}) => { const { neck, hips, k, shoulder: s } = m; return { path: pathOf([[0, -s * 0.55, hips.y + 0.1 * k, 0.17, wide], [0.14, -s * 0.2, hips.y + 0.25 * k, 0.22, wide], [0.28, s * 0.25, neck.y - 0.15 * k, 0.2, wide], [0.39, s * 0.6, neck.y - 0.005, 0.05, wide], [0.47, s * 0.62, neck.y - 0.03, -0.1, wide], [0.7, s * 0.6, neck.y - 0.35 * k, -0.2, wide], [1, s * 0.62, neck.y - long * k - 0.1, -0.19, wide * 1.1]]), pin: (t) => (t < 0.42 ? 1 : t < 0.48 ? 0.8 : 0) }; },
  /** The end of a sari: from the left hip round to the right, up over the chest and the left shoulder, and long down the back. */
  sari: (m, person, { long = 0.95, wide = 0.3 } = {}) => { const { neck, hips, chest, k, shoulder: s } = m; return { path: pathOf([[0, -s * 0.95, hips.y + 0.075 * k, 0.05, 0.13], [0.1, -s * 0.5, hips.y + 0.13 * k, 0.17, 0.2], [0.22, -s * 0.05, chest.y - 0.02 * k, 0.22, wide], [0.33, s * 0.34, chest.y + 0.15 * k, 0.2, wide * 0.92], [0.43, s * 0.66, neck.y - 0.012, 0.03, wide * 0.55], [0.5, s * 0.66, neck.y - 0.05, -0.1, wide * 0.6], [0.72, s * 0.55, neck.y - 0.45 * k, -0.2, wide * 0.95], [1, s * 0.5, neck.y - long * k - 0.05, -0.2, wide * 1.25]]), pin: (t) => (t < 0.45 ? 1 : t < 0.49 ? 0.85 : 0) }; },
  /** Over the back of the head, falling on both shoulders. */
  veil: (m, person, { long = 0.75, wide = 0.62 } = {}) => { const { neck, k } = m, top = person.height; return { path: pathOf([[0, 0, top - 0.004, 0.045, wide * 0.36], [0.14, 0, top + 0.03, -0.03, wide * 0.5], [0.3, 0, top - 0.09, -0.15, wide * 0.72], [0.48, 0, neck.y - 0.03, -0.17, wide], [1, 0, neck.y - long * k, -0.24, wide * 1.15]], () => V(1, 0, 0)), pin: (t) => (t < 0.22 ? 1 : t < 0.3 ? 0.6 : 0) }; },
  /** A cape from both shoulders. */
  cape: (m, person, { long = 1.15, wide = 0.42 } = {}) => { const { neck, k } = m; return { path: pathOf([[0, 0, neck.y + 0.012, -0.1, wide * 0.78], [0.1, 0, neck.y - 0.06, -0.15, wide * 0.95], [1, 0, neck.y - long * k, -0.3, wide * 1.7]], () => V(1, 0, 0)), pin: (t) => (t < 0.06 ? 1 : 0) }; },
  /** A sash that falls from the belt in front. */
  sash: (m, person, { long = 0.6, wide = 0.12, x = 0 } = {}) => { const { hips, k } = m; return { path: pathOf([[0, x, hips.y + 0.075 * k, 0.17, wide * 0.8], [0.3, x, hips.y - 0.12 * k, 0.22, wide], [1, x, hips.y - long * k, 0.24, wide * 1.25]], () => V(1, 0, 0)), pin: (t) => (t < 0.05 ? 1 : 0) }; },
};
const SIZE = { shawl: [8, 74], across: [9, 64], sari: [14, 70], veil: [24, 34], cape: [24, 34], sash: [8, 22] };

/**
 * wear: { low: { colour, border, to, ... }, blouse, plate, belt, drapes: [{ way, colour, ... }], jewels: ["haar", "armlets"], crown: { style }, gem, build(forge, measures) }
 */
export const dress = (figure, given = {}) => {
  // Nobody in these films is ever undressed, also when a costume forgets something
  const female = (figure.spec.body.male ?? 1) < 0.5, wear = { ...given, low: given.low || { colour: "#cdbfa6", kind: "cotton", border: "#8a5a30", edge: 0.03, to: female ? 0.9 : 0.6 }, blouse: given.blouse || (female && !given.plate ? {} : undefined) };
  const { person } = figure, m = measure(person), woman = (figure.spec.body.male ?? 1) < 0.5, forge = new Forge(person), cloths = (figure.cloths = []), rest = person.parts.body.position.slice(), covered = []; person.field = new Field(rest, person.parts.body.normal);
  // Jewels lie over a blouse or a breastplate, so they are measured a little further out
  const lift = wear.plate ? 0.012 : wear.blouse ? 0.005 : 0; if (lift) { const b = person.parts.body, cut = CUTS[wear.plate ? "plate" : "blouse"](m), P = rest.map((v, i) => { const o = i - (i % 3); return v + (cut(rest[o], rest[o + 1], rest[o + 2]) > -0.01 ? b.normal[i] * lift : 0); }); forge.body = { ...b, position: P }; forge.field = new Field(P, b.normal); }
  for (const j of wear.jewels || []) { const [name, size] = j.split(":"); if (!JEWELS[name]) throw new Error(`There is no jewel ${name}`); JEWELS[name](forge, size ? +size : undefined); } if (wear.crown) crown(forge, wear.crown); if (wear.tusks) tusks(forge, wear.tusks); if (wear.build) wear.build(forge, m);
  const mats = wearMaterials(wear.stones); for (const [kind, part] of Object.entries(forge.done())) figure.add(`wear-${kind}`, part, mats[kind] || wear.materials[kind]).mesh.castShadow = !/pearl|gem|thread/.test(kind);
  const lay = (name, cut, thick, material, trim, puff, soft) => { const part = shell(person, cut, thick, puff, soft), b = figure.add(name, part, shellMaterial(material, trim)); b.geometry.setAttribute("edge", new THREE.BufferAttribute(part.edge, 1)); };
  if (wear.blouse) { const { colour = "#8a1f2c", trim = "#d9a441", ...cut } = wear.blouse, f = CUTS.blouse(m, cut); lay("blouse", f, 0.004, new THREE.MeshPhysicalMaterial({ color: colour, roughness: 0.7, sheen: 0.25, sheenColor: new THREE.Color(colour).lerp(new THREE.Color("#fff"), 0.12) }), { trim }, undefined, 24); covered.push((x, y, z) => f(x, y, z) - 0.02); }
  if (wear.plate) { const { colour = "#c08a3a", trim = "#f0c860", metal = 0.9 } = wear.plate, f = CUTS.plate(m); lay("plate", f, 0.011, new THREE.MeshPhysicalMaterial({ color: colour, metalness: metal, roughness: 0.36, clearcoat: 0.3 }), { trim, hem: 0.014 }); covered.push((x, y, z) => f(x, y, z) - 0.025); }
  if (wear.low) { const { colour, border, second, kind, edge = 0.07, motif, folds = 11, ...cut } = wear.low; cloths.push(skirt(person, fabric({ colour, border, second, kind, edge, motif, folds }), cut)); const top = m.hips.y + (cut.from ?? 0.06) - 0.03, foot = mix(m.hips.y, 0.02, (cut.to ?? 0.9)) + 0.16; covered.push((x, y, z) => (Math.abs(x) > m.shoulder * 1.15 ? -1 : Math.min(top - y, y - foot))); }
  if (wear.belt) { const { colour = "#d9a441", metal = 1, trim = "#f0c860", ...cut } = wear.belt, f = CUTS.belt(m, cut); lay("belt", f, 0.02, new THREE.MeshStandardMaterial({ color: colour, metalness: metal, roughness: metal ? 0.33 : 0.75 }), { trim, hem: 0.009 }); }
  for (const d of wear.drapes || []) { const { way, colour, border, second, kind, edge = 0.05, side = 0.08, motif, heavy, gap, folds, ...o } = d, { path, pin } = DRAPES[way](m, person, o), [w, h] = SIZE[way]; const material = fabric({ colour, border, second, kind, edge, side: way === "veil" || way === "sari" || way === "cape" ? side * 0.6 : side, motif, folds: { sari: 7, veil: 9, cape: 10, sash: 4 }[way] ?? 5 }); if (d.sheer) Object.assign(material, { transparent: true, opacity: d.sheer, depthWrite: true }); cloths.push(Object.assign(strip(person, material, { path, pin, w, h, heavy: heavy ?? 1, gap: gap ?? (way === "veil" ? 0.02 : 0.013), folds: folds ?? (way === "sari" ? 0.009 : 0.007), waves: way === "sari" ? 4 : 3 }), { way })); }
  void woman; person.whole ||= person.parts.body.index; covered.forEach((f) => hide(person, f)); const { fur } = figure.extra; if (fur) fur.scalp.forEach(({ p }, i) => { if (covered.some((f) => f(p.x, p.y, p.z) > 0)) fur.long[i] = 0; }); // no fur comes through cloth
  // More heads and arms wear what the first ones wear
  const { heads, arms } = figure.spec; if (heads) figure.more("heads", new Heads(figure, heads === true ? {} : heads)); if (arms) figure.more("arms", new Arms(figure, arms === true ? {} : arms));
  figure.bent.body.geometry.setIndex(new THREE.BufferAttribute(person.parts.body.index, 1)); figure.bent.body.tri = figure.bent.body.soft = undefined; for (const c of cloths) figure.group.add(c.mesh); return figure;
};
/** The points of the body that cloth can lie on: not the fingers, and not the inside of the mouth. */
const touching = (person) => { const { bone, index } = person.parts.body, skip = new Set(BONE_NAMES.map((n, i) => (/^(f\d|eye|toe)/.test(n) ? i : -1))), seen = new Uint8Array(person.parts.body.position.length / 3), full = person.whole || index; for (const i of full) if (!skip.has(bone[i * 4])) seen[i] = 1; return Int32Array.from(seen.keys()).filter((i) => seen[i]); };
/** Let the cloth of a figure fall into place, or move on by dt. */
export const drape = (figure, dt, options = {}) => { if (!figure.cloths?.length) return; const b = figure.bent.body, field = new Field(b.P.array, b.N.array, { only: figure.touch ||= touching(figure.person) }); let below; for (const c of figure.cloths) { c.step(figure, field, dt, { ...options, below: c.way && c.way !== "veil" ? below : undefined }); c.show(); if (c.round && figure.cloths.length > 1) { const g = c.geometry.attributes, N = g.normal.array, P = g.position.array, h = figure.bone("hips").pos; let s = 0; for (let i = 0; i < N.length; i += 3) s += N[i] * (P[i] - h.x) + N[i + 2] * (P[i + 2] - h.z); below = new Field(P, s < 0 ? N.map((v) => -v) : N, { cell: 0.05 }); } } };
export { clamp, smooth };
