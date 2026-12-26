// Where the body is: the nearest point of the skin and how far outside of it something lies. Hair, cloth and jewels ask this.
/** Fixed "random" numbers, so that every drawing is the same. */
export const dice = (seed = 1) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** A soft random wave for a number. */
export const noise = (x, seed = 0) => { const h = (n) => { const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(h(i), h(i + 1), u) * 2 - 1; };

export class Field {
  /** P, N: points and directions, three numbers each. only: the numbers of the points to look at. */
  constructor(P, N, { cell = 0.035, only } = {}) {
    const n = P.length / 3; Object.assign(this, { P, N, cell, head: new Int32Array(16384).fill(-1), next: new Int32Array(n) });
    const c = 1 / cell, put = (i) => { const k = this.key(Math.floor(P[i * 3] * c), Math.floor(P[i * 3 + 1] * c), Math.floor(P[i * 3 + 2] * c)); this.next[i] = this.head[k]; this.head[k] = i; }; if (only) for (let i = 0; i < only.length; i++) put(only[i]); else for (let i = 0; i < n; i++) put(i);
  }
  key(a, b, c) { return (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & 16383; }
  /** The nearest point within reach, or -1. */
  near(x, y, z, reach = 0.1) {
    const { P, cell, head, next } = this, R = Math.ceil(reach / cell), X = Math.floor(x / cell), Y = Math.floor(y / cell), Z = Math.floor(z / cell); let best = -1, d = reach * reach;
    for (let r = 0; r <= R; r++) {
      for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const edge = Math.abs(a) === r || Math.abs(b) === r; for (let c = -r; c <= r; c += edge || !r ? 1 : 2 * r) for (let i = head[this.key(X + a, Y + b, Z + c)]; i >= 0; i = next[i]) { const u = P[i * 3] - x, v = P[i * 3 + 1] - y, w = P[i * 3 + 2] - z, q = u * u + v * v + w * w; if (q < d) { d = q; best = i; } } }
      if (best >= 0 && d < r * r * cell * cell) break;
    }
    return best;
  }
  /** Push a point out, until it is `gap` above the skin. Changes p. */
  out(p, gap, reach = 0.12) { const i = this.near(p[0], p[1], p[2], reach); if (i < 0) return -1; const { P, N } = this, d = (p[0] - P[i * 3]) * N[i * 3] + (p[1] - P[i * 3 + 1]) * N[i * 3 + 1] + (p[2] - P[i * 3 + 2]) * N[i * 3 + 2]; if (d < gap) for (let j = 0; j < 3; j++) p[j] += N[i * 3 + j] * (gap - d); return i; }
}
