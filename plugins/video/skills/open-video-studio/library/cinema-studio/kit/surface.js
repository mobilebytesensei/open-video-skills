// Surfaces: skin, eyes, hair, cloth, gold, stone. And pictures from the people data.
import * as THREE from "three";
const loader = new THREE.TextureLoader(), store = new Map(); export const PEOPLE = "/home/people/";
export const picture = (name, { data = false } = {}) => { const key = name + data; if (!store.has(key)) store.set(key, loader.loadAsync(`${PEOPLE}textures/${name}`).then((t) => { t.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 4; return t; })); return store.get(key); };

const image = async (name) => (await picture(`skin_${name}.jpg`)).image;
/**
 * The picture of a skin: two skins of the data mixed, a tint, and what is painted on the face.
 * draw(c, face): c draws in metres on the face, with x to the person's left, y up and 0, 0 between the eyes.
 */
export const skinPicture = async (person, { base = "young_asian_male", second, share = 0, tint = "#ffffff", even = 0, draw } = {}) => {
  const [a, b] = await Promise.all([image(base), second && image(second)]), S = 2048, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d", { willReadFrequently: false }); g.drawImage(a, 0, 0, S, S); if (b) { g.globalAlpha = share; g.drawImage(b, 0, 0, S, S); g.globalAlpha = 1; }
  g.globalCompositeOperation = "multiply"; g.fillStyle = tint; g.fillRect(0, 0, S, S); g.globalCompositeOperation = "source-over"; if (even) { g.globalAlpha = even; g.filter = "blur(24px)"; g.drawImage(c, 0, 0); g.filter = "none"; g.globalAlpha = 1; }
  if (draw && person) { const { position: P, uv, normal: N } = person.parts.body, eyes = ["eyeL", "eyeR"].map((n) => person.bones.find((q) => q.name === n).at), mid = [0, (eyes[0][1] + eyes[1][1]) / 2], at = (x, y) => { let best = 0, d = 1e9; for (let i = 0; i < P.length / 3; i++) if (N[i * 3 + 2] > 0.2 && P[i * 3 + 2] > eyes[0][2] - 0.02) { const q = (P[i * 3] - x) ** 2 + (P[i * 3 + 1] - y) ** 2; if (q < d) { d = q; best = i; } } return best; };
    // The face lies on the picture nearly flat, so one straight frame fits: measured from the middle of the forehead, the chin and both cheeks
    const face = { gap: eyes[0][0], onto: (x, y, then, reach = 0.02) => { const pts = [[x, y], [x + reach, y], [x - reach, y], [x, y + reach], [x, y - reach]].map(([u, v]) => { const i = at(u, mid[1] + v); return [P[i * 3], P[i * 3 + 1] - mid[1], uv[i * 2] * S, (1 - uv[i * 2 + 1]) * S]; });
      const dx = pts[1][0] - pts[2][0] || 1e-6, dy = pts[3][1] - pts[4][1] || 1e-6, ux = (pts[1][2] - pts[2][2]) / dx, uy = (pts[1][3] - pts[2][3]) / dx, vx = (pts[3][2] - pts[4][2]) / dy, vy = (pts[3][3] - pts[4][3]) / dy, ox = pts[0][2] + ux * (x - pts[0][0]) + vx * (y - pts[0][1]), oy = pts[0][3] + uy * (x - pts[0][0]) + vy * (y - pts[0][1]);
      g.save(); g.setTransform(ux, uy, vx, vy, ox, oy); then(g); g.restore(); } }; draw(g, face); }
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
export const corneaMaterial = () => new THREE.MeshPhysicalMaterial({ color: "#000000", roughness: 0.04, transparent: true, opacity: 0.12, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false, blending: THREE.AdditiveBlending });
export const hairMaterial = (map, colour, cut = 0.4) => new THREE.MeshPhysicalMaterial({ map, color: colour, roughness: 0.55, alphaTest: cut, side: THREE.DoubleSide, sheen: 0.6, sheenRoughness: 0.35, sheenColor: new THREE.Color(colour).lerp(new THREE.Color("#8a6a50"), 0.35), specularIntensity: 0.6 });

/** A picture drawn in code, for cloth borders, stone and bark. */
export const paint = (w, h, draw, { repeat, data = false } = {}) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 4; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; };
