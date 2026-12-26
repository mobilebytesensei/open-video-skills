// Fur: thousands of small tufts that lie on the skin, each with the colour of the coat under it.
import * as THREE from "three"; import { dice, mix } from "../field.js"; import { roots } from "../hair.js"; import { V } from "./body.js"; import { bonesAt } from "./feathers.js";
let sheet; const picture = () => (sheet ||= (() => { // Two tufts side by side: short and straight, long and loose
  const W = 256, H = 256, c = document.createElement("canvas"); c.width = W * 2; c.height = H; const g = c.getContext("2d"), r = dice(23); g.lineCap = "round"; for (const k of [0, 1]) for (let i = 0; i < (k ? 64 : 84); i++) { const x = W * (k + 0.08 + r() * 0.84), y = H * (0.99 - r() * 0.14), l = H * (0.5 + r() * 0.42) * (1 - Math.abs(x / W - k - 0.5) * 0.7), way = (x / W - k - 0.5) * 26 + (r() - 0.5) * (k ? 50 : 16), t = Math.round(150 + r() * 105); g.fillStyle = `rgb(${t},${t},${t})`; const w = k ? 2.1 : 2.5; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w + way * 0.35, y - l * 0.5, x + way, y - l); g.quadraticCurveTo(x + w + way * 0.35, y - l * 0.5, x + w, y); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; })());
export const furMaterial = ({ rough = 0.75, sheen = 0.5, glow = "#ffe0b0", metal = 0, cut = 0.32 } = {}) => new THREE.MeshPhysicalMaterial({ map: picture(), vertexColors: true, roughness: rough, metalness: metal, sheen, sheenRoughness: 0.4, sheenColor: new THREE.Color(glow), specularIntensity: 0.4, alphaTest: cut, side: THREE.DoubleSide });
/**
 * Tufts on a skin, as one part for Hide. where(x, y, z, n): how thick it grows. long(x, y, z): metres. comb(x, y, z, n): the direction of the hair. paint(x, y, z, n): a colour.
 * The tufts are lit like the skin under them, so the coat is soft and has no hard edges.
 */
export const furOf = (skin, { count = 8000, where = () => 1, long, comb, paint, seed = 7, lift = 0.25, wide = 0.8, loose = 0, steps = 2, shade = 0.95, light = 1.28 } = {}) => {
  const list = roots(skin, count, where, seed), n = list.length * (steps + 1) * 2, position = new Float32Array(n * 3), normal = new Float32Array(n * 3), uv = new Float32Array(n * 2), colour = new Float32Array(n * 3), bone = new Uint16Array(n * 4), weight = new Float32Array(n * 4), index = new Uint32Array(list.length * steps * 6), rnd = dice(seed + 1), d = V(), s = V(), p = V(), c = new THREE.Color(); let v = 0, q = 0;
  for (const r of list) {
    const { x, y, z } = r.p, N = [r.n.x, r.n.y, r.n.z], L = long(x, y, z, N) * (0.7 + 0.6 * r.s), way = comb(x, y, z, N), bones = bonesAt(skin, r.tri), kind = rnd() < loose ? 1 : 0; d.set(...way).addScaledVector(r.n, -(way[0] * N[0] + way[1] * N[1] + way[2] * N[2])).normalize(); s.crossVectors(r.n, d).normalize(); d.addScaledVector(s, (r.r - 0.5) * (0.35 + loose)).normalize(); const up = lift * (0.6 + 0.8 * rnd()), w = L * wide * 0.5, base = paint(x, y, z, N).clone().multiplyScalar(light * (0.9 + 0.2 * rnd()));
    for (let i = 0; i <= steps; i++) for (const j of [-1, 1]) { const u = i / steps; p.copy(r.p).addScaledVector(r.n, -0.001 + L * up * u * (1 - 0.35 * u)).addScaledVector(d, L * u).addScaledVector(s, j * w); p.toArray(position, v * 3); r.n.toArray(normal, v * 3); uv[v * 2] = (kind + 0.5 + j * 0.48) / 2; uv[v * 2 + 1] = 0.02 + 0.95 * u; c.copy(base).multiplyScalar(mix(shade, 1.05, u)).toArray(colour, v * 3); bones.forEach(([b, k], o) => { bone[v * 4 + o] = b; weight[v * 4 + o] = k; }); v++; }
    for (let i = 0; i < steps; i++) { const a = v - (steps + 1) * 2 + i * 2; index.set([a, a + 2, a + 1, a + 1, a + 2, a + 3], q); q += 6; }
  }
  return { position, normal, uv, colour, bone, weight, index };
};
