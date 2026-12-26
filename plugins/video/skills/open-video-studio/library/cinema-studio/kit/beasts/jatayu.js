// Jatayu, the old king of the vultures: huge, tired and brave. He stands, walks, flies, looks at you and speaks.
import * as THREE from "three"; import { clamp, dice, mix, noise, smooth } from "../field.js"; import { roots } from "../hair.js"; import { bindSkin, blinkAt, cloud, colourOf, fleshOf, Hide, hideMaterial, makeEye, Skeleton, skinOf, tone, V } from "./body.js"; import { bonesAt, featherMaterial, feathers } from "./feathers.js";
const TAU = Math.PI * 2, Q = () => new THREE.Quaternion();
const PRIMARY = 10, SECOND = 15, THIRD = 5, TAIL = 12, WING = PRIMARY + SECOND + THIRD;
const JOINTS = { armL: [0.14, 1.23, 0.05], foreL: [0.6, 1.24, -0.03], handL: [1.18, 1.25, 0.08], endL: [1.56, 1.25, 0.01] };
const TOES = [["toe1L", 0.55, 0.15], ["toe2L", 0.02, 0.18], ["toe3L", -0.5, 0.15], ["toe4L", Math.PI - 0.15, 0.1]];

/** The long feathers of a wing spread flat: where they start, where they point, and how they lie when the wing is shut. */
const PLUMES = (() => {
  const J = Object.fromEntries(Object.entries(JOINTS).map(([k, v]) => [k, V(...v)])), out = [], on = (a, b, u) => J[a].clone().lerp(J[b], u);
  for (let i = 0; i < PRIMARY; i++) { const u = i / (PRIMARY - 1), a = mix(0.16, 1.36, u ** 1.15); out.push({ joint: "handL", at: on("handL", "endL", u), d: V(Math.sin(a), 0, -Math.cos(a)), long: 0.72 + 0.4 * Math.sin(Math.PI * mix(0.18, 0.74, u)), wide: 0.15, set: V(-0.02 - 0.03 * u, -0.8, -0.59 - 0.02 * u), out: V(0.96, 0.05, -0.12), kind: 1, order: -i * 0.0022 - 0.02 }); }
  for (let i = 0; i < SECOND; i++) { const u = i / (SECOND - 1); out.push({ joint: "foreL", at: on("handL", "foreL", u * 0.98 + 0.02), d: V(mix(0.1, -0.06, u), 0, -1), long: mix(0.66, 0.6, u), wide: 0.15, set: V(mix(0, -0.1, u), -0.82, mix(-0.55, -0.62, u)), out: V(mix(0.95, 0.72, u), mix(0.1, 0.34, u), mix(-0.15, -0.5, u)), kind: 1, order: i * 0.0022 }); }
  for (let i = 0; i < THIRD; i++) { const u = i / (THIRD - 1); out.push({ joint: "armL", at: on("foreL", "armL", u * 0.8 + 0.1), d: V(-0.07 - 0.05 * u, 0, -1), long: mix(0.58, 0.44, u), wide: 0.16, set: V(-0.13, -0.8, -0.6), out: V(mix(0.62, 0.4, u), 0.45, mix(-0.6, -0.78, u)), kind: 1, order: 0.035 + i * 0.003 }); }
  return out;
})();
/** The turn that takes one direction and its upper side to another. */
const between = (d, n, d2, n2) => { const base = (a, b) => { const x = a.clone().normalize(), z = V().crossVectors(x, b).normalize(), y = V().crossVectors(z, x); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }; return base(d2, n2).multiply(base(d, n).invert()); };
const UP = V(0, 1, 0), SHUT = { armL: between(V(0.46, 0.01, -0.08), UP, V(0.16, -0.7, -0.68), V(0.85, 0.35, -0.4)), foreL: between(V(0.58, 0.01, 0.11), UP, V(0.07, 0.73, 0.68), V(0.95, 0.05, -0.2)), handL: between(V(0.38, 0, -0.07), UP, V(-0.02, -0.81, -0.58), V(0.97, 0.05, -0.12)) };
for (const p of PLUMES) p.shut = between(p.d, UP, p.set, p.out);

const COLOURS = { back: "#7a5f45", breast: "#a48a69", edge: "#c9b48e", wing: "#2b211a", cover: "#8c7253", under: "#a3927a", ruff: "#e2d8c4", down: "#ece6da", skin: "#8d7f7c", flush: "#a8746a", beak: "#a89c86", tip: "#3a332c", leg: "#8a8278" };

/** burnt: true gives the wings of Sampati, his elder brother, that the sun burnt: few long feathers are left, short and black at the ends. */
export const makeJatayu = ({ scale = 1, colours = {}, seed = 5, age = 1, feathered = 3400, burnt = false } = {}) => {
  const C = Object.fromEntries(Object.entries({ ...COLOURS, ...colours }).map(([k, v]) => [k, tone(v)])), rnd = dice(seed), vary = (c, by = 0.16) => c.clone().multiplyScalar(1 - by / 2 + by * rnd());
  const names = ["L", "R"].flatMap((s) => PLUMES.flatMap((_, i) => [`f${i}${s}`, `g${i}${s}`]));
  const s = new Skeleton([["hips", null, [0, 0.86, -0.1]], ["chest", "hips", [0, 1.08, 0.04]], ["neck1", "chest", [0, 1.27, 0.15]], ["neck2", "neck1", [0, 1.4, 0.245]], ["neck3", "neck2", [0, 1.53, 0.27]], ["neck4", "neck3", [0, 1.65, 0.25]], ["head", "neck4", [0, 1.735, 0.262]], ["jaw", "head", [0, 1.722, 0.295]],
    ["thighL", "hips", [0.105, 0.86, -0.05]], ["shinL", "thighL", [0.15, 0.62, 0.09]], ["tarsL", "shinL", [0.155, 0.34, -0.075]], ["footL", "tarsL", [0.155, 0.045, 0.02]], ...TOES.map(([n]) => [n, "footL", [0.155, 0.03, 0.02]]), ["tail", "hips", [0, 0.72, -0.235]],
    ...Object.entries(JOINTS).filter(([k]) => k !== "endL").map(([k, v]) => [k, "chest", v]), ...Array.from({ length: TAIL }, (_, i) => [`tf${i}`, "tail", [0, 0.7, -0.25]])]);
  for (const n of ["armL", "foreL", "handL", "armR", "foreR", "handR"]) s.bone(n).free = true;
  for (const side of ["L", "R"]) PLUMES.forEach((p, i) => { const m = side === "L" ? 1 : -1; for (const [k, u] of [["f", 0], ["g", 0.5]]) { const rest = p.at.clone().addScaledVector(p.d, p.long * u); rest.x *= m; s.index[`${k}${i}${side}`] = s.bones.length; s.bones.push({ name: `${k}${i}${side}`, parent: 0, rest, rot: Q(), world: Q(), pos: V(), free: true }); } });
  s.M = new Float32Array(s.bones.length * 12);

  // ---- The body under the feathers ----
  const J = JOINTS, toes = TOES.flatMap(([bone, a, l]) => { const at = (u, y) => [0.155 + Math.sin(a) * l * u, y, 0.02 + Math.cos(a) * l * u]; return [{ bone, a: at(0.05, 0.03), b: at(0.5, 0.026), ra: 0.019, rb: 0.016, k: 0.012 }, { bone, a: at(0.5, 0.026), b: at(0.95, 0.018), ra: 0.017, rb: 0.012, k: 0.006 }]; });
  const wrinkle = (x, y, z, d) => (y > 1.28 && z < 0.36 ? d - 0.0022 * Math.sin(y * 260 + 3 * cloud(x * 40, y * 12, z * 40)) * smooth(1.28, 1.36, y) * (1 - smooth(1.66, 1.72, y)) : d);
  const flesh = fleshOf([{ bone: "hips", a: [0, 0.86, -0.1], b: [0, 0.98, -0.02], ra: 0.15, rb: 0.175 }, { bone: "chest", a: [0, 0.98, -0.02], b: [0, 1.15, 0.07], ra: 0.175, rb: 0.17, k: 0.08 }, { bone: "chest", a: [0, 1.16, 0.15], b: [0, 0.92, 0.07], ra: 0.115, rb: 0.1, k: 0.1 }, { bone: "tail", a: [0, 0.8, -0.16], b: [0, 0.68, -0.27], ra: 0.1, rb: 0.045, k: 0.09, wide: [1.25, 1, 1] },
    { bone: "neck1", a: [0, 1.25, 0.13], b: [0, 1.4, 0.245], ra: 0.1, rb: 0.058, k: 0.09 }, { bone: "neck2", a: [0, 1.4, 0.245], b: [0, 1.53, 0.27], ra: 0.057, rb: 0.046, k: 0.03 }, { bone: "neck3", a: [0, 1.53, 0.27], b: [0, 1.65, 0.25], ra: 0.046, rb: 0.043, k: 0.03 }, { bone: "neck4", a: [0, 1.65, 0.25], b: [0, 1.73, 0.255], ra: 0.043, rb: 0.042, k: 0.03 },
    { bone: "head", a: [0, 1.752, 0.25], b: [0, 1.752, 0.3], ra: 0.05, rb: 0.043, k: 0.03, wide: [0.92, 1, 1] }, { bone: "head", a: [0, 1.745, 0.31], b: [0, 1.738, 0.352], ra: 0.036, rb: 0.03, k: 0.025, wide: [0.85, 1, 1] }, { bone: "head", twin: 1, a: [0.029, 1.782, 0.3], b: [0.026, 1.776, 0.335], ra: 0.011, rb: 0.008, k: 0.014 }, { bone: "head", twin: 1, cut: 1, a: [0.053, 1.76, 0.312], ra: 0.017, k: 0.012 },
    { bone: "thighL", a: [0.105, 0.86, -0.05], b: [0.15, 0.64, 0.08], ra: 0.1, rb: 0.07, k: 0.07 }, { bone: "shinL", a: [0.15, 0.63, 0.085], b: [0.155, 0.35, -0.07], ra: 0.068, rb: 0.027, k: 0.03 }, { bone: "tarsL", a: [0.155, 0.345, -0.075], b: [0.155, 0.06, 0.015], ra: 0.027, rb: 0.021, k: 0.02 }, { bone: "footL", a: [0.155, 0.04, 0.02], ra: 0.029, k: 0.02 }, ...toes,
    { bone: "armL", a: J.armL, b: J.foreL, ra: 0.075, rb: 0.045, k: 0.05, wide: [1, 0.7, 1.3] }, { bone: "foreL", a: J.foreL, b: J.handL, ra: 0.045, rb: 0.034, k: 0.03, wide: [1, 0.7, 1.5] }, { bone: "handL", a: J.handL, b: J.endL, ra: 0.034, rb: 0.016, k: 0.02, wide: [1, 0.7, 1.4] }], wrinkle);
  const headward = (y, z) => y > 1.36 && z > 0.05, low = (y) => y < 0.4, group = new THREE.Group(), hides = [], add = (part, material, shadow) => { const h = new Hide(part, material, { shadow }); hides.push(h); group.add(h.mesh); return h; };
  const body = bindSkin(skinOf(flesh, { cell: 0.014, keep: (x, y, z) => !(headward(y - 0.015, z) && Math.abs(x) < 0.1) && !low(y + 0.015) }), flesh, s, { soft: 0.025 }), rough = hideMaterial({ rough: 0.85, grain: 0.01 });
  add(colourOf(body, (x, y) => (Math.abs(x) > 0.2 ? (burnt ? C.skin.clone().lerp(C.tip, 0.5) : C.cover) : y < 0.6 ? C.breast : C.back).clone().multiplyScalar(0.45)), rough);
  const skin = bindSkin(skinOf(flesh, { cell: 0.0055, keep: (x, y, z) => headward(y, z) && Math.abs(x) < 0.12 }), flesh, s, { soft: 0.016 });
  add(colourOf(skin, (x, y, z) => { const c = C.skin.clone().lerp(C.flush, 0.55 * cloud(x * 30, y * 24, z * 30) * smooth(1.72, 1.4, y)).lerp(C.down, 0.25); const eye = Math.hypot(Math.abs(x) - 0.045, y - 1.76, z - 0.312); return c.multiplyScalar(mix(0.42, 1, smooth(0.012, 0.03, eye)) * mix(1, 0.6, smooth(0.335, 0.365, z))); }), hideMaterial({ rough: 0.6, grain: 0.004, relief: 0.8, vary: 0.3, creases: 0.6 }));
  const legs = bindSkin(skinOf(flesh, { cell: 0.007, keep: (_, y) => low(y) }), flesh, s, { soft: 0.012 }); add(colourOf(legs, (x, y, z) => C.leg.clone().multiplyScalar(0.7 + 0.4 * cloud(x * 60, y * 60, z * 60))), hideMaterial({ rough: 0.55, grain: 0.007, relief: 1.2, vary: 0.5, creases: 0.9, shine: 0.5 }));

  // ---- Beak, tongue, claws and eyes ----
  const horn = hideMaterial({ rough: 0.32, grain: 0.003, along: 0.25, vary: 0.18, relief: 0.25, shine: 0.6 }), shaped = (list, cell, paint, bone, m = horn) => { const f = fleshOf(list.map((q) => ({ bone: "head", k: 0.012, ...q }))), p = bindSkin(skinOf(f, { cell }), f, s, { pick: () => bone }); return add(colourOf(p, paint), m); };
  const beak = (x, y, z) => C.beak.clone().lerp(C.skin, 0.75 * smooth(0.385, 0.365, z)).lerp(C.tip, smooth(0.42, 0.462, z + (1.735 - y) * 0.5) * 0.9).multiplyScalar(0.85 + 0.3 * cloud(x * 50, y * 90, z * 25));
  shaped([{ a: [0, 1.741, 0.335], b: [0, 1.741, 0.378], ra: 0.0275, rb: 0.0245, wide: [0.8, 1, 1] }, { a: [0, 1.74, 0.38], b: [0, 1.735, 0.426], ra: 0.024, rb: 0.0205, wide: [0.66, 1, 1] }, { a: [0, 1.733, 0.43], b: [0, 1.71, 0.456], ra: 0.0195, rb: 0.0105, k: 0.014, wide: [0.7, 1, 1] }, { a: [0, 1.709, 0.457], b: [0, 1.684, 0.455], ra: 0.0098, rb: 0.0025, k: 0.01, wide: [0.75, 1, 1] }, { twin: 1, cut: 1, a: [0.03, 1.746, 0.374], b: [0.03, 1.753, 0.38], ra: 0.0075, k: 0.004 }, { cut: 1, a: [0, 1.69, 0.31], b: [0, 1.699, 0.43], ra: 0.024, rb: 0.016, k: 0.004 }], 0.0035, beak, "head");
  shaped([{ a: [0, 1.717, 0.29], b: [0, 1.713, 0.38], ra: 0.024, rb: 0.017, wide: [0.85, 0.75, 1] }, { a: [0, 1.713, 0.38], b: [0, 1.71, 0.432], ra: 0.015, rb: 0.007, wide: [0.8, 0.8, 1] }, { cut: 1, a: [0, 1.735, 0.29], b: [0, 1.722, 0.436], ra: 0.019, rb: 0.009, k: 0.004 }], 0.0035, (x, y, z) => beak(x, y, z).lerp(tone("#5a2420"), smooth(1.712, 1.718, y) * 0.8), "jaw");
  shaped([{ a: [0, 1.716, 0.31], b: [0, 1.715, 0.395], ra: 0.0085, rb: 0.004, wide: [1.1, 0.6, 1] }], 0.0035, () => tone("#6e3230"), "jaw", hideMaterial({ rough: 0.35, grain: 0.004 }));
  for (const side of [1, -1]) for (const [n, a, l] of TOES) { const bone = side > 0 ? n : n.replace(/L$/, "R"), at = (u, y) => [side * (0.155 + Math.sin(a) * l * u), y, 0.02 + Math.cos(a) * l * u]; shaped([{ a: at(0.9, 0.022), b: at(1.12, 0.026), ra: 0.0115, rb: 0.0085, k: 0.006 }, { a: at(1.12, 0.026), b: at(1.32, 0.006), ra: 0.0085, rb: 0.002, k: 0.006 }], 0.0045, () => C.tip.clone().multiplyScalar(0.8), bone); }
  const eyes = [1, -1].map((m) => { const e = makeEye({ r: 0.0128, iris: "#55300f", rim: "#1c1008", white: "#241a14", size: 0.86, pupil: 0.46, skin: "#6f625e", out: [m * 0.9, 0.05, 0.42], open: 0.78 }), hold = new THREE.Group(); hold.add(e); group.add(hold); hold.rest = V(m * 0.0355, 1.7615, 0.312); hold.eye = e; return hold; });

  // ---- Feathers ----
  const list = [], long = [], plume = featherMaterial(), flat = (n, d) => d.clone().addScaledVector(n, -d.dot(n)).normalize(), lift = (n, d, a) => d.clone().multiplyScalar(Math.cos(a)).addScaledVector(n, Math.sin(a));
  for (const r of roots(body, feathered, (x, y, z) => (Math.abs(x) > 0.26 ? 0 : y > 1.33 ? 0 : y < 0.42 ? 0 : 1), seed)) {
    const leg = r.p.y < 0.75 && Math.abs(r.p.x) > 0.06 && r.p.z > -0.17, front = smooth(-0.05, 0.12, r.p.z - (r.p.y - 0.95) * 0.6), d = flat(r.n, V(r.p.x * 0.4 + (r.r - 0.5) * 0.35, -0.8, leg ? -0.25 : -0.62)), big = leg ? 0.075 : mix(0.15, 0.115, front), l = big * (0.8 + 0.4 * r.s);
    list.push({ at: r.p.clone().addScaledVector(r.n, 0.002), along: lift(r.n, d, 0.17 + 0.1 * r.r * age), up: r.n, long: l, wide: l * 0.46, droop: 0.16, kind: 0, colour: vary(C.back.clone().lerp(C.breast, front), 0.5).multiplyScalar(front > 0.5 && r.s < 0.3 ? 0.62 : 1), end: C.edge.clone().lerp(C.back, 0.35), bones: bonesAt(body, r.tri) }); }
  for (const r of roots(body, 2300, (x) => (Math.abs(x) > 0.19 ? 1 : 0), seed + 1)) { // Small feathers over the arm of each wing
    const m = Math.sign(r.p.x), under = r.n.y < -0.1, d = flat(r.n, V(m * 0.2 + (r.r - 0.5) * 0.3, 0, -1)), l = 0.13 * (0.75 + 0.5 * r.s) * (1 - 0.3 * smooth(1.1, 1.5, Math.abs(r.p.x))); list.push({ at: r.p.clone(), along: lift(r.n, d, 0.12), up: r.n, long: l, wide: l * 0.5, droop: 0.14, kind: 0, colour: vary(under ? C.under : C.cover, 0.35), end: C.edge, bones: bonesAt(body, r.tri) }); }
  for (let i = 0; i < 330; i++) { // The ruff at the foot of the neck: long, pale and untidy
    const a = rnd() * TAU, row = rnd(), n = V(Math.sin(a), 0.42 + 0.3 * row, Math.cos(a) * 0.95).normalize(), at = V(Math.sin(a) * mix(0.098, 0.06, row), mix(1.285, 1.37, row) - 0.035 * Math.cos(a) + 0.02, mix(0.165, 0.222, row) + Math.cos(a) * mix(0.09, 0.055, row)), l = (0.11 + 0.08 * rnd()) * (0.85 + 0.15 * age); list.push({ at, along: V(Math.sin(a) * 0.95 + (rnd() - 0.5) * 0.5, -0.45 + 0.55 * row - 0.2 * rnd(), Math.cos(a) * 0.9 + (rnd() - 0.5) * 0.5), up: n, long: l, wide: 0.05, droop: 0.42, kind: 2, colour: vary(C.ruff, 0.3), shade: 0.6, bones: [[s.index.neck1, 0.8], [s.index.neck2, 0.2]] }); }
  for (const r of roots(skin, 5200, (x, y, z) => (z > 0.325 || Math.hypot(Math.abs(x) - 0.042, y - 1.76, z - 0.312) < 0.021 ? 0 : 0.5 + 0.5 * cloud(x * 25, y * 18, z * 25)), seed + 2)) { const l = mix(0.026, 0.013, smooth(1.42, 1.72, r.p.y)) * (0.6 + 0.9 * r.s); list.push({ at: r.p, along: lift(r.n, flat(r.n, V((r.r - 0.5) * 1.5, -1, -0.45 + (r.s - 0.5))), 0.3 + 0.35 * r.r), up: r.n, long: l, wide: l * 0.55, droop: 0.2, kind: 3, colour: vary(C.down, 0.25), shade: 0.75, bones: bonesAt(skin, r.tri) }); }
  for (const side of ["L", "R"]) { const m = side === "L" ? 1 : -1, flip = (v) => V(v.x * m, v.y, v.z); PLUMES.forEach((p, i) => {
    const f = s.index[`f${i}${side}`], g = s.index[`g${i}${side}`], d = flip(p.d), at = flip(p.at), high = i / 900, one = { bones: [[f, 1]], tip: g, up: UP };
    long.push({ ...one, at: at.clone().add(V(0, high, 0)), along: d, long: p.long, wide: p.wide * (i < PRIMARY ? 0.86 : 1), kind: 1, droop: i < PRIMARY ? 0.05 : 0.09, cup: 0.12, colour: vary(C.wing, 0.3), shade: 0.8 });
    const row = (share, y, back, colour, wide, kind = 0) => { for (const e of [-0.25, 0.25]) long.push({ ...one, at: at.clone().add(V(e * 0.06 * m, y + high, 0)).addScaledVector(d, back), along: d.clone().add(V((rnd() - 0.5) * 0.08, 0, 0)), long: p.long * share * (0.92 + 0.16 * rnd()), wide, kind, droop: 0.06, cup: 0.2, colour: vary(colour, 0.3), end: C.edge, shade: 0.7 }); };
    row(0.5, 0.016, 0.02, C.cover.clone().lerp(C.wing, 0.35), 0.1); row(0.34, 0.03, 0.01, C.cover, 0.085); row(0.23, 0.041, -0.01, C.cover, 0.075); row(0.5, -0.016, 0.02, C.under, 0.1); row(0.3, -0.026, 0.0, C.under, 0.085); }); }
  const tailUp = V(0, 0.62, -0.78).normalize(), tailWay = V(0, -0.78, -0.62).normalize(), fan = (i) => (i / (TAIL - 1) - 0.5) * 2;
  for (let i = 0; i < TAIL; i++) { const k = fan(i), d = tailWay.clone().applyAxisAngle(tailUp, k * 0.16), at = V(k * 0.045, 0.71, -0.25).addScaledVector(tailUp, 0.012 - Math.abs(k) * 0.012), bones = [[s.index[`tf${i}`], 1]]; long.push({ at, along: d, up: tailUp, long: 0.47 - 0.05 * k * k, wide: 0.095, kind: 1, droop: 0.04, colour: vary(C.wing, 0.3), shade: 0.8, bones }); for (const [y, l] of [[0.015, 0.24], [-0.015, 0.2]]) long.push({ at: at.clone().addScaledVector(tailUp, y), along: d, up: tailUp, long: l, wide: 0.09, droop: 0.08, colour: vary(C.cover, 0.3), end: C.edge, bones }); }
  if (burnt) { // The sun took most of his wings
    const fire = dice(seed + 77), coal = tone("#17110e"), left = {}, stays = (q) => (left[q] ??= fire() < 0.4 ? 0 : 0.34 + 0.4 * fire()), of = (f) => /^f(\d+)[LR]$/.exec(s.bones[f.bones[0][0]].name), kept = long.filter((f) => !of(f) || stays(f.bones[0][0]) > 0);
    for (const f of kept) if (of(f)) { const k = stays(f.bones[0][0]), small = f.long < 0.42; f.long *= small ? mix(0.55, 0.95, fire()) : k * (0.85 + 0.3 * fire()); f.wide *= small ? 0.8 : 0.62; f.droop = (f.droop || 0) + 0.12 * fire(); f.colour.lerp(coal, 0.55 + 0.35 * fire()); f.end = coal; } long.length = 0; long.push(...kept);
    const thin = list.filter((f) => Math.abs(f.at.x) < 0.2 || f.at.y < 1.1 || f.kind > 1 || fire() < 0.5); for (const f of thin) if (Math.abs(f.at.x) > 0.19 && f.kind === 0) { f.long *= 0.55 + 0.4 * fire(); f.colour.lerp(coal, 0.35 + 0.5 * fire()); f.end = coal; } list.length = 0; list.push(...thin); }
  add(feathers(list, { steps: 3 }), plume); add(feathers(long, { steps: 6 }), plume);

  // ---- Movement ----
  const e = new THREE.Euler(), own = Q(), q2 = Q(), p = V();
  /** One wing. shut: 0 spread, 1 folded; lift, second and third: how far the arm, the forearm and the hand are raised; flex: bend of the feathers; sweep: forward or back. */
  const wing = (side, { shut = 1, lift = 0, second = 0, third = 0, flex = 0, sweep = 0, spread = 0, puff = 0 }) => {
    const m = side === "L" ? 1 : -1, chest = s.bone("chest"), k = shut * shut * (3 - 2 * shut), pose = {}, room = (w, x, name) => { const b = s.bone(name); b.pos.set(x.x * m, x.y, x.z).sub(chest.rest).applyQuaternion(chest.world).add(chest.pos); m > 0 ? b.world.copy(w) : b.world.set(w.x, -w.y, -w.z, w.w); b.world.premultiply(chest.world); };
    let at = V(...JOINTS.armL).add(V(-0.02 * k, -0.02 * k, 0)); const next = { armL: "foreL", foreL: "handL", handL: "endL" };
    [["armL", lift, sweep], ["foreL", lift + second, sweep * 0.4], ["handL", lift + second + third, -sweep * 0.3]].forEach(([n, up, way]) => { const beat = Q().setFromEuler(e.set(0, way * (1 - k), up, "YZX")), w = beat.clone().multiply(Q().slerp(SHUT[n], k)); pose[n] = { at: at.clone(), beat, w }; room(w, at, n.replace("L", side)); at = at.clone().add(V(...JOINTS[next[n]]).sub(V(...JOINTS[n])).applyQuaternion(w)); });
    PLUMES.forEach((f, i) => { const j = pose[f.joint], w = own.copy(j.beat).multiply(q2.identity().slerp(f.shut, k)), root = f.at.clone().sub(V(...JOINTS[f.joint])).applyQuaternion(j.w).add(j.at); if (spread && f.joint === "handL") w.multiply(q2.setFromAxisAngle(UP, -spread * (i / PRIMARY) * (1 - k))); const n = UP.clone().applyQuaternion(w); root.addScaledVector(n, k * (f.order + 0.012 + puff * 0.03)); const wf = w.clone(); room(wf, root, `f${i}${side}`); const bend = flex * (f.joint === "handL" ? 1 : 0.45) * (1 - k); p.crossVectors(UP, f.d).normalize(); const wg = wf.clone().multiply(q2.setFromAxisAngle(p, -bend)); room(wg, root.clone().add(f.d.clone().multiplyScalar(f.long * 0.5).applyQuaternion(wf)), `g${i}${side}`); });
  };
  const POSES = {
    /** Upright, wings shut. */
    stand: () => ({}),
    /** Walks with the rolling step of a heavy bird. far: metres. */
    walk: (t, o) => { const a = (o.far ?? t * (o.go || 0.45)) / 0.52 * TAU; return { step: a, roll: 0.09 * Math.sin(a), nod: 0.09 * Math.sin(a * 2), bob: 0.014 * Math.cos(a * 2), shut: 0.985 }; },
    /** Strong beats. go is how hard. */
    fly: (t, o) => { const hard = clamp(o.go ?? 1, 0.3, 1.6), a = t * TAU * 0.95 * (0.75 + 0.25 * hard), down = Math.sin(a), lag = Math.sin(a - 0.75), rise = clamp(Math.cos(a)); return { air: 1, shut: 0.16 * rise, lift: 0.18 + 0.68 * hard ** 0.5 * down, second: -0.12 + 0.24 * lag - 0.25 * rise, third: 0.42 * lag, flex: -0.42 * Math.cos(a - 0.3) * hard, sweep: 0.14 * Math.cos(a), bob: -0.075 * Math.sin(a - 0.5) * hard, fan: 0.55, spread: 0.1 }; },
    /** Wings held wide on warm air. */
    glide: (t) => ({ air: 1, shut: 0, lift: 0.13 + 0.025 * Math.sin(t * 1.3), second: 0.02, third: 0.12 + 0.03 * Math.sin(t * 1.7 + 1), flex: 0.2 + 0.05 * Math.sin(t * 5), fan: 0.8, spread: 0.14, roll: 0.07 * Math.sin(t * 0.7), bob: 0.03 * Math.sin(t * 1.1) }),
    /** Comes down: body up, wings braking, feet out. */
    land: (t) => { const a = t * TAU * 1.5; return { air: 0.25, shut: 0.06, lift: 0.5 + 0.45 * Math.sin(a), second: 0.15 * Math.sin(a - 0.7), third: 0.35 * Math.sin(a - 0.9), flex: -0.3 * Math.cos(a), sweep: 0.35, fan: 1, spread: 0.2, feet: 1 }; },
    /** Stands in the way with open wings. */
    guard: (t) => ({ shut: 0.06, lift: 0.42 + 0.03 * Math.sin(t * 2.1), second: 0.12, third: 0.2 + 0.04 * Math.sin(t * 2.6), flex: 0.12, sweep: 0.3, fan: 0.8, spread: 0.2, lean: 0.22, ruffle: 1 }),
    /** Lies on the ground, wings loose. For his last words. */
    rest: (t) => ({ lie: 1, shut: 0.6, lift: -0.18, second: -0.03, third: 0.02, fan: 0.4, slow: 1, droop: 0.5 }),
  };
  const FEEL = { calm: {}, proud: { neck: -0.1, chest: -0.05 }, sad: { neck: 0.3, nod: 0.25, lid: 0.4 }, tired: { neck: 0.35, nod: 0.1, lid: 0.5 }, angry: { neck: 0.18, nod: -0.05, ruffle: 0.8, lid: 0.12 }, afraid: { neck: -0.12, ruffle: 0.4, lid: -0.1 }, kind: { nod: 0.1, lid: 0.18 }, pain: { neck: 0.4, nod: 0.35, lid: 0.7 } };
  const out = { group, height: 1.8 * scale, skeleton: s, poses: Object.keys(POSES), feelings: Object.keys(FEEL) };
  /**
   * Draw him at a moment. pose: a name of poses. go: speed, far: metres walked, for steps that do not slide.
   * look: [left or right, up or down] in radians. feel: a name of feelings. mouth: 0 to 1. fold: 0 to 1, his own wing position.
   */
  out.set = (t = 0, { pose = "stand", go, far, look = [0, 0], feel = "calm", mouth = 0, shut: eyesShut = 0, fold } = {}) => {
    if (!POSES[pose]) throw new Error(`Jatayu has no pose ${pose}`); const a = POSES[pose](t, { go, far }), f = FEEL[feel] || {}, air = a.air || 0, lie = a.lie || 0, breath = Math.sin(t * (a.slow ? 1.1 : 1.7)); s.reset(); const [yaw, pitch] = look;
    s.shift.y = (a.bob || 0) - lie * 0.66; if (a.step !== undefined) s.shift.y -= 0.012; const lean = air * 0.98 + (a.lean || 0) + lie * 0.85; s.turn("hips", lean, 0, a.roll || 0); s.turn("chest", (f.chest || 0) - 0.012 * breath, 0, 0);
    const n = (f.neck || 0) + (a.nod || 0) + (a.droop || 0) + 0.02 * breath, back = -lean * (air ? 0.62 : 0.8); s.turn("neck1", 0.3 * air + n * 0.5 + back * 0.1, yaw * 0.12); s.turn("neck2", n * 0.6 + back * 0.25, yaw * 0.2, 0.02 * noise(t * 0.4, 3)); s.turn("neck3", -n * 0.25 + back * 0.3 - pitch * 0.2, yaw * 0.26); s.turn("neck4", -n * 0.35 + back * 0.2 - pitch * 0.3, yaw * 0.24, 0.05 * noise(t * 0.35, 8));
    s.turn("head", (f.nod || 0) - n * 0.2 + back * 0.15 - pitch * 0.5 - 0.12 * mouth + (air ? 0.1 : 0), yaw * 0.18, 0.05 * noise(t * 0.6, 5)); s.turn("jaw", 0.04 * clamp(mouth * 9) + 0.42 * clamp(mouth) + (a.slow ? 0.05 + 0.02 * breath : 0));
    for (const [m, side] of [[1, "L"], [-1, "R"]]) {
      if (air > 0.5) { s.turn(`thigh${side}`, 0.75, 0, 0); s.turn(`shin${side}`, 0.35); s.turn(`tars${side}`, -0.1); s.turn(`foot${side}`, 1.0); TOES.forEach(([q]) => s.turn(q.replace("L", side), q[3] === "4" ? -0.5 : 0.75)); }
      else if (a.feet) { s.turn(`thigh${side}`, -0.85 - lean); s.turn(`shin${side}`, 0.35); s.turn(`foot${side}`, -0.3); TOES.forEach(([q]) => s.turn(q.replace("L", side), q[3] === "4" ? -0.2 : 0.35)); }
      else if (lie) { s.turn(`thigh${side}`, -lean - 0.9, m * 0.3, 0); s.turn(`shin${side}`, 1.75); s.turn(`tars${side}`, -1.7); s.turn(`foot${side}`, 0.85); }
      else { // The foot stays on the ground: the leg is worked out from it
        const c = a.step === undefined ? 0 : a.step + (m > 0 ? 0 : Math.PI), u = ((c / TAU) % 1 + 1) % 1, stay = 0.62, go2 = a.step === undefined ? 0 : u < stay ? mix(0.15, -0.17, u / stay) : mix(-0.17, 0.15, smooth(0, 1, (u - stay) / (1 - stay))), high = a.step !== undefined && u > stay ? 0.1 * Math.sin(Math.PI * (u - stay) / (1 - stay)) : 0, roll = a.step !== undefined && u > stay ? Math.sin(Math.PI * (u - stay) / (1 - stay)) : 0;
        s.solve(); const H = s.bone(`thigh${side}`), K = s.bone(`shin${side}`), T = s.bone(`tars${side}`), F = s.bone(`foot${side}`), foot = F.rest.clone().add(V(0, high, go2)), tarsus = T.rest.clone().sub(F.rest).applyAxisAngle(V(1, 0, 0), roll * 0.5 + go2 * 0.9), ankle = foot.clone().add(tarsus); aim(side, H, K, T, ankle, foot, roll); }
    }
    s.turn("tail", air * 0.25 - lie * 0.3 + 0.03 * noise(t * 0.8, 2), 0, 0); for (let i = 0; i < TAIL; i++) s.bone(`tf${i}`).rot.setFromAxisAngle(tailUp, fan(i) * (a.fan || 0) * 0.42);
    s.solve(); const ruffle = Math.max(a.ruffle || 0, f.ruffle || 0), shrug = 0.02 * breath; for (const side of ["L", "R"]) wing(side, { ...a, shut: fold !== undefined ? 1 - fold : (a.shut ?? 1), lift: (a.lift || 0) + (a.shut === undefined ? shrug : 0), puff: ruffle * 0.5 });
    const M = s.matrices(); for (const h of hides) h.bend(M); const lid = clamp(Math.max(blinkAt(t, seed, 4.6), eyesShut) + (f.lid || 0) * (1 - blinkAt(t, seed, 4.6))), head = s.bone("head"); for (const h of eyes) { s.carry("head", h.rest, h.position); h.quaternion.copy(head.world); h.eye.blink(lid, [clamp(yaw, -0.2, 0.2) * 0.6, -clamp(pitch, -0.2, 0.2) * 0.5]); }
    group.scale.setScalar(scale); return out;
  };
  const X = V(1, 0, 0), a1 = V(), a2 = V();
  /** Two bones reach for a point, with the knee in front. The rest of the leg is set so that the toes stay flat. */
  const aim = (side, H, K, T, ankle, foot, roll) => {
    const hips = s.bone("hips"), l1 = K.rest.distanceTo(H.rest), l2 = T.rest.distanceTo(K.rest), way = ankle.clone().sub(H.pos), d = clamp(way.length(), Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.002), c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), pole = V(0, 0, 1).applyQuaternion(hips.world); way.normalize(); pole.addScaledVector(way, -pole.dot(way)).normalize(); const knee = H.pos.clone().addScaledVector(way, l1 * c).addScaledVector(pole, l1 * Math.sqrt(Math.max(0, 1 - c * c)));
    const world = (b, from, to, parent) => { const w = Q().setFromUnitVectors(a1.copy(from).normalize(), a2.copy(to).normalize()); b.rot.copy(parent.clone().invert().multiply(w)); return w; }, w1 = world(H, K.rest.clone().sub(H.rest), knee.clone().sub(H.pos), hips.world), w2 = world(K, T.rest.clone().sub(K.rest), ankle.clone().sub(knee), w1), F = s.bone(`foot${side}`), w3 = world(T, F.rest.clone().sub(T.rest), foot.clone().sub(ankle), w2); F.rot.copy(w3.invert().multiply(Q().setFromAxisAngle(X, roll * 0.7))); if (roll) TOES.forEach(([q]) => s.turn(q.replace("L", side), (q[3] === "4" ? -0.4 : 0.6) * roll));
  };
  /** Where a part of him is now, in the frame of the group: eyes, beak, head, back, chest, or left and right for the wrists and feet. */
  const SPOTS = { eyes: ["head", 0, 1.762, 0.33], head: ["head", 0, 1.75, 0.27], beak: ["head", 0, 1.71, 0.47], neck: ["neck2", 0, 1.45, 0.26], chest: ["chest", 0, 1.1, 0.22], back: ["chest", 0, 1.12, -0.16], left: ["handL", ...JOINTS.handL], right: ["handR", -JOINTS.handL[0], JOINTS.handL[1], JOINTS.handL[2]], footL: ["footL", 0.155, 0, 0.05], footR: ["footR", -0.155, 0, 0.05] };
  out.spot = (name) => { const q = SPOTS[name]; if (!q) throw new Error(`Jatayu has no spot ${name}`); return s.carry(q[0], V(q[1], q[2], q[3])).multiplyScalar(scale); };
  return out.set(0);
};
export { between, JOINTS, PLUMES, PRIMARY, SHUT };
