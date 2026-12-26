// Actions that a recipe designs itself: `actions`. A few poses, and the figure moves smoothly from one to the next. Every figure can do them, in 2D and in 3D.
import { clamp, ease, lerp } from "./stage.js";
import { setMoves } from "./cast.js";
import { idOf } from "./design.js";

/** What a pose can set, with its limits. Hands: x is away from the body, y is from -0.95 (above the head) to 0.5 (hanging down). up is in points, and a person is 285 high. */
const RANGE = { lean: [-0.8, 0.8], up: [-40, 400], squash: [0.6, 1.3], sit: [0, 1.25], roll: [-1, 1], turn: [-0.5, 0.5], open: [0, 1], lid: [0, 1], smile: [-1, 1], brow: [-1, 1] }, PAIRS = { left: [-1.1, 0.6, -0.95, 0.5], right: [-0.6, 1.1, -0.95, 0.5], look: [-1, 1, -1, 1] };
export const POSE = [...Object.keys(PAIRS), ...Object.keys(RANGE)];
const REST = { left: [-0.62, 0.3], right: [0.62, 0.3], look: [0, 0], lean: 0, up: 0, squash: 1, sit: 0, roll: 0, turn: 0, open: 0, lid: 0, smile: 0.6, brow: 0 };
const num = (v, a, b, other) => (Number.isFinite(+v) && v !== null && v !== "" ? clamp(+v, a, b) : other), word = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, n), rows = (v) => (Array.isArray(v) ? v : []);

/** { actions, notes }: the film's own actions, safe to draw. props: the names of all things that the film can use. */
export const cleanMoves = (input, props = []) => {
  const actions = {}, notes = [];
  for (const [name, o] of (Array.isArray(input) ? input.map((v) => [v?.id, v]) : Object.entries(input && typeof input === "object" ? input : {})).slice(0, 12)) {
    const id = idOf(name), given = rows(o?.poses).filter((v) => v && typeof v === "object").slice(0, 8), poses = given.map((v, i) => {
      const out = { at: num(v.at, 0, 1, given.length > 1 ? i / given.length : 0) }; for (const [k, [a, b, c, d]] of Object.entries(PAIRS)) if (Array.isArray(v[k]) && Number.isFinite(+v[k][0]) && Number.isFinite(+v[k][1])) out[k] = [num(v[k][0], a, b), num(v[k][1], c, d)]; for (const [k, [a, b]] of Object.entries(RANGE)) { const n = num(v[k], a, b); if (n !== undefined) out[k] = n; } return out; }).sort((a, b) => a.at - b.at);
    if (!id || !poses.some((v) => Object.keys(v).length > 1)) { notes.push("an action of the film's own could not be used, so it was left out"); continue; }
    const beside = rows(o.beside).slice(0, 4).filter((v) => v && props.includes(v.what)).map((v) => ({ what: v.what, size: num(v.size, 5, 200, 40), path: rows(v.path).filter((p) => Array.isArray(p) && Number.isFinite(+p[0]) && Number.isFinite(+p[1])).slice(0, 8).map((p) => [num(p[0], -600, 600), num(p[1], -40, 900)]), ...(num(v.turn, -720, 720, 0) && { turn: num(v.turn, -720, 720) }), ...(v.behind && { behind: true }) })).filter((v) => v.path.length);
    actions[id] = { label: word(o.label, 40) || word(name, 40), seconds: num(o.seconds, 0.3, 12, 1.6), ...(o.once && { once: true }), ...(num(o.step, 0, 4, 0) && { step: num(o.step, 0, 4) }), ...(props.includes(o.holds) && { holds: o.holds }), ...(o.both && { both: true }), poses, ...(beside.length && { beside }) };
  }
  return { actions, notes };
};

/** How far the action is at second t: from 0 to 1, and again unless it happens once. */
const phase = (def, t) => (def.once ? clamp(t / def.seconds) : (((t / def.seconds) % 1) + 1) % 1);
/** The value between two poses. A pose that does not name a part leaves it to its neighbours. */
const between = (def, key, u) => {
  const list = def.poses.filter((v) => v[key] !== undefined); if (!list.length) return undefined; if (list.length === 1) return list[0][key];
  let i = list.findLastIndex((v) => v.at <= u); let a, b, k; if (def.once) { if (i < 0) return list[0][key]; if (i === list.length - 1) return list[i][key]; [a, b] = [list[i], list[i + 1]]; k = (u - a.at) / Math.max(1e-4, b.at - a.at); } else { a = list[(i + list.length) % list.length]; b = list[(i + 1) % list.length]; const long = (b.at - a.at + 1) % 1 || 1, gone = (u - a.at + 1) % 1; k = clamp(gone / long); }
  k = ease.sine(k); return Array.isArray(a[key]) ? a[key].map((v, n) => lerp(v, b[key][n], k)) : lerp(a[key], b[key], k);
};
const poser = (def) => (t) => {
  const u = phase(def, t), out = {}; for (const key of POSE) { const v = between(def, key, u); if (v !== undefined) out[key] = v; } const start = def.once ? ease.sine(clamp(t / 0.25)) : 1; if (start < 1) for (const key of Object.keys(out)) out[key] = Array.isArray(out[key]) ? out[key].map((v, n) => lerp(REST[key][n], v, start)) : lerp(REST[key], out[key], start);
  out.y = -(out.up || 0); delete out.up; if (def.step) out.step = t * def.step; if (def.holds) out.prop = def.holds; if (def.both) out.both = 1; return out;
};
/** Where a thing beside the figure is: a smooth way through its points. The same thing more than once is spread over the way. */
const besideAt = (def, i, t) => {
  const v = def.beside[i], same = def.beside.filter((q) => q.what === v.what && JSON.stringify(q.path) === JSON.stringify(v.path)), mine = same.indexOf(v) / same.length, p = v.path, n = p.length; let u = phase(def, t); if (!def.once) u = (u + mine) % 1; const spin = ((v.turn || 0) * Math.PI) / 180 * (def.once ? u : t / def.seconds); if (n === 1) return { x: p[0][0], y: p[0][1], turn: spin };
  const f = u * (def.once ? n - 1 : n), at = Math.min(Math.floor(f), def.once ? n - 2 : n - 1), k = f - at, q = (j) => (def.once ? p[clamp(at + j, 0, n - 1)] : p[(at + j + n) % n]), [a, b, c, d] = [q(-1), q(0), q(1), q(2)], round = (m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * k + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * k * k + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * k * k * k); return { x: round(0), y: round(1), turn: spin };
};
const ready = new WeakMap();
/** From now on, the names of this film's own actions mean its own. */
export const useMoves = (film) => { let v = ready.get(film); if (!v) { v = Object.fromEntries(Object.entries(film.actions || {}).map(([id, def]) => [id, poser(def)])); ready.set(film, v); } setMoves(v); };
/** The things that move beside a figure: [{ what, x, y, size, turn, behind }], with x and y from its feet. */
export const beside = (film, action, t) => (film.actions?.[action]?.beside || []).map((v, i) => ({ what: v.what, size: v.size, behind: !!v.behind, ...besideAt(film.actions[action], i, t) }));
