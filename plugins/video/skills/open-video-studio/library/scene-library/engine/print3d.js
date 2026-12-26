// Draws a three.js scene with the 3D printer (print3d/print.cpp), which needs no graphics card: real reflections, soft shadows, and materials such as clay and felt.
// The scene comes from solid-stage.js or sheru-solid.js. What things are made of and how they are lit is a finish, from finishes.js.
import code from "./print3d-code.js";
const KINDS = ["plain", "clay", "felt", "porcelain", "brass", "wood", "chrome", "glass", "paper", "stone", "velvet", "knit", "wet", "snow", "icing", "plastic"], MODES = ["", "cel", "engraving", "points", "twotone"];
/** fast: most rays only look, and few of them find the light, which hardly changes from pixel to pixel. It takes less than half the time of good. rays: how many for each pixel. points: how many pixels at most; a larger picture is drawn smaller and stretched, because every pixel costs time. */
export const QUALITY = { quick: { rays: 2, points: 5e4 }, draft: { rays: 4, points: 2.3e5 }, fast: { rays: 10, points: 5.2e5, fast: true }, good: { rays: 10, points: 5.2e5 }, best: { rays: 32, points: 2.2e6 } };
let wasm = null; const shapes = new Map(), pictures = new Map(), LIMIT = 1.4e9;
/** The program of the printer, started on the first use. */
const printer = () => { if (!wasm) { const bytes = Uint8Array.from(atob(code), (c) => c.charCodeAt(0)); wasm = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports; } return wasm; };
/** Browsers only start small programs at once, so call and await this first in a page. */
export const readyPrinter = async () => { if (!wasm) wasm = (await WebAssembly.instantiate(Uint8Array.from(atob(code), (c) => c.charCodeAt(0)), {})).instance.exports; };
const put = (list) => { const w = printer(), at = w.room(list.length * 4) >>> 0; new Float32Array(w.memory.buffer, at, list.length).set(list); return at; };
const linear = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); };
const colour = (c, k = 1) => (typeof c === "string" ? linear(c) : c ? [c.r, c.g, c.b] : [1, 1, 1]).map((v) => v * k);
const luma = (c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;

const picture = (map) => {
  const from = map.image, old = pictures.get(map.uuid); if (old?.version === map.version) return old.id; if (!from?.width) return -1; const w = printer(), W = from.width, H = from.height, n = W * H * 4, c = from.getContext ? from.getContext("2d") : null; let px; try { px = c?.getImageData(0, 0, W, H).data; } catch { /* drawn again below */ }
  if (!px) { const d = new OffscreenCanvas(W, H).getContext("2d", { willReadFrequently: true }); d.drawImage(from, 0, 0); px = d.getImageData(0, 0, W, H).data; }
  let id = old && old.W === W && old.H === H ? old.id : -1, at = id < 0 ? w.room(n) >>> 0 : w.pixels(id) >>> 0; new Uint8Array(w.memory.buffer, at, n).set(px); if (id < 0) id = w.picture(at, W, H); pictures.set(map.uuid, { id, W, H, version: map.version }); return id; };
/** Large flat faces: corners that are close together become one. */
const coarse = (p, scale, size) => { const seen = new Map(); for (let i = 0; i < p.length; i += 3) { const key = [0, 1, 2].map((k) => Math.round(p[i + k] * scale[k] / size)).join(), first = seen.get(key); if (first === undefined) seen.set(key, i); else for (let k = 0; k < 3; k++) p[i + k] = p[first + k]; } };
const shape = (g, from, count, map, scale, rule) => {
  const near = scale.map((v) => +v.toPrecision(2)), pos = g.attributes.position, hair = rule.hair, key = [g.uuid, pos.version, from, count, map && !map.flipY ? 1 : 0, map ? [map.repeat?.x, map.repeat?.y, map.offset?.x, map.offset?.y] : "", hair || rule.coarse ? near : "", hair || "", rule.coarse || ""].join("|"); if (shapes.has(key)) return shapes.get(key);
  const ix = g.index, nor = g.attributes.normal, uv = map && g.attributes.uv, n = Math.floor(count / 3) * 3, p = new Float32Array(n * 3), q = new Float32Array(n * 3), t = uv ? new Float32Array(n * 2) : null;
  for (let i = 0; i < n; i++) { const v = ix ? ix.getX(from + i) : from + i; p[i * 3] = pos.getX(v); p[i * 3 + 1] = pos.getY(v); p[i * 3 + 2] = pos.getZ(v); if (nor) { q[i * 3] = nor.getX(v); q[i * 3 + 1] = nor.getY(v); q[i * 3 + 2] = nor.getZ(v); } if (t) { t[i * 2] = uv.getX(v) * (map.repeat?.x ?? 1) + (map.offset?.x ?? 0); const y = uv.getY(v) * (map.repeat?.y ?? 1) + (map.offset?.y ?? 0); t[i * 2 + 1] = map.flipY ? y : 1 - y; } }
  if (!nor) for (let i = 0; i < p.length; i += 9) { const e = [0, 1, 2].map((k) => p[i + 3 + k] - p[i + k]), f = [0, 1, 2].map((k) => p[i + 6 + k] - p[i + k]), c = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (let j = 0; j < 9; j++) q[i + j] = c[j % 3]; }
  if (rule.coarse && !map) { const low = [Infinity, Infinity, Infinity], high = low.map((v) => -v); for (let i = 0; i < p.length; i++) { low[i % 3] = Math.min(low[i % 3], p[i]); high[i % 3] = Math.max(high[i % 3], p[i]); } const sides = low.map((v, i) => (high[i] - v) * scale[i]), wide = Math.max(...sides); if (wide > 0.22 && Math.min(...sides) > 0.2 * wide) coarse(p, scale, Math.min(rule.coarse, 0.3 * wide)); }
  const w = printer(), start = w.mark(), a = put(p), b = put(q), c = t ? put(t) : 0, id = w.shape(a, b, c, n / 3, ...scale, ...(hair || [0, 0, 0, 0]), start); shapes.set(key, id); return id; };

/** What a thing is, when the scene does not say it in material.userData.part. */
export const partOf = (m, o) => m.userData?.part || (m.isMeshBasicMaterial ? "light" : m.metalness > 0.2 ? "metal" : m.roughness <= 0.4 ? "eye" : o.geometry.type === "CircleGeometry" || o.geometry.type === "PlaneGeometry" ? "ground" : m.map ? "cloth" : m.flatShading ? "leaf" : "skin");
const KEEP = { eye: { coat: 1 }, mouth: {}, light: {}, sky: {} };
/** What a part is made of in a finish. Eyes, mouths, lights and the painted distance stay as they are unless the finish names them. */
export const ruleFor = (finish, part) => ({ ...(KEEP[part] || finish.all), ...finish.parts?.[part] });
/** Stronger colour, on numbers from 0 to 1. */
export const vivid = (c, k) => c.map((v) => Math.max(0.01, v + (v - luma(c)) * k));

/**
 * Draw one frame and get its pixels, four bytes for each. o: finish (from finishes.js), t (seconds), quality (fast, draft, good, best, or a number of rays),
 * unit (how many metres one step of the scene is; a grown character is about 2 metres), focus (how far away it is sharp).
 */
export const printScene = (scene, camera, W, H, { finish = {}, t = 0, quality = "good", unit = 1, focus = 0, clear = false } = {}) => {
  const w = printer(); if (w.memory.buffer.byteLength > LIMIT) { w.empty(); shapes.clear(); pictures.clear(); }
  scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); const things = [], matters = [], known = new Map(), lamps = [], air = { sky: [0, 0, 0], ground: [0, 0, 0] }; let ids = 0, faces = null;
  const matter = (m, part) => {
    if (known.has(m.uuid)) return known.get(m.uuid); const rule = ruleFor(finish, part), lit = !m.isMeshBasicMaterial, painted = part === "sky" || !lit; let c = colour(m.color), id = matters.length / 24;
    if (rule.vivid) c = vivid(c, rule.vivid);
    const glow = lit ? colour(m.emissive, (m.emissiveIntensity ?? 1) * (rule.glow ?? finish.glow ?? 1)) : [0, 0, 0]; if (rule.shine) c.forEach((v, i) => { glow[i] += v * rule.shine; });
    matters.push(...c, rule.rough ?? m.roughness ?? 1, rule.metal ?? m.metalness ?? 0, ...glow, m.map?.image ? picture(m.map) : -1, m.transparent || m.alphaTest ? m.opacity : 1, Math.max(0, KINDS.indexOf(rule.kind || "plain")), rule.amount ?? 1, rule.grain ?? 1, rule.sheen ?? 0, rule.coat ?? m.clearcoat ?? 0, painted ? (part === "light" ? finish.lights ?? 1 : finish.sky ?? 1) : 0, m.flatShading || rule.flat ? 1 : 0, painted ? 1 : 0, m.alphaTest || 0, rule.tone ?? 0, ...colour(rule.second || "#ffffff"), m.emissiveMap ? 1 : 0);
    const made = { id, rule, painted }; known.set(m.uuid, made); return made; };
  const add = (e, tint, s, id, made, o) => { things.push(e[0] * unit, e[4] * unit, e[8] * unit, e[12] * unit, e[1] * unit, e[5] * unit, e[9] * unit, e[13] * unit, e[2] * unit, e[6] * unit, e[10] * unit, e[14] * unit, s, made.id, ...tint, id, ...sizes(e), o.castShadow ? 0 : 1); };
  const sizes = (e) => [0, 4, 8].map((i) => Math.max(1e-6, Math.hypot(e[i], e[i + 1], e[i + 2]) * unit)), times = (a, b, r = new Array(16)) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) r[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return r; };
  // Hair only on things that are near and not huge: farther away nobody sees it, and it takes much memory
  const bald = new Map(), hairOf = (o, rule, e) => { if (!rule.hair) return rule; const g = o.geometry; g.boundingSphere || g.computeBoundingSphere(); const c = camera.matrixWorld.elements, far = Math.hypot(e[12] - c[12], e[13] - c[13], e[14] - c[14]) * unit, size = g.boundingSphere.radius * Math.max(...sizes(e)); if (far < 16 && size < 1.6) return rule; if (!bald.has(rule)) bald.set(rule, { ...rule, hair: null }); return bald.get(rule); };
  // The painted layers of a place are laid over each other by renderOrder, also where a later one stands farther back. Here only the distance counts, so such a layer comes forward, and as it shrinks towards the eye it looks the same
  const moved = new Map(), layers = []; scene.traverseVisible((o) => { const m = o.material; if (o.isMesh && m?.map && m.transparent && !m.depthWrite && !m.polygonOffset && o.geometry.type === "PlaneGeometry" && o.renderOrder > 0 && o.renderOrder <= 110) layers.push(o); });
  { const at = camera.matrixWorld.elements; let near = -Infinity; for (const o of layers.sort((a, b) => a.renderOrder - b.renderOrder)) { const e = o.matrixWorld.elements, z = e[14]; if (z > near) near = z; else if (near + 0.2 < at[14]) { near += 0.2; const k = (at[14] - near) / (at[14] - z); moved.set(o, Array.from(e, (v, i) => (i < 12 ? (i % 4 < 3 ? v * k : v) : i < 15 ? at[i] + (v - at[i]) * k : v))); } } }
  const visit = (o) => {
    if (!o.visible) return;
    if (o.isMesh && o.geometry?.attributes.position) { const g = o.geometry, whole = g.index ? g.index.count : g.attributes.position.count, list = Array.isArray(o.material) ? g.groups.map((v) => [o.material[v.materialIndex], v.start, Math.min(v.count, whole - v.start)]) : [[o.material, 0, whole]];
      for (const [m, from, count] of list) { if (!m || m.visible === false || !m.color || (m.transparent && m.opacity < 0.01)) continue; const part = partOf(m, o), made = matter(m, part), id = ++ids, e = moved.get(o) || o.matrixWorld.elements;
        if (o.isInstancedMesh) { const a = o.instanceMatrix.array, k = o.instanceColor?.array, mats = []; for (let i = 0; i < o.count; i++) mats.push(times(e, a.subarray(i * 16, i * 16 + 16))); if (!mats.length) continue; const mean = [0, 1, 2].map((j) => mats.reduce((v, q) => v + sizes(q)[j], 0) / mats.length), s = shape(g, from, count, m.map, mean, hairOf(o, made.rule, e)); mats.forEach((q, i) => add(q, k ? [k[i * 3], k[i * 3 + 1], k[i * 3 + 2]] : [1, 1, 1], s, id, made, o)); }
        else { add(e, [1, 1, 1], shape(g, from, count, m.map, sizes(e), hairOf(o, made.rule, e)), id, made, o); if (part === "eye") { const p = e.slice(12, 15); (faces ||= []).push(p.map((v) => v * unit)); } } } }
    if (o.isLight && o.intensity > 0) { const c = colour(o.color, o.intensity), at = o.matrixWorld.elements; if (o.isHemisphereLight) { const low = colour(o.groundColor, o.intensity); air.sky = air.sky.map((v, i) => v + c[i] / Math.PI); air.ground = air.ground.map((v, i) => v + low[i] / Math.PI); } else if (o.isAmbientLight) { air.sky = air.sky.map((v, i) => v + c[i] / Math.PI); air.ground = air.ground.map((v, i) => v + c[i] / Math.PI); }
      else if (o.isDirectionalLight) { const to = o.target.matrixWorld.elements, d = [12, 13, 14].map((i) => at[i] - to[i]), n = Math.hypot(...d) || 1; lamps.push(...c, 0, ...d.map((v) => v / n), 0.05); } else if (o.isPointLight || o.isSpotLight) lamps.push(...c.map((v) => v * unit * unit), 1, ...[12, 13, 14].map((i) => at[i] * unit), 0.05); }
    o.children.forEach(visit); };
  visit(scene);
  // The light of the finish. Directions are seen from the camera: right, up, towards the camera
  const v = camera.matrixWorld.elements, side = [v[0], v[1], v[2]], up = [v[4], v[5], v[6]], back = [v[8], v[9], v[10]], flat = Math.hypot(back[0], back[2]) || 1, level = [back[0] / flat, 0, back[2] / flat], along = ([x, y, z]) => { const d = [0, 1, 2].map((i) => side[i] * x + (i === 1 ? y : 0) + level[i] * z), n = Math.hypot(...d) || 1; return d.map((q) => q / n); };
  const keep = finish.keep ?? 1; let list = []; if (keep > 0) for (let i = 0; i < lamps.length; i += 8) list.push(...lamps.slice(i, i + 3).map((q) => q * keep), ...lamps.slice(i + 3, i + 7), finish.soft ?? lamps[i + 7]);
  // The lamps of a finish follow the hour of the scene: at night they are weak and blue, unless the finish has its own hour (own)
  const tone = [0, 1, 2].map((i) => air.sky[i] * Math.PI + (lamps.length ? lamps[i] : 0)), hour = finish.own || !(luma(tone) > 0) ? [1, 1, 1] : tone.map((q) => Math.min(1.15, (q * 0.6 + luma(tone) * 0.4) / 4.4));
  for (const l of finish.lamps || []) list.push(...colour(l.colour, l.power).map((q, i) => q * hour[i]), 0, ...along(l.from), l.soft ?? 0.12); const boxes = (finish.boxes || []).flatMap((b) => [...along(b.from), b.wide ?? 0.4, ...colour(b.colour || "#ffffff", b.power ?? 4), b.high ?? b.wide ?? 0.4]);
  const a = finish.air, lit = (hex) => colour(hex, finish.air.power ?? 1).map((q, i) => q * hour[i]), sky = a ? lit(a.sky) : air.sky.map((q) => q * keep), low = a ? lit(a.ground) : air.ground.map((q) => q * keep), middle = a?.middle ? lit(a.middle) : sky.map((q, i) => (q + low[i]) / 2);
  const inv = camera.projectionMatrixInverse.elements, ray = (x, y) => { const d = [0, 1, 2, 3].map((i) => inv[i] * x + inv[4 + i] * y + inv[8 + i] * 0.5 + inv[12 + i]), z = -d[2] / d[3], q = [d[0] / d[3] / z, d[1] / d[3] / z, -1]; return [0, 1, 2].map((i) => side[i] * q[0] + up[i] * q[1] + back[i] * q[2]); }, ahead = ray(0, 0), right = ray(1, 0).map((q, i) => q - ahead[i]), high = ray(0, 1).map((q, i) => q - ahead[i]), eye = [v[12] * unit, v[13] * unit, v[14] * unit];
  const deep = (p) => -[0, 1, 2].reduce((s, i) => s + (p[i] - eye[i]) * back[i], 0), off = (p) => { const z = deep(p), d = p.map((q, i) => (q - eye[i]) / z - ahead[i]); return z > 0 ? Math.hypot(...d) + z * 0.02 : 1e9; }; if (!focus && faces) focus = deep(faces.reduce((x, y) => (off(y) < off(x) ? y : x))); // sharp where the eyes are
  if (!focus && scene.fog) focus = (scene.fog.near + scene.fog.far) * unit / 4; if (!focus) focus = 11.7;
  const fog = finish.fog ? { ...finish.fog, near: finish.fog.near * focus, far: finish.fog.far * focus } : (scene.fog ? { colour: scene.fog.color, near: scene.fog.near * unit, far: scene.fog.far * unit } : { colour: scene.background?.isColor ? scene.background : "#808080", near: 0, far: 0 }), plain = scene.background?.isColor ? colour(scene.background) : colour(fog.colour), rays = Math.round((QUALITY[quality]?.rays || +quality || QUALITY.good.rays) * (finish.rays || 1));
  const set = [...eye, 0, ...right, 1, ...high, clear ? 0 : finish.blur ?? 0.006, ...ahead, focus > 0 ? focus : 0, ...sky, list.length / 8, ...middle, boxes.length / 8, ...low, finish.bounces ?? 2, ...(finish.fog ? colour(fog.colour) : scene.fog ? colour(fog.colour) : plain), fog.near ?? 0, fog.far ?? 0, finish.exposure ?? 1, finish.bloom ?? 0.35, finish.vignette ?? 0.25, finish.contrast ?? 1.03, finish.vivid ?? 1.05, finish.warm ?? 0, Math.max(0, MODES.indexOf(finish.mode || "")), ...(finish.ink ? linear(finish.ink).map((q) => (q <= 0.0031308 ? q * 12.92 : 1.055 * q ** (1 / 2.4) - 0.055)) : [0.06, 0.04, 0.09]), finish.grain ?? 0.15, t, finish.rain ?? 0, finish.lines ?? 0, rays, finish.step ?? 0, QUALITY[quality]?.fast ? 1 : 0, finish.openSky ? 1 : 0, clear ? 1 : 0];
  const at = w.mark(), out = w.draw(put(set), put(things), things.length / 22, put(matters), put(list.length ? list : [0]), put(boxes.length ? boxes : [0]), W, H) >>> 0, px = new Uint8ClampedArray(w.memory.buffer, out, W * H * 4).slice(); w.back(at); return px; };

let kept = [];
/** Draw one frame of the scene on a canvas, over the area that is W by H in its own units. x, y: where it starts. clear: leave out what is behind the characters. */
export const printTo = (c, W, H, scene, camera, { x = 0, y = 0, ...options } = {}) => {
  const m = c.getTransform(), full = W * H * Math.abs(m.a * m.d - m.b * m.c), k = Math.min(1, Math.sqrt((QUALITY[options.quality] || QUALITY.good).points / full)), w = Math.max(16, Math.round(W * Math.hypot(m.a, m.b) * k)), h = Math.max(16, Math.round(H * Math.hypot(m.c, m.d) * k));
  // A style moved by hand holds each picture for a few frames, so the last pictures are kept and used again
  const key = options.clear ? null : [scene.uuid, w, h, options.t, options.quality, ...camera.projectionMatrix.elements, ...camera.matrixWorld.elements].join(), same = kept.find((v) => key && v.key === key && v.finish === options.finish); let sheet = same?.sheet;
  if (!sheet) { sheet = new OffscreenCanvas(w, h); sheet.getContext("2d").putImageData(new ImageData(printScene(scene, camera, w, h, options), w, h), 0, 0); if (key) kept = [{ key, finish: options.finish, sheet }, ...kept].slice(0, 3); } c.save(); c.imageSmoothingQuality = "high"; c.drawImage(sheet, x, y, W, H); c.restore(); };
