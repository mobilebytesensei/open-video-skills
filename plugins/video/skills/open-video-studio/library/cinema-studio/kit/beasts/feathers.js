// Feathers: small ones that lie on the skin like tiles, long ones in the wings and the tail, and soft white down.
import * as THREE from "three"; import { clamp, dice, mix, noise } from "../field.js"; import { V } from "./body.js";

/** Four kinds in one picture: 0 body, 1 wing and tail, 2 ruff, 3 down. The quill is at the bottom. */
let sheet; const picture = () => (sheet ||= (() => {
  const W = 256, H = 1024, c = document.createElement("canvas"); c.width = W * 4; c.height = H; const g = c.getContext("2d"), r = dice(11);
  const vane = (k, wide, tip, tears, edge, soft) => { const x0 = W * (k + 0.5), side = (s) => { for (let i = 0; i < 460; i++) { const u = i / 460, y = H * (0.985 - u * 0.95), w = W * 0.47 * wide(u) * (tears.some((q) => Math.abs(q[0] - u) < q[1] && q[2] === s) ? 0.5 : 1) * (0.94 + r() * 0.08); if (w < 1) continue; const tone = 150 + r() * 34 + soft * 30, drop = W * (0.32 + 0.3 * u) * (w / (W * 0.47)), grad = g.createLinearGradient(x0, 0, x0 + s * w, 0); grad.addColorStop(0, `rgb(${tone * 0.82},${tone * 0.82},${tone * 0.82})`); grad.addColorStop(0.7, `rgb(${tone},${tone},${tone})`); const e = Math.min(255, tone * edge); grad.addColorStop(1, `rgb(${e},${e},${e})`); g.strokeStyle = grad; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(x0 + s * w * 0.55, y - drop * 0.35, x0 + s * w, y - drop); g.stroke(); } }; g.save(); g.beginPath(); g.rect(W * k + 2, 0, W - 4, H); g.clip(); side(-1); side(1); g.strokeStyle = "#cdbfa8"; g.beginPath(); g.moveTo(x0 - 3.4, H); g.lineTo(x0 - 0.6, H * tip); g.lineTo(x0 + 0.6, H * tip); g.lineTo(x0 + 3.4, H); g.fillStyle = "#c2b49c"; g.fill(); g.restore(); };
  vane(0, (u) => Math.min(1, u * 5 + 0.35) * Math.sqrt(clamp(1.02 - u ** 5)), 0.06, [[0.55, 0.01, 1]], 1.45, 1); vane(1, (u) => Math.min(1, u * 9 + 0.2) * (u > 0.55 ? 1 - 0.32 * clamp((u - 0.55) * 8) : 1) * Math.sqrt(clamp(1.01 - u ** 12)), 0.05, [[0.4, 0.006, 1], [0.73, 0.008, -1]], 1.12, 0); vane(2, (u) => 0.75 * Math.sin(Math.PI * clamp(u * 0.86 + 0.1)) ** 0.8, 0.08, [], 1.3, 1);
  g.lineCap = "round"; for (let i = 0; i < 170; i++) { const u = r(), a = (r() - 0.5) * 2, x0 = W * 3.5 + a * 10, y0 = H * (0.99 - u * 0.4), l = H * (0.3 + r() * 0.3), t = 190 + r() * 65; g.strokeStyle = `rgb(${t},${t},${t})`; g.lineWidth = 1.6 + r() * 2.4; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + a * 40, y0 - l * 0.4, x0 + a * W * 0.42 + noise(i, 3) * 18, y0 - l * 0.7, x0 + a * W * 0.44 + noise(i, 5) * 22, y0 - l); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t;
})());
export const featherMaterial = ({ rough = 0.62, cut = 0.3 } = {}) => new THREE.MeshPhysicalMaterial({ map: picture(), color: "#ffffff", vertexColors: true, roughness: rough, alphaTest: cut, side: THREE.DoubleSide, specularIntensity: 0.35, sheen: 0.25, sheenRoughness: 0.5, sheenColor: new THREE.Color("#b8a890") });

/** Many feathers as one part for Hide. Each: { at, along, up, long, wide, kind, colour, droop, cup, bones: [[bone, weight] ...] or tip: a second bone for the outer half } */
export const feathers = (list, { steps = 4 } = {}) => {
  const n = list.length * (steps + 1) * 3, position = new Float32Array(n * 3), normal = new Float32Array(n * 3), uv = new Float32Array(n * 2), colour = new Float32Array(n * 3), bone = new Uint16Array(n * 4), weight = new Float32Array(n * 4), index = new Uint32Array(list.length * steps * 12); let v = 0, q = 0; const s = V(), d = V(), up = V(), p = V(), m = V(), C = new THREE.Color();
  for (const f of list) {
    d.copy(f.along).normalize(); s.crossVectors(f.up, d).normalize(); up.crossVectors(d, s).normalize(); const { long, wide, kind = 0, droop = 0.12, cup = 0.16, shade = 0.5 } = f;
    for (let i = 0; i <= steps; i++) { const u = i / steps; for (let j = -1; j <= 1; j++, v++) {
      const w = wide * 0.5 * (u > 0.8 ? mix(1, f.point ?? 0.55, (u - 0.8) / 0.2) : 1), low = -droop * long * u * u - (j ? cup * w : 0) * (0.4 + 0.6 * u); p.copy(f.at).addScaledVector(d, long * u).addScaledVector(s, w * j).addScaledVector(up, low); p.toArray(position, v * 3); m.copy(up).addScaledVector(d, 2 * droop * u).addScaledVector(s, j * cup * 1.6).normalize(); m.toArray(normal, v * 3); uv[v * 2] = (kind + 0.5 + j * 0.49) / 4; uv[v * 2 + 1] = 0.01 + u * 0.96;
      C.copy(f.colour); if (f.end) C.lerp(f.end, clamp((u - 0.6) * 2.5)); C.multiplyScalar(mix(shade, 1, clamp(u * 1.8))).toArray(colour, v * 3); const b = f.bones; b.forEach(([k, w0], o) => { bone[v * 4 + o] = k; weight[v * 4 + o] = w0; }); if (f.tip !== undefined) { const k = clamp((u - 0.25) / 0.6); weight[v * 4] = 1 - k; bone[v * 4 + 1] = f.tip; weight[v * 4 + 1] = k; } }
      if (i < steps) for (let j = 0; j < 2; j++) { const a = v - 3 + j; index.set([a, a + 3, a + 1, a + 1, a + 3, a + 4], q); q += 6; } }
  }
  return { position, normal, uv, colour, bone, weight, index };
};
/** The bones of a point of the skin near a root found by roots(). */
export const bonesAt = (part, tri) => { const i = part.index[tri], out = []; let sum = 0; for (let j = 0; j < 4; j++) { const w = part.weight[i * 4 + j]; if (w > 0.12) { out.push([part.bone[i * 4 + j], w]); sum += w; } } return out.map(([b, w]) => [b, w / sum]); };
