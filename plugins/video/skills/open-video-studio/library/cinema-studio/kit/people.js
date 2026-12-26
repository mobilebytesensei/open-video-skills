// People from the MakeHuman data (CC0): a body from a description, with eyes, teeth, brows, lashes, a skeleton and a face that can move.
// Lengths are metres. A person stands on y 0 and looks to +z. Works in Node and in the browser, and knows nothing about drawing.

const TYPES = { Float32Array, Uint32Array, Uint16Array, Int16Array, Uint8Array };
const gunzip = async (bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());

/** One pack file: a line of JSON, then its arrays of numbers. */
const unpack = async (bytes) => {
  const b = await gunzip(bytes), size = new DataView(b.buffer).getUint32(4, true), head = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + size))), start = Math.ceil((8 + size) / 4) * 4;
  return { meta: head.meta, ...Object.fromEntries(head.arrays.map((a) => { const T = TYPES[a.type]; return [a.name, new T(b.buffer.slice(start + a.offset, start + a.offset + a.length * T.BYTES_PER_ELEMENT))]; })) };
};

/** read(path) gives the bytes of a file of the people data. */
export const openPeople = async (read) => {
  const [base, targets] = await Promise.all([read("base.pack").then(unpack), read("targets.pack").then(unpack)]), proxies = new Map();
  // The shapes are stored as steps from one vertex to the next
  const whole = (lo, hi) => { const out = new Int16Array(lo.length); for (let i = 0; i < lo.length; i++) out[i] = lo[i] | (hi[i] << 8); return out; };
  const steps = [whole(targets.xlo, targets.xhi), whole(targets.ylo, targets.yhi), whole(targets.zlo, targets.zhi)];
  const cache = new Map();
  const shape = (name) => {
    if (cache.has(name)) return cache.get(name);
    const row = targets.meta.targets[name]; if (!row) throw new Error(`There is no shape ${name}`);
    const [from, count, scale] = row, at = new Uint16Array(count), move = new Float32Array(count * 3); let v = 0, x = 0, y = 0, z = 0;
    for (let i = 0; i < count; i++) { v = (v + targets.idx[from + i]) & 65535; x = ((x + steps[0][from + i]) << 16) >> 16; y = ((y + steps[1][from + i]) << 16) >> 16; z = ((z + steps[2][from + i]) << 16) >> 16; at[i] = v; move[i * 3] = x * scale; move[i * 3 + 1] = y * scale; move[i * 3 + 2] = z * scale; }
    const out = { at, move }; cache.set(name, out); return out;
  };
  const proxy = async (name) => { if (!proxies.has(name)) proxies.set(name, read(`proxies/${name}.pack`).then(unpack)); return proxies.get(name); };
  return { base, shape, proxy, has: (name) => !!targets.meta.targets[name], names: Object.keys(targets.meta.targets) };
};

// ---- The body from a description ----
const share = (v, low, mid, high) => (v < 0.5 ? { [low]: 1 - v * 2, [mid]: v * 2 } : { [mid]: 2 - v * 2, [high]: v * 2 - 1 });
const each = (...lists) => lists.reduce((all, list) => all.flatMap(([names, w]) => Object.entries(list).filter(([, v]) => v > 0.001).map(([n, v]) => [[...names, n], w * v])), [[[], 1]]);

/** Every shape of a body with its weight. All numbers go from 0 to 1; `shapes` holds details from -1 to 1, such as "nose/nose-hump": 0.3. */
const weightsOf = (people, d) => {
  const out = new Map(), add = (name, w) => { if (Math.abs(w) > 0.001 && people.has(name)) out.set(name, (out.get(name) || 0) + w); };
  const { male = 1, age = 0.5, muscle = 0.5, weight = 0.5, height = 0.5, ideal = 0.7, bust = 0.5, firm = 0.6, from = { caucasian: 0.6, asian: 0.3, african: 0.1 }, shapes = {} } = d;
  const G = { male, female: 1 - male }, A = age >= 0.5 ? { young: 2 - age * 2, old: age * 2 - 1 } : { child: 1 - (age - 0.1875) * 3.2, young: (age - 0.1875) * 3.2 };
  const M = share(muscle, "minmuscle", "averagemuscle", "maxmuscle"), W = share(weight, "minweight", "averageweight", "maxweight"), all = Object.values(from).reduce((a, b) => a + b, 0);
  for (const [[e, g, a], w] of each(from, G, A)) add(`macrodetails/${e}-${g}-${a}`, w / all);
  for (const [[g, a, m, k], w] of each(G, A, M, W)) {
    add(`macrodetails/universal-${g}-${a}-${m}-${k}`, w);
    add(`macrodetails/height/${g}-${a}-${m}-${k}-${height > 0.5 ? "max" : "min"}height`, w * Math.abs(height * 2 - 1));
    add(`macrodetails/proportions/${g}-${a}-${m}-${k}-${ideal > 0.5 ? "ideal" : "uncommon"}proportions`, w * Math.abs(ideal * 2 - 1));
    if (g === "female") for (const [[c, f], q] of each(share(bust, "mincup", "averagecup", "maxcup"), share(firm, "minfirmness", "averagefirmness", "maxfirmness"))) add(`breast/${g}-${a}-${m}-${k}-${c}-${f}`, w * q);
  }
  const ENDS = [["decr", "incr"], ["down", "up"], ["in", "out"], ["concave", "convex"], ["compress", "uncompress"], ["backward", "forward"], ["pointed", "triangle"]];
  for (const [name, v] of Object.entries(shapes)) {
    const [group, rest] = name.split("/"), kinds = people.has(`${group}/${rest}-incr`) || people.has(`${group}/${rest}-up`) || people.has(`${group}/${rest}-out`) || people.has(`${group}/${rest}-convex`) || people.has(`${group}/${rest}-forward`) || people.has(`${group}/${rest}`) || people.has(`${group}/${rest}-uncompress`) ? [rest] : [`l-${rest}`, `r-${rest}`]; let found = false;
    for (const k of kinds) { if (people.has(`${group}/${k}`)) { add(`${group}/${k}`, v); found = true; } else for (const [low, high] of ENDS) if (people.has(`${group}/${k}-${high}`) || people.has(`${group}/${k}-${low}`)) { add(`${group}/${k}-${v < 0 ? low : high}`, Math.abs(v)); found = true; break; } }
    if (!found) throw new Error(`There is no detail ${name}`);
  }
  return out;
};

// ---- The face: names for what a director asks, made of the muscles in the data ----
const U = (n, w = 1) => [n, w];
export const FACE = {
  blinkL: [U("eye-left-closure")], blinkR: [U("eye-right-closure")], wideL: [U("eye-left-opened-up")], wideR: [U("eye-right-opened-up")], squintL: [U("eye-left-slit")], squintR: [U("eye-right-slit")],
  browDownL: [U("eyebrows-left-down")], browDownR: [U("eyebrows-right-down")], browInL: [U("eyebrows-left-inner-up")], browInR: [U("eyebrows-right-inner-up")], browOutL: [U("eyebrows-left-extern-up")], browOutR: [U("eyebrows-right-extern-up")], browUpL: [U("eyebrows-left-up")], browUpR: [U("eyebrows-right-up")],
  smile: [U("mouth-corner-puller")], frown: [U("mouth-depression")], sob: [U("mouth-depression-retraction")], stretch: [U("mouth-retraction")], press: [U("mouth-compression")], pucker: [U("mouth-pursing")], funnel: [U("mouth-protusion")], open: [U("mouth-open")], part: [U("mouth-parling")], teeth: [U("mouth-upward-retraction")], chinUp: [U("mouth-elevation")], rollOut: [U("mouth-eversion")],
  flare: [U("nose-left-dilatation"), U("nose-right-dilatation")], sneerL: [U("nose-left-elevation")], sneerR: [U("nose-right-elevation")], neck: [U("neck-platysma")],
};
export const FACE_NAMES = Object.keys(FACE);

// ---- The skeleton: the 163 bones of the data, joined into the ones that act ----
const BONES = [["hips", null, ["root"], "root____tail"], ["spine1", "hips", ["spine05"]], ["spine2", "spine1", ["spine04", "spine03"]], ["chest", "spine2", ["spine02", "spine01"]], ["neck1", "chest", ["neck01"]], ["neck2", "neck1", ["neck02", "neck03"]], ["head", "neck2", ["head"]]];
for (const [s, S] of [["L", ".L"], ["R", ".R"]]) {
  BONES.push([`eye${s}`, "head", [`eye${S}`]], [`clavicle${s}`, "chest", [`clavicle${S}`]], [`shoulder${s}`, `clavicle${s}`, [`shoulder01${S}`]], [`arm${s}`, `shoulder${s}`, [`upperarm01${S}`]], [`armTwist${s}`, `arm${s}`, [`upperarm02${S}`]], [`fore${s}`, `arm${s}`, [`lowerarm01${S}`]], [`foreTwist${s}`, `fore${s}`, [`lowerarm02${S}`]], [`hand${s}`, `fore${s}`, [`wrist${S}`]]);
  for (let f = 1; f <= 5; f++) for (let j = 1; j <= 3; j++) BONES.push([`f${f}${j}${s}`, j > 1 ? `f${f}${j - 1}${s}` : `hand${s}`, [`finger${f}-${j}${S}`]]);
  BONES.push([`thigh${s}`, "hips", [`upperleg01${S}`]], [`thighTwist${s}`, `thigh${s}`, [`upperleg02${S}`]], [`shin${s}`, `thigh${s}`, [`lowerleg01${S}`]], [`shinTwist${s}`, `shin${s}`, [`lowerleg02${S}`]], [`foot${s}`, `shin${s}`, [`foot${S}`]], [`toe${s}`, `foot${s}`, [`toe1-1${S}`]]);
}
export const BONE_NAMES = BONES.map((b) => b[0]);

/** Which acting bone takes the weight of each bone of the data. */
const takers = (bones) => {
  const own = new Map(BONES.flatMap(([, , list], i) => list.map((n) => [n, i]))), up = new Map(bones.map((b) => [b.name, b.parent]));
  return bones.map((b) => { let n = b.name; if (/^pelvis/.test(n)) return 0; if (/^breast/.test(n)) return BONE_NAMES.indexOf("chest"); if (/^metacarpal/.test(n)) return BONE_NAMES.indexOf(`hand${n.at(-1)}`); if (/^toe/.test(n)) return BONE_NAMES.indexOf(`toe${n.at(-1)}`); while (n && !own.has(n)) n = up.get(n); return own.get(n) ?? 0; });
};

// ---- Small tools for meshes ----
/** One vertex for each pair of a point and a place on the picture. faces: quads, a triangle repeats its first corner. */
const weld = (faceVerts, faceUVs, uvs, keep) => {
  const seen = new Map(), point = [], uv = [], index = [], stay = keep || (() => true);
  const id = (v, t) => { const key = v * 100000 + t; let i = seen.get(key); if (i === undefined) { i = point.length; seen.set(key, i); point.push(v); uv.push(uvs[t * 2], uvs[t * 2 + 1]); } return i; };
  for (let f = 0; f < faceVerts.length; f += 4) { if (!stay(faceVerts, f)) continue; const q = [0, 1, 2, 3].map((j) => id(faceVerts[f + j], faceUVs[f + j])); index.push(q[0], q[1], q[2]); if (faceVerts[f + 3] !== faceVerts[f] && faceVerts[f + 3] !== faceVerts[f + 2]) index.push(q[0], q[2], q[3]); }
  return { point: Uint32Array.from(point), uv: Float32Array.from(uv), index: Uint32Array.from(index) };
};
/** Smooth directions, shared across the seams of the picture. */
export const normalsOf = (P, index, point) => {
  const n = new Float64Array(P.length), out = new Float32Array(point.length * 3);
  for (let i = 0; i < index.length; i += 3) { const [a, b, c] = [point[index[i]] * 3, point[index[i + 1]] * 3, point[index[i + 2]] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { n[q] += x; n[q + 1] += y; n[q + 2] += z; } }
  point.forEach((v, i) => { const [x, y, z] = [n[v * 3], n[v * 3 + 1], n[v * 3 + 2]], l = Math.hypot(x, y, z) || 1; out[i * 3] = x / l; out[i * 3 + 1] = y / l; out[i * 3 + 2] = z / l; }); return out;
};
const take = (P, point, size = 3) => { const out = new P.constructor(point.length * size); point.forEach((v, i) => { for (let j = 0; j < size; j++) out[i * size + j] = P[v * size + j]; }); return out; };
const best4 = (list) => { const t = [...list].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = t.reduce((a, b) => a + b[1], 0) || 1; while (t.length < 4) t.push([0, 0]); return t.map(([b, w]) => [b, w / sum]); };

/**
 * Build a person. Gives `parts` (meshes with skin weights and face shapes), `bones` (name, parent, place) and `P`, the points of the whole
 * base mesh, so that clothes can be cut to this body.
 *   describe: { male, age, muscle, weight, height, ideal, from, shapes, tall }   tall: metres from heel to crown
 *   parts wanted: { brows: "eyebrow001", lashes: "eyelashes01", hair: "long01", teeth: "teeth_base" }
 */
export const buildPerson = async (people, d, wanted = {}) => {
  const { base } = people, count = base.meta.vertexCount, P = Float32Array.from(base.positions);
  for (const [name, w] of weightsOf(people, d)) { const { at, move } = people.shape(name); for (let i = 0; i < at.length; i++) for (let j = 0; j < 3; j++) P[at[i] * 3 + j] += move[i * 3 + j] * w; }
  // Only the skin counts for the height: the data also has points that help clothes and joints
  const skin = new Uint8Array(count); base.faceVerts.forEach((v) => (skin[v] = 1)); let low = 1e9, high = -1e9; for (let v = 0; v < count; v++) if (skin[v]) { low = Math.min(low, P[v * 3 + 1]); high = Math.max(high, P[v * 3 + 1]); }
  const S = d.tall ? d.tall / (high - low) : 0.1; for (let v = 0; v < count; v++) { P[v * 3] *= S; P[v * 3 + 1] = (P[v * 3 + 1] - low) * S; P[v * 3 + 2] *= S; }

  const joint = (name) => { const list = base.meta.joints[name], c = [0, 0, 0]; if (!list) throw new Error(`no joint ${name}`); for (const v of list) for (let j = 0; j < 3; j++) c[j] += P[v * 3 + j] / list.length; return c; };
  const data = new Map(base.meta.bones.map((b) => [b.name, b])), bones = BONES.map(([name, parent, list, at]) => ({ name, parent: parent ? BONE_NAMES.indexOf(parent) : -1, at: joint(at || data.get(list[0]).head), tail: joint(data.get(list.at(-1)).tail) }));
  const to = takers(base.meta.bones), weights = Array.from({ length: count }, (_, v) => { const m = new Map(); for (let i = base.wOff[v]; i < base.wOff[v + 1]; i++) { const b = to[base.wBone[i]]; m.set(b, (m.get(b) || 0) + base.wVal[i]); } return m; });

  // Face shapes: how far each point moves
  const mix = d.from || { caucasian: 0.6, asian: 0.3, african: 0.1 }, all = Object.values(mix).reduce((a, b) => a + b, 0), faces = FACE_NAMES.map((name) => { const out = new Float32Array(count * 3); for (const [unit, w] of FACE[name]) for (const [e, q] of Object.entries(mix)) { if (!q) continue; const { at, move } = people.shape(`expression/units/${e}/${unit}`); for (let i = 0; i < at.length; i++) for (let j = 0; j < 3; j++) out[at[i] * 3 + j] += move[i * 3 + j] * w * q / all * S; } return out; });

  const skinOf = (sets) => { const bone = new Uint8Array(sets.length * 4), w = new Float32Array(sets.length * 4); sets.forEach((m, i) => best4(m).forEach(([b, q], j) => { bone[i * 4 + j] = b; w[i * 4 + j] = q; })); return { bone, weight: w }; };
  const body = weld(base.faceVerts, base.faceUVs, base.uvs);
  const parts = { body: { ...body, position: take(P, body.point), normal: normalsOf(P, body.index, body.point), ...skinOf([...body.point].map((v) => weights[v])), region: take(base.regions, body.point, 1), faces: faces.map((f) => take(f, body.point)) } };

  /** A mesh of the data that follows this body: eyes, teeth, brows, lashes, hair. */
  const fit = async (file, { rigid, still } = {}) => {
    const q = await people.proxy(file), n = q.meta.vertexCount, X = new Float32Array(n * 3), k = q.meta.scale.map((s, j) => (s ? Math.abs(P[s[0] * 3 + j] - P[s[1] * 3 + j]) / s[2] : S));
    const blend = (F, into, offset) => { for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { let v = offset ? q.offsets[i * 3 + j] * k[j] : 0; for (let r = 0; r < 3; r++) v += q.weights[i * 3 + r] * F[q.refs[i * 3 + r] * 3 + j]; into[i * 3 + j] = v; } return into; };
    blend(P, X, true); const w = weld(q.faceVerts, q.faceUVs, q.uvs);
    const sets = Array.from({ length: n }, (_, i) => { if (rigid) return new Map([[BONE_NAMES.indexOf(rigid(X[i * 3])), 1]]); const m = new Map(); for (let r = 0; r < 3; r++) for (const [b, v] of weights[q.refs[i * 3 + r]]) m.set(b, (m.get(b) || 0) + v * Math.max(0, q.weights[i * 3 + r])); return m; });
    return { ...w, position: take(X, w.point), normal: normalsOf(X, w.index, w.point), ...skinOf([...w.point].map((v) => sets[v])), faces: still ? null : faces.map((f) => take(blend(f, new Float32Array(n * 3)), w.point)), material: q.meta.material };
  };
  parts.eyes = await fit("eyes_high-poly", { rigid: (x) => (x > 0 ? "eyeL" : "eyeR"), still: true });
  parts.teeth = await fit(`teeth_${wanted.teeth || "teeth_base"}`); parts.tongue = await fit("tongue_tongue01");
  if (wanted.brows !== null) parts.brows = await fit(`eyebrows_${wanted.brows || "eyebrow001"}`);
  if (wanted.lashes !== null) parts.lashes = await fit(`eyelashes_${wanted.lashes || "eyelashes01"}`);
  if (wanted.hair) parts.hair = await fit(`hair_${wanted.hair}`, { still: true });
  return { parts, bones, P, weights, faces, base, height: (high - low) * S, scale: S };
};
