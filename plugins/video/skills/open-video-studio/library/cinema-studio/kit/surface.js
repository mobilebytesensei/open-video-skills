// Surfaces: skin, eyes, hair, cloth, gold, stone. And pictures from the people data.
import * as THREE from "three";
const loader = new THREE.TextureLoader(), store = new Map(); export const PEOPLE = "/home/people/";
export const picture = (name, { data = false } = {}) => { const key = name + data; if (!store.has(key)) store.set(key, loader.loadAsync(`${PEOPLE}textures/${name}`).then((t) => { t.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 4; return t; })); return store.get(key); };

/** What is painted on a face. Metres, with 0, 0 between the eyes and y up. */
const line = (g, colour, wide, pts, alpha = 1) => { g.globalAlpha = alpha; g.strokeStyle = colour; g.lineWidth = wide; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p); g.stroke(); g.globalAlpha = 1; }, spot = (g, colour, x, y, a, b = a, alpha = 1) => { g.globalAlpha = alpha; g.fillStyle = colour; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); g.globalAlpha = 1; };
export const MARKS = {
  /** The upright mark of those who love Vishnu: two lines that meet over the nose, with a red one between them. */
  urdhva: (f, c = "#f2e4c4") => f.onto(0, 0.032, (g) => { line(g, c, 0.0024, [[-0.0085, 0.052], [-0.0075, 0.012, 0, 0.008], [0.0075, 0.012, 0.0085, 0.052]], 0.95); line(g, "#b81c1c", 0.0022, [[0, 0.05], [0, 0.0175]], 0.95); }),
  /** The three lines of ash of Shiva. */
  tripundra: (f, c = "#e6e0d4") => f.onto(0, 0.036, (g) => { for (const y of [0.028, 0.0345, 0.041]) line(g, c, 0.003, [[-0.03, y + 0.002], [0, y - 0.0015, 0.03, y + 0.002]], 0.8); spot(g, "#b81c1c", 0, 0.034, 0.0036, 0.0036, 0.95); }),
  tilak: (f, c = "#b0201c") => f.onto(0, 0.03, (g) => line(g, c, 0.0046, [[0, 0.018], [0, 0.046]], 0.95)), bindi: (f, c = "#a3121c") => f.onto(0, 0.022, (g) => spot(g, c, 0, 0.022, 0.0042, 0.0042, 0.98)), sandal: (f, c = "#e2c890") => f.onto(0, 0.03, (g) => { spot(g, c, 0, 0.03, 0.0065, 0.0085, 0.85); spot(g, "#b81c1c", 0, 0.029, 0.0028, 0.0028); }), ash: (f, c = "#cfc9be") => f.onto(0, 0.03, (g) => { for (const y of [0.026, 0.036]) line(g, c, 0.0045, [[-0.034, y + 0.002], [0, y, 0.034, y + 0.002]], 0.45); }),
  kohl: (f, c = "#0c0606") => { for (const s of [1, -1]) f.onto(s * f.gap, 0, (g) => { const x = s * f.gap; line(g, c, 0.0016, [[x - 0.015, -0.0025], [x, -0.0105, x + 0.0155, -0.001]], 0.55); line(g, c, 0.0018, [[x - 0.0145, 0.001], [x, 0.0115, x + 0.0155, 0.0015]], 0.55); line(g, c, 0.0015, [[x + s * 0.0145, 0.0005], [x + s * 0.021, 0.0035]], 0.5); }, 0.012); },
  lips: (f, c = "#a02830") => f.onto(0, -0.071, (g) => { g.filter = "blur(2px)"; spot(g, c, 0, -0.0705, 0.021, 0.0075, 0.34); g.filter = "none"; }), blush: (f, c = "#c04a40") => { for (const s of [1, -1]) f.onto(s * 0.042, -0.035, (g) => { g.filter = "blur(18px)"; spot(g, c, s * 0.042, -0.036, 0.017, 0.012, 0.3); g.filter = "none"; }); }, scar: (f, c = "#5a2a20") => f.onto(0.04, -0.03, (g) => line(g, c, 0.0014, [[0.03, -0.012], [0.046, -0.05]], 0.6)),
};
const image = async (name) => (await picture(`skin_${name}.jpg`)).image;
/**
 * The picture of a skin: two skins of the data mixed, a tint, and what is painted on the face.
 * draw(c, face): c draws in metres on the face, with x to the person's left, y up and 0, 0 between the eyes.
 */
export const skinPicture = async (person, { base = "young_asian_male", second, share = 0, tint = "#ffffff", to, even = 0, marks = [], shades = [], draw } = {}) => {
  const [a, b] = await Promise.all([image(base), second && image(second)]), S = 2048, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d", { willReadFrequently: false }); g.drawImage(a, 0, 0, S, S); if (b) { g.globalAlpha = share; g.drawImage(b, 0, 0, S, S); g.globalAlpha = 1; }
  if (to) { // The tint that turns the usual colour of this skin into the wanted one
    const s = document.createElement("canvas"); s.width = s.height = 8; const q = s.getContext("2d"); q.drawImage(c, S * 0.3, S * 0.3, S * 0.4, S * 0.4, 0, 0, 8, 8); const d = q.getImageData(0, 0, 8, 8).data, m = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) m[j] += d[i + j] / 64; const w = [1, 3, 5].map((i, j) => parseInt(to.slice(i, i + 2), 16) / m[j]), top = Math.max(1, ...w); tint = `rgb(${w.map((v) => Math.round(255 * v / top ** 0.8 > 255 ? 255 : 255 * v / top ** 0.8)).join()})`; }
  g.globalCompositeOperation = "multiply"; g.fillStyle = tint; g.fillRect(0, 0, S, S); g.globalCompositeOperation = "source-over"; if (even) { g.globalAlpha = even; g.filter = "blur(24px)"; g.drawImage(c, 0, 0); g.filter = "none"; g.globalAlpha = 1; }
  // The skin under hair and fur is darker, so that no bare skin shows between the strands
  if (person) { const { position: P, uv, index: now } = person.parts.body, idx = person.whole || now, a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), w = new THREE.Vector3(); for (const { list, colour, size = 15, alpha = 0.4, fill } of shades) {
    if (fill) { // Fur: the whole skin below it takes its colour, softly at the edge
      const under = document.createElement("canvas"); under.width = under.height = 1024; const q = under.getContext("2d"), N = person.parts.body.normal; q.fillStyle = q.strokeStyle = colour; q.lineWidth = 1.5; for (let i = 0; i < idx.length; i += 3) { const v = [idx[i], idx[i + 1], idx[i + 2]]; a.set(0, 0, 0); for (const k of v) a.add(b.fromArray(P, k * 3)); a.divideScalar(3); d.fromArray(N, v[0] * 3); const thick = fill(a.x, a.y, a.z, d)[0]; if (thick < 0.1) continue; q.globalAlpha = Math.min(1, thick) * 0.92; q.beginPath(); v.forEach((k, j) => q[j ? "lineTo" : "moveTo"](uv[k * 2] * 1024, (1 - uv[k * 2 + 1]) * 1024)); q.closePath(); q.fill(); q.stroke(); }
      g.save(); g.filter = "blur(7px)"; g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.35; g.drawImage(under, 0, 0, S, S); g.globalCompositeOperation = "source-over"; g.globalAlpha = 0.82; g.drawImage(under, 0, 0, S, S); g.restore(); continue; }
     const dot = document.createElement("canvas"); dot.width = dot.height = 32; const q = dot.getContext("2d"), r = q.createRadialGradient(16, 16, 0, 16, 16, 16), col = new THREE.Color(colour), css = (o) => `rgba(${[col.r, col.g, col.b].map((v) => Math.round(new THREE.Color(v, v, v).convertLinearToSRGB().r * 255)).join()},${o})`; r.addColorStop(0, css(alpha)); r.addColorStop(1, css(0)); q.fillStyle = r; q.fillRect(0, 0, 32, 32); for (const { tri, p } of list) { const [i, j, k] = [idx[tri], idx[tri + 1], idx[tri + 2]]; a.fromArray(P, i * 3); b.fromArray(P, j * 3); d.fromArray(P, k * 3); if (!THREE.Triangle.getBarycoord(p, a, b, d, w)) continue; const x = (uv[i * 2] * w.x + uv[j * 2] * w.y + uv[k * 2] * w.z) * S, y = (1 - (uv[i * 2 + 1] * w.x + uv[j * 2 + 1] * w.y + uv[k * 2 + 1] * w.z)) * S; g.drawImage(dot, x - size, y - size, size * 2, size * 2); } } }
  if ((draw || marks.length) && person) { const { position: P, uv, normal: N } = person.parts.body, eyes = ["eyeL", "eyeR"].map((n) => person.bones.find((q) => q.name === n).at), mid = [0, (eyes[0][1] + eyes[1][1]) / 2], at = (x, y) => { let best = 0, d = 1e9; for (let i = 0; i < P.length / 3; i++) if (N[i * 3 + 2] > 0.2 && P[i * 3 + 2] > eyes[0][2] - 0.02) { const q = (P[i * 3] - x) ** 2 + (P[i * 3 + 1] - y) ** 2; if (q < d) { d = q; best = i; } } return best; };
    // The face lies on the picture nearly flat, so one straight frame fits: the best one for all skin round the place
    const face = { gap: eyes[0][0], onto: (x, y, then, reach = 0.02) => { const c = at(x, mid[1] + y), cu = uv[c * 2], cv = uv[c * 2 + 1], l = [], m = [0, 0, 0, 0]; for (let i = 0; i < P.length / 3; i++) { const dx = P[i * 3] - x, dy = P[i * 3 + 1] - mid[1] - y, far = Math.hypot(dx, dy); if (far > reach * 1.3 || N[i * 3 + 2] < 0.25 || P[i * 3 + 2] < P[c * 3 + 2] - 0.03 || Math.hypot(uv[i * 2] - cu, uv[i * 2 + 1] - cv) > 0.09) continue; l.push([dx, dy, uv[i * 2] * S, (1 - uv[i * 2 + 1]) * S]); }
      for (const p of l) p.forEach((v, k) => (m[k] += v / l.length)); let xx = 0, xy = 0, yy = 0, xu = 0, yu = 0, xv = 0, yv = 0; for (const p of l) { const [a, b, u, v] = p.map((q, k) => q - m[k]); xx += a * a; xy += a * b; yy += b * b; xu += a * u; yu += b * u; xv += a * v; yv += b * v; } const D = xx * yy - xy * xy; if (l.length < 4 || Math.abs(D) < 1e-20) return; const ux = (xu * yy - yu * xy) / D, vx = (yu * xx - xu * xy) / D, uy = (xv * yy - yv * xy) / D, vy = (yv * xx - xv * xy) / D, ox = m[2] - ux * (m[0] + x) - vx * (m[1] + y), oy = m[3] - uy * (m[0] + x) - vy * (m[1] + y);
      g.save(); g.setTransform(ux, uy, vx, vy, ox, oy); then(g); g.restore(); } }; for (const m of marks) { const [name, colour] = Array.isArray(m) ? m : [m]; if (!MARKS[name]) throw new Error(`There is no mark ${name}`); MARKS[name](face, colour); } draw?.(g, face); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};

/** Skin: the light goes a little way in. Edges between light and shade turn warm, and the small shine of oil stays on top. */
export const skinMaterial = (map, { rough = 0.5, glow = "#8a2c14", deep = 0.6, shine = 0.45, relief = 1 } = {}) => {
  const m = new THREE.MeshPhysicalMaterial({ map, roughness: rough, bumpMap: map, bumpScale: relief, specularIntensity: shine }); m.userData = { glow: { value: new THREE.Color(glow) }, deep: { value: deep } };
  m.onBeforeCompile = (s) => {
    s.uniforms.uGlow = m.userData.glow; s.uniforms.uDeep = m.userData.deep;
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uGlow; uniform float uDeep;").replace("#include <lights_physical_pars_fragment>", THREE.ShaderChunk.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;", `
      float raw = dot(geometryNormal, directLight.direction); vec3 irradiance = dotNL * directLight.color;
      vec3 wrap = vec3(0.40, 0.14, 0.07) * uDeep; vec3 inside = clamp((vec3(raw) + wrap) / (1.0 + wrap), 0.0, 1.0) - vec3(dotNL);
      reflectedLight.directDiffuse += max(inside, 0.0) * directLight.color * BRDF_Lambert(mix(material.diffuseColor, uGlow, 0.25));`));
  };
  return m;
};
/** The eye has two layers: the ball with its iris, and a clear front that catches the light. */
export const eyeMaterial = async (name) => new THREE.MeshPhysicalMaterial({ map: await picture(`eyes_${name}.png`), roughness: 0.35, alphaTest: 0.5, color: "#efe9e2", specularIntensity: 0.3 });
export const corneaMaterial = () => new THREE.MeshPhysicalMaterial({ color: "#000000", roughness: 0.03, transparent: true, opacity: 0.12, specularIntensity: 1, envMapIntensity: 0.45, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false, blending: THREE.AdditiveBlending });
export const hairMaterial = (map, colour, cut = 0.4) => new THREE.MeshPhysicalMaterial({ map, color: colour, roughness: 0.55, alphaTest: cut * 0.2, transparent: true, depthWrite: false, side: THREE.DoubleSide, sheen: 0.6, sheenRoughness: 0.35, sheenColor: new THREE.Color(colour).lerp(new THREE.Color("#8a6a50"), 0.35), specularIntensity: 0.6 });

/** A picture drawn in code, for cloth borders, stone and bark. */
export const paint = (w, h, draw, { repeat, data = false } = {}) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 4; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
