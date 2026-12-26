// A tall grown-up with a cute face. Every body reads the same pose as the other characters of the library, so all actions, feelings and lips work.
// Lengths inside are 4 units for each centimetre of the animal's height, so everybody is in the right size beside everybody else.
export const UNITS = 4, SCALE = 0.625;
export default ({ stage, look }) => {
  const { TAU, at, blink, clamp, curve, hash, mix, oval } = stage, PI = Math.PI, NIGHT = "#1f1020", GOLD = "#f2b63c", LIGHT = [0.7, -0.6];

  // ---- Pens ----
  const poly = (c, points) => { c.beginPath(); points.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); };
  /** One solid shape: a soft shade on the left, a thin warm light on the right, and a line in a darker tone of its own colour. */
  const S = (c, k, path, fill, o = {}) => look.paint(c, k, path, fill, { shade: o.shade === null ? null : o.shade || "rgba(48,12,60,0.2)", rim: o.rim === null ? null : o.rim || "rgba(255,214,150,0.4)", line: o.line === null ? null : k(o.line || mix(fill, NIGHT, 0.66)), width: o.width || 5, size: o.size || 110, light: LIGHT, detail: o.detail }, {});
  const line = (c, k, colour, width, path) => { c.save(); c.strokeStyle = k(colour); c.lineWidth = width; c.lineCap = c.lineJoin = "round"; c.beginPath(); path(); c.stroke(); c.restore(); };
  const dot = (c, k, x, y, rx, colour, ry = rx, turn = 0) => { oval(c, x, y, rx, ry, turn); c.fillStyle = k(colour); c.fill(); };
  const faint = (c, alpha, draw) => { c.save(); c.globalAlpha *= alpha; draw(); c.restore(); };

  // ---- Arms and legs ----
  /** Where the elbow or the knee is. */
  const joint = ([ax, ay], [bx, by], upper, lower, bend) => {
    const dx = bx - ax, dy = by - ay, far = Math.hypot(dx, dy) || 1, d = clamp(far, Math.abs(upper - lower) + 1, upper + lower - 1), ux = dx / far, uy = dy / far;
    const a = (upper * upper - lower * lower + d * d) / (2 * d), h = Math.sqrt(Math.max(0, upper * upper - a * a));
    return { mid: [ax + ux * a - uy * h * bend, ay + uy * a + ux * h * bend], end: [ax + ux * d, ay + uy * d] };
  };
  /** Points along a bent limb, round at the joint: [x, y, angle, u] with u from 0 to 1. A limb that folds sharply becomes two parts, so that the lower one lies over the upper one. */
  const run = (a, m, b, n = 26) => {
    const turned = (v) => v.map((q, i) => { const s = v[Math.max(0, i - 1)], e = v[Math.min(v.length - 1, i + 1)]; return [q[0], q[1], Math.atan2(e[1] - s[1], e[0] - s[0]), q[2]]; }), way = (p, q, from) => turned(Array.from({ length: n / 2 + 1 }, (_, i) => { const u = i / (n / 2); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, from + u / 2]; }));
    const bend = Math.abs(Math.atan2(Math.sin(Math.atan2(b[1] - m[1], b[0] - m[0]) - Math.atan2(m[1] - a[1], m[0] - a[0])), Math.cos(Math.atan2(b[1] - m[1], b[0] - m[0]) - Math.atan2(m[1] - a[1], m[0] - a[0])))); if (bend > 1.35) return [way(a, m, 0), way(m, b, 0.5)];
    const near = (p, q, r) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] + (q[0] - p[0]) * r / l, p[1] + (q[1] - p[1]) * r / l]; }, r = Math.min(Math.hypot(m[0] - a[0], m[1] - a[1]), Math.hypot(b[0] - m[0], b[1] - m[1])) * 0.32, p = near(m, a, r), q = near(m, b, r), out = [];
    for (let i = 0; i <= n; i++) { const u = i / n, v = (u - 0.4) / 0.2; out.push([...[0, 1].map((j) => (u < 0.4 ? a[j] + (p[j] - a[j]) * u / 0.4 : u <= 0.6 ? (1 - v) ** 2 * p[j] + 2 * v * (1 - v) * m[j] + v * v * q[j] : q[j] + (b[j] - q[j]) * (u - 0.6) / 0.4)), u]); }
    return [turned(out)];
  };
  /** Cloth or fur around a limb, from u0 to u1. widths: half the thickness at even steps from the shoulder to the wrist. */
  const tube = (c, k, points, widths, fill, { from = 0, to = 1, grow = 0, ...o } = {}) => {
    const part = points.filter((p) => p[3] >= from - 1e-6 && p[3] <= to + 1e-6); if (part.length < 3) return; const w = (u) => { const x = u * (widths.length - 1), i = Math.min(widths.length - 2, Math.floor(x)), f = x - i, e = f * f * (3 - 2 * f); return widths[i] + (widths[i + 1] - widths[i]) * e + grow; };
    const side = (s) => part.map(([x, y, t, u]) => [x - Math.sin(t) * w(u) * s, y + Math.cos(t) * w(u) * s]), L = side(1), R = side(-1).reverse(), end = part.at(-1), start = part[0];
    S(c, k, () => { c.beginPath(); L.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); if (end === points.at(-1)) c.arc(end[0], end[1], w(end[3]), end[2] + PI / 2, end[2] - PI / 2, true); else { const l = w(end[3]) * 0.3; c.quadraticCurveTo(end[0] + Math.cos(end[2]) * l, end[1] + Math.sin(end[2]) * l, ...R[0]); } R.forEach((p) => c.lineTo(...p)); if (start === points[0]) c.arc(start[0], start[1], w(start[3]), start[2] - PI / 2, start[2] + PI / 2, true); c.closePath(); }, fill, { size: 44, ...o });
  };
  const stripesOn = (c, k, points, width, colour, from = 0) => () => { for (let i = 3; i < points.length - 2; i += 4) if (points[i][3] >= from) { const [x, y, t] = points[i]; at(c, x, y, t, 1, 1, () => { for (const s of [-1, 1]) { c.fillStyle = k(colour); poly(c, [[-6, s * width * 1.5], [7, s * width * 1.5], [2 + s * 2, s * width * 0.12]]); c.fill(); } }); } };

  /** A soft cartoon hand: palm, thumb and three fingers. Drawn along the arm. */
  const hand = (c, k, [x, y], turn, s, q, fist) => at(c, x, y, turn, q.paw, q.paw * s, () => {
    const skin = q.hand || q.fur, tip = q.hoof && q.fingers;
    if (fist) { S(c, k, () => curve(c, [[-8, -18], [16, -22], [34, -13], [36, 8], [20, 20], [-8, 17]]), skin, { size: 34 }); for (const o of [-8, 3]) line(c, k, mix(skin, NIGHT, 0.45), 3, () => { c.moveTo(24, o); c.lineTo(35, o + 1); }); return; }
    S(c, k, () => curve(c, [[2, 10], [20, 17], [33, 30], [26, 37], [12, 31], [-2, 21]]), skin, { size: 22 });
    S(c, k, () => curve(c, [[-8, -16], [14, -20], [40, -17], [55, -9], [57, 1], [47, 11], [26, 18], [-8, 15]]), skin, { size: 40, detail: () => { if (tip) dot(c, k, 58, -3, 15, q.hoof, 22); } });
    for (const o of [-6, 4]) line(c, k, mix(skin, NIGHT, 0.45), 3, () => { c.moveTo(34, o - 1); c.quadraticCurveTo(44, o - 1, 53, o); });
  });
  const shoe = (c, k, [x, y], dir, q) => at(c, x, y, 0, dir * (q.foot || 1), q.foot || 1, () => {
    if (q.skirt && q.hoof) { S(c, k, () => curve(c, [[-13, -34], [13, -34], [20, -6], [28, 10], [-14, 10]]), q.fur, { size: 30, detail: () => { c.fillStyle = k(q.hoof); c.fillRect(-30, -8, 80, 40); } }); return; }
    S(c, k, () => { c.beginPath(); c.moveTo(-24, -30); c.lineTo(20, -30); c.bezierCurveTo(26, -14, 46, -12, 58, -2); c.bezierCurveTo(70, 8, 66, 18, 56, 18); c.lineTo(-24, 18); c.bezierCurveTo(-32, 10, -30, -14, -24, -30); c.closePath(); }, q.shoe, { size: 44, detail: () => { c.fillStyle = k(q.sole || "#f3e7d0"); c.fillRect(-60, 9, 160, 30); line(c, k, mix(q.shoe, "#ffffff", 0.3), 3.4, () => { c.moveTo(18, -14); c.lineTo(32, -20); c.moveTo(27, -8); c.lineTo(41, -14); }); } });
  });

  // ---- Fur ----
  /** A mane of round, soft locks that hang a little. The wind moves each one. */
  const mane = (c, k, p, { r, n, tip = 1.16, drop = 1.12, colour, seed = 1, streak }) => {
    const step = TAU / n, V = (a, m) => { const down = Math.max(0, Math.sin(a)); return [Math.cos(a) * r * m, Math.sin(a) * r * m * (1 + down * (drop - 1))]; };
    S(c, k, () => { c.beginPath(); for (let i = 0; i < n; i++) { const a = -PI / 2 + i * step, wind = Math.sin(p.time * 1.3 + i * 0.9) * 0.035, hang = 0.3 * step * Math.cos(a + step / 2), t = a + step / 2 + hang + wind, long = tip * (0.95 + 0.12 * hash(i + seed)); if (!i) c.moveTo(...V(a, 0.9)); c.bezierCurveTo(...V(a + step * 0.02, 1.12), ...V(t - step * 0.32, long), ...V(t, long)); c.bezierCurveTo(...V(t + step * 0.16, long * 0.98), ...V(a + step, 1.04), ...V(a + step, 0.9)); } c.closePath(); }, colour, { size: 150, detail: () => { if (streak) for (let i = 0; i < n; i++) { const a = -PI / 2 + (i + 0.5) * step; line(c, k, streak, 6, () => { c.moveTo(...V(a, 0.72)); c.quadraticCurveTo(...V(a + 0.05, 0.88), ...V(a + 0.3 * step * Math.cos(a), 1.02)); }); } } });
  };
  const lock = (c, k, x, y, angle, long, wide, colour) => at(c, x, y, angle, 1, 1, () => S(c, k, () => { c.beginPath(); c.moveTo(-8, 0); c.bezierCurveTo(long * 0.15, -wide * 1.5, long * 0.75, -wide * 1.1, long, wide * 0.25); c.bezierCurveTo(long * 0.7, wide * 0.55, long * 0.2, wide, -8, 0); c.closePath(); }, colour, { size: 34, width: 4 }));

  // ---- The face. 0, 0 is between the eyes, the top of the skull is at -78 and the chin at 72 ----
  /** Large bright eyes. The lid is fur, so a sleepy or sly look keeps the round shape. */
  const eyes = (c, k, p, q) => {
    const { gap = 34, y = 2, w = 19, h = 24, iris, tilt = 0.06 } = q.eye;
    for (const s of [-1, 1]) at(c, s * gap + p.look[0] * 1.5, y, 0, s, 1, () => at(c, 0, 0, -tilt, 1, 1, () => {
      const shut = clamp(Math.max(p.lid, blink(p.time, p.seed + 2)) + (q.lid || 0) * (p.wide > 1.1 ? 0 : 1)), H = h * (0.6 + 0.4 * p.wide), closed = shut > 0.86 || p.glad > 0.6, lash = q.lash ? 7 : 6;
      if (closed) { line(c, k, NIGHT, 6.5, () => { c.moveTo(-w, 4); c.quadraticCurveTo(0, p.glad > 0.6 ? -17 : 15, w, 4); }); if (q.lash) line(c, k, NIGHT, 4.6, () => { c.moveTo(w - 2, 3); c.lineTo(w + 8, -3); }); }
      else {
        const white = () => { c.beginPath(); c.moveTo(-w, H * 0.12); c.bezierCurveTo(-w * 0.95, -H * 1.12, w * 0.95, -H * 1.2, w, H * 0.02); c.bezierCurveTo(w * 0.95, H * 1.02, -w * 0.85, H * 1.08, -w, H * 0.12); c.closePath(); }, lx = p.look[0] * s * w * 0.3, ly = p.look[1] * H * 0.22 + 1, r = Math.min(w, h) * 0.84, top = -H * 0.92 + shut * H * 1.75;
        c.save(); white(); c.fillStyle = k("#fffaf0"); c.fill(); c.clip(); dot(c, k, lx, ly, r, mix(iris, NIGHT, 0.45), r * 1.12); dot(c, k, lx, ly + 2, r * 0.86, iris, r * 0.96); dot(c, k, lx, ly + r * 0.5, r * 0.56, mix(iris, "#ffffff", 0.35), r * 0.4); dot(c, k, lx, ly, r * 0.52, "#150a12", r * 0.62); dot(c, (v) => v, lx + s * r * 0.36, ly - r * 0.46, r * 0.32, "#ffffff"); dot(c, (v) => v, lx - s * r * 0.36, ly + r * 0.48, r * 0.15, "rgba(255,255,255,.85)");
        faint(c, 0.2, () => { c.fillStyle = NIGHT; c.fillRect(-w * 2, -H * 2, w * 4, H * 2 + top + 9); }); if (shut > 0.04) { c.fillStyle = k(q.lidColour || mix(q.fur, NIGHT, 0.1)); c.beginPath(); c.moveTo(-w * 2, -H * 3); c.lineTo(w * 2, -H * 3); c.lineTo(w * 2, top); c.quadraticCurveTo(0, top - 7, -w * 2, top); c.fill(); line(c, k, NIGHT, 6, () => { c.moveTo(-w * 1.5, top + 1); c.quadraticCurveTo(0, top - 7, w * 1.5, top + 1); }); } c.restore();
        line(c, k, NIGHT, lash, () => { c.moveTo(-w, H * 0.1); c.bezierCurveTo(-w * 0.95, -H * 1.12, w * 0.95, -H * 1.2, w, H * 0.02); }); line(c, k, mix(q.fur, NIGHT, 0.6), 2.6, () => { c.moveTo(-w * 0.6, H * 0.74); c.quadraticCurveTo(0, H * 1.0, w * 0.75, H * 0.58); });
        if (q.lash) for (const [a, b, d, e] of [[0.98, -0.12, 11, -5], [0.86, -0.46, 10, -10], [0.62, -0.72, 6, -12]]) line(c, k, NIGHT, 4.6, () => { c.moveTo(w * a, H * b); c.quadraticCurveTo(w * a + d * 0.7, H * b + e * 0.2, w * a + d, H * b + e); });
      }
      if (p.tears) { const r = (p.time * 0.6 + (s > 0 ? 0.5 : 0)) % 1; faint(c, Math.sin(r * PI), () => dot(c, k, 0, h + r * 40, 5, "#a8e2ff", 8)); }
    }));
  };
  const brows = (c, k, p, q) => { const { gap = 34, y = 2, h = 24 } = q.eye, { colour = mix(q.fur, NIGHT, 0.62), width = 9, w = 17, up = 13, arch = 6 } = q.brow || {}; for (const s of [-1, 1]) line(c, k, colour, width, () => { const lift = (p.wide - 1) * 20, b = p.brow * 9 - (q.brow?.cross || 0) * 8, Y = y - h - up - lift; c.moveTo(s * (gap - w), Y - b + 3); c.quadraticCurveTo(s * gap, Y - arch - Math.abs(p.brow) * 1.5, s * (gap + w), Y + b * 0.6 + 2); }); };
  /** Lips under the nose. Closed: a soft smile. Open: a tongue, and two small teeth for the cats. */
  const mouth = (c, k, p, { x = 0, y, w, teeth }) => {
    const d = clamp(p.open) * 27, W = w * (1 - 0.3 * Math.abs(Math.min(0, p.round)) + 0.1 * Math.max(0, p.round)), up = p.smile * 9;
    if (d > 2.5) { const lips = () => { c.beginPath(); c.moveTo(x - W, y - up); c.quadraticCurveTo(x, y + 8, x + W, y - up); c.bezierCurveTo(x + W * 0.95, y + d * 0.8, x + W * 0.5, y + d + 7, x, y + d + 7); c.bezierCurveTo(x - W * 0.5, y + d + 7, x - W * 0.95, y + d * 0.8, x - W, y - up); c.closePath(); }; c.save(); lips(); c.fillStyle = k("#5a1426"); c.fill(); c.clip(); dot(c, k, x, y + d + 8, W * 0.62, "#ee7683", d * 0.5); if (teeth) for (const s of [-1, 1]) { c.fillStyle = k("#fffaf0"); poly(c, [[x + s * W * 0.66, y - 6], [x + s * W * 0.32, y - 2], [x + s * W * 0.48, y + 10]]); c.fill(); } c.restore(); c.save(); lips(); c.strokeStyle = k("#3a1420"); c.lineWidth = 4; c.lineJoin = "round"; c.stroke(); c.restore(); return; }
    line(c, k, "#3a1420", 4.6, () => { c.moveTo(x - W, y - up); c.quadraticCurveTo(x - W * 0.5, y + 6, x, y); c.quadraticCurveTo(x + W * 0.5, y + 6, x + W, y - up); }); for (const s of [-1, 1]) line(c, k, "#3a1420", 3.6, () => { c.moveTo(x + s * (W + 3), y - up - 4); c.quadraticCurveTo(x + s * (W + 1), y - up + 1, x + s * (W - 4), y - up + 2); });
  };
  const blush = (c, k, p, x, y, colour, strength) => { for (const s of [-1, 1]) faint(c, p.blush ? 0.6 : strength, () => dot(c, k, s * x, y, 15, colour, 9)); };
  const nose = (c, k, x, y, w, colour) => { S(c, k, () => curve(c, [[x - w, y - w * 0.42], [x, y - w * 0.62], [x + w, y - w * 0.42], [x + w * 0.62, y + w * 0.34], [x, y + w * 0.72], [x - w * 0.62, y + w * 0.34]]), colour, { size: 14, width: 3.4, rim: null, shade: null }); dot(c, (v) => v, x + w * 0.3, y - w * 0.26, w * 0.24, "rgba(255,255,255,.75)", w * 0.14); };
  const SKULL = { round: [[0, -78], [44, -68], [72, -32], [77, 8], [66, 42], [34, 66], [0, 72], [-34, 66], [-66, 42], [-77, 8], [-72, -32], [-44, -68]], strong: [[0, -81], [43, -70], [71, -35], [76, 4], [67, 38], [42, 64], [0, 76], [-42, 64], [-67, 38], [-76, 4], [-71, -35], [-43, -70]], fine: [[0, -80], [38, -70], [66, -36], [70, 0], [56, 34], [28, 62], [0, 70], [-28, 62], [-56, 34], [-70, 0], [-66, -36], [-38, -70]] };

  const HEADS = {
    /** Lion, lioness, tiger, panther and hyena. */
    cat: (c, k, p, q) => {
      const lx = p.look[0] * 3, big = q.ear || 1;
      for (const s of [-1, 1]) at(c, s * 56, -58, s * 0.12 + 0.03 * Math.sin(p.time * 1.9 + s), big, big, () => { S(c, k, () => oval(c, 0, 0, 27, 28), q.fur, { size: 40 }); dot(c, k, 0, 5, 15, q.inner || mix(q.fur, "#d0606a", 0.45), 17); });
      if (q.ruff) for (const s of [-1, 1]) S(c, k, () => curve(c, [[s * 58, -14], [s * 92, 12], [s * 82, 22], [s * 94, 42], [s * 72, 46], [s * 72, 66], [s * 44, 58]]), q.ruff, { size: 40 });
      S(c, k, () => curve(c, SKULL[q.skull || "strong"]), q.fur, { size: 130, detail: () => {
        if (q.mask) for (const s of [-1, 1]) dot(c, k, s * 34, -26, 22, q.mask, 17, s * 0.2); dot(c, k, 0, 62, 48, q.pale, 32);
        if (q.stripes) { c.fillStyle = k(q.stripes); for (const v of [[[-7, -82], [7, -82], [0, -44]], [[-30, -80], [-18, -82], [-14, -50]], [[30, -80], [18, -82], [14, -50]], ...[-1, 1].flatMap((s) => [[[s * 82, -20], [s * 82, -4], [s * 58, -8]], [[s * 82, 8], [s * 80, 24], [s * 56, 14]], [[s * 70, 34], [s * 60, 50], [s * 46, 34]]])]) { poly(c, v); c.fill(); } }
        if (q.spots) for (const [x, y, r] of [[-46, -46, 6], [46, -48, 7], [-22, -62, 5], [24, -62, 6], [-64, 14, 6], [64, 18, 6], [-54, 34, 5], [54, 36, 5]]) dot(c, k, x, y, r, q.spots);
      } });
      blush(c, k, p, 53, 32, q.blush || "#f0705a", 0.26);
      for (const s of [-1, 1]) S(c, k, () => oval(c, lx + s * 14, 41, 21, 16, s * 0.14), q.pale, { size: 26, line: null, rim: null, shade: null });
      mouth(c, k, p, { x: lx, y: 51, w: q.grin || 23, teeth: true }); line(c, k, "#3a1420", 4, () => { c.moveTo(lx, 37); c.lineTo(lx, 50); }); nose(c, k, lx, 29, 13, q.nose || "#7a3036");
      for (const s of [-1, 1]) for (const [x, y] of [[17, 40], [24, 37], [22, 44]]) dot(c, k, lx + s * x, y, 1.9, "#7a4a40");
      if (q.beard) { const d = clamp(p.open) * 26; S(c, k, () => curve(c, [[lx - 20, 66 + d], [lx, 71 + d], [lx + 20, 66 + d], [lx + 14, 88 + d], [lx + 1, 108 + d], [lx - 13, 89 + d]]), q.beard, { size: 30 }); }
      eyes(c, k, p, q); brows(c, k, p, q);
    },
    /** Deer: a small soft nose, a slim chin, and long ears that listen. */
    deer: (c, k, p, q) => {
      const lx = p.look[0] * 3;
      for (const s of [-1, 1]) at(c, s * 58, -36, s * (1.2 + 0.05 * Math.sin(p.time * 1.7 + s) + 0.12 * Math.max(0, p.brow)), 1, 1, () => { S(c, k, () => curve(c, [[-15, 10], [-25, -30], [-14, -66], [0, -88], [15, -64], [24, -28], [15, 10]]), q.fur, { size: 50 }); S(c, k, () => curve(c, [[-7, 0], [-14, -30], [0, -70], [13, -28], [7, 0]]), q.inner || "#f3b3a0", { line: null, rim: null, size: 26 }); });
      S(c, k, () => curve(c, SKULL.fine), q.fur, { size: 130, detail: () => { dot(c, k, 0, 58, 36, q.pale, 38); for (const s of [-1, 1]) { dot(c, k, s * 34, -28, 19, mix(q.fur, q.pale, 0.5), 11, s * 0.2); for (const [x, y, r] of [[54, 22, 3.6], [47, 32, 3], [58, 32, 2.6]]) dot(c, k, s * x, y, r, q.spots || "#fff3df"); } } });
      blush(c, k, p, 47, 34, "#f26a62", q.lash ? 0.34 : 0.16);
      mouth(c, k, p, { x: lx, y: 51, w: q.grin || 15 }); line(c, k, "#3a1420", 3.4, () => { c.moveTo(lx, 38); c.lineTo(lx, 50); }); nose(c, k, lx, 30, 12, q.nose || "#4a2028"); if (q.beard) S(c, k, () => curve(c, [[-24, 62], [0, 66], [24, 62], [22, 98], [2, 136], [-20, 100]]), q.beard, { size: 44, detail: () => { for (const x of [-9, 2, 11]) line(c, k, mix(q.beard, NIGHT, 0.22), 3, () => { c.moveTo(x, 74); c.quadraticCurveTo(x + 2, 96, x * 0.4, 116); }); } });
      eyes(c, k, p, q); brows(c, k, p, q);
    },
    monkey: (c, k, p, q) => {
      for (const s of [-1, 1]) { S(c, k, () => oval(c, s * 80, 2, 25, 28), q.fur, { size: 34 }); dot(c, k, s * 81, 4, 15, q.pale, 18); }
      S(c, k, () => curve(c, [[-8, -78], [-2, -98], [8, -84], [22, -94], [26, -76], [60, -52], [76, -8], [68, 38], [36, 66], [0, 72], [-36, 66], [-68, 38], [-76, -8], [-60, -52], [-32, -74]]), q.fur, { size: 130 });
      S(c, k, () => curve(c, [[0, -34], [26, -46], [56, -28], [60, 6], [54, 38], [30, 60], [0, 65], [-30, 60], [-54, 38], [-60, 6], [-56, -28], [-26, -46]]), q.pale, { size: 70, line: null, rim: null });
      blush(c, k, p, 45, 32, "#f0705a", 0.32); for (const s of [-1, 1]) dot(c, k, s * 5 + p.look[0] * 3, 29, 3, "#6a3028", 3.8); line(c, k, "#b87450", 3, () => { c.moveTo(-12, 25); c.quadraticCurveTo(0, 18, 12, 25); }); mouth(c, k, p, { x: p.look[0] * 3, y: 46, w: 25 }); eyes(c, k, p, q); brows(c, k, p, q);
    },
    bear: (c, k, p, q) => {
      for (const s of [-1, 1]) { S(c, k, () => oval(c, s * 60, -58, 27), q.fur, { size: 40 }); dot(c, k, s * 60, -54, 14, q.pale); }
      S(c, k, () => curve(c, [[0, -78], [48, -68], [76, -30], [86, 14], [74, 50], [38, 70], [0, 75], [-38, 70], [-74, 50], [-86, 14], [-76, -30], [-48, -68]]), q.fur, { size: 140 });
      blush(c, k, p, 60, 32, "#f0705a", 0.32); S(c, k, () => oval(c, p.look[0] * 3, 40, 36, 27), q.pale, { size: 46, line: null, rim: null }); mouth(c, k, p, { x: p.look[0] * 3, y: 50, w: 19 }); line(c, k, "#3a1420", 4, () => { c.moveTo(p.look[0] * 3, 34); c.lineTo(p.look[0] * 3, 49); }); nose(c, k, p.look[0] * 3, 25, 16, "#2f1a1e"); eyes(c, k, p, q); brows(c, k, p, q);
    },
    squirrel: (c, k, p, q) => {
      for (const s of [-1, 1]) at(c, s * 46, -58, s * 0.24 + 0.04 * Math.sin(p.time * 2.3 + s), 1, 1, () => { S(c, k, () => curve(c, [[-19, 14], [-19, -18], [-5, -50], [4, -72], [9, -46], [20, -16], [19, 14]]), q.fur, { size: 34 }); S(c, k, () => curve(c, [[-9, 6], [-9, -16], [1, -38], [10, -14], [9, 6]]), "#f0ae98", { line: null, rim: null, size: 16 }); });
      S(c, k, () => curve(c, [[0, -78], [44, -68], [70, -34], [76, 6], [74, 38], [40, 64], [0, 68], [-40, 64], [-74, 38], [-76, 6], [-70, -34], [-44, -68]]), q.fur, { size: 130, detail: () => { for (const s of [-1, 1]) dot(c, k, s * 36, 44, 36, q.pale, 30); dot(c, k, 0, 40, 22, q.pale, 24); for (const x of [-13, 0, 13]) line(c, k, mix(q.fur, NIGHT, 0.42), 6, () => { c.moveTo(x * 0.6, -84); c.lineTo(x, -50); }); } });
      blush(c, k, p, 53, 34, "#f0605a", 0.4); mouth(c, k, p, { x: p.look[0] * 3, y: 44, w: 18 }); c.save(); c.translate(p.look[0] * 3, 0); S(c, k, () => { c.beginPath(); c.roundRect(-8, 44, 16, 13, 3); }, "#fffaf0", { size: 14, width: 3, rim: null, shade: null, line: "#8a5a50" }); line(c, k, "#8a5a50", 2.2, () => { c.moveTo(0, 45); c.lineTo(0, 56); }); nose(c, k, 0, 29, 9, "#6a2a36"); c.restore(); eyes(c, k, p, q); brows(c, k, p, q);
    },
    /** An old tortoise: a smooth round head, a small beak, wrinkles and half-moon glasses. */
    tortoise: (c, k, p, q) => {
      const lx = p.look[0] * 3; S(c, k, () => curve(c, SKULL.round), q.fur, { size: 130, detail: () => { dot(c, k, 0, 66, 56, q.pale, 28); for (const [x, y, r] of [[-30, -58, 7], [-9, -67, 9], [15, -64, 7], [36, -52, 6], [-46, -42, 5]]) dot(c, k, x, y, r, mix(q.fur, NIGHT, 0.15), r * 0.8); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) line(c, k, mix(q.fur, NIGHT, 0.3), 3, () => { c.moveTo(s * 60, 14 + i * 10); c.quadraticCurveTo(s * 67, 17 + i * 10, s * 72, 10 + i * 10); }); } });
      blush(c, k, p, 52, 36, "#f0806a", 0.3); mouth(c, k, p, { x: lx, y: 47, w: 26 }); for (const s of [-1, 1]) dot(c, k, lx + s * 5, 29, 2.6, "#4a4028"); eyes(c, k, p, q);
      for (const s of [-1, 1]) { faint(c, 0.16, () => dot(c, k, s * 33, 13, 26, "#e8f6ff", 20)); line(c, k, "#c9952e", 4.4, () => { c.moveTo(s * 33 - 27, 8); c.lineTo(s * 33 + 27, 8); c.arc(s * 33, 8, 27, 0, PI); }); } brows(c, k, p, q);
    },
  };

  /** What the clothes, the hair and the tail are drawn with. The 3D stage (solid-sheru.js) uses the same tools, and turns every shape into a solid one. */
  const tools = (c, k, p, q) => ({ c, k, p, q, mix, NIGHT, GOLD, S: (path, f, x) => S(c, k, path, f, x), line: (f, w, path) => line(c, k, f, w, path), dot: (...v) => dot(c, k, ...v), curve: (v) => () => curve(c, v), poly: (v) => () => poly(c, v), lock: (...v) => lock(c, k, ...v), mane: (v) => mane(c, k, p, v), faint: (a, f) => faint(c, a, f), at: (x, y, t, f, sx = 1, sy = sx) => at(c, x, y, t, sx, sy, f), hash, clamp, oval: (...v) => () => oval(c, ...v), box: (...v) => () => { c.beginPath(); c.roundRect(...v); } });
  /**
   * A whole grown-up. tall: centimetres to the top of the head or mane. head: the size of the head. top: how far the head rises over its middle.
   * sw, ww, hw: half the shoulders, waist and hips. legs: how much of the height is leg. arm, leg: half the thickness.
   */
  const person = (o) => {
    const q = { head: 1, top: 78, sw: 90, ww: 56, hw: 56, legs: 0.5, arm: 20, leg: 28, neck: 14, reach: 1, paw: 1, sleeve: 1, eye: {}, ...o }, T = q.tall * UNITS;
    const draw = (c, p, k) => at(c, 0, -30 * (p.sit || 0), 0, SCALE, SCALE, () => {
      const kit = tools(c, k, p, q);
      const sit = p.sit || 0, walk = p.step ? 1 : 0, f = p.step * TAU, bob = walk * Math.cos(f * 2) * 5, breathe = Math.sin(p.time * 1.5 + p.seed) * 2.4, sway = Math.sin(p.time * 0.8 + p.seed) * 2.4, shift = (q.shift || 0) * (walk || sit ? 0 : 1);
      const headY = -T + q.top * q.head + sit * 0.3 * T * q.legs, shoulder = headY + 72 * q.head + q.neck - breathe * 0.6, hip = -T * q.legs + sit * 0.3 * T * q.legs, body = hip - shoulder, m = { headY, shoulder, hip, body, T, shift, sway }; Object.assign(kit, m);
      const headOn = (f) => at(c, sway * 0.5 + p.look[0] * 3 + (q.lead || 0), headY + p.look[1] * 2 + bob * 0.5, p.turn * 0.8 + (p.look[0] || 0) * 0.02 + (p.tilt || 0), q.head, q.head, f);
      if (q.tail) q.tail(kit); if (q.behind) q.behind(kit); if (q.back) headOn(() => q.back(kit));
      // Legs
      const half = (T * q.legs - 34) / 2; for (const s of [-1, 1]) {
        const a = walk * Math.sin(f + (s > 0 ? PI : 0)), lift = walk * Math.max(0, Math.cos(f + (s > 0 ? PI : 0))) * 32, from = [shift + s * q.hw * 0.5, hip + bob * 0.4 + 6], foot = [s * (q.hw * 0.52 + (q.stance ?? 12) + sit * 30) + a * 58, -30 - lift], j = joint(from, foot, half + 4, half + 4, sit ? -s : walk ? -1 : -s * 0.5), L = q.leg;
        shoe(c, k, [j.end[0], j.end[1] + 12], walk ? 1 : s, q); if (q.skirt) continue; const ways = run(from, j.mid, j.end);
        for (const way of ways) tube(c, k, way, [L * 1.18, L * 1.14, L * 0.84, L * 0.84, L * (q.cuffs || 0.62)], q.pants, { to: 0.97, detail: () => { if (ways.length === 1) line(c, k, mix(q.pants, NIGHT, 0.34), 3.4, () => { const [x, y] = way[13]; c.moveTo(x - L * 0.4, y - 4); c.quadraticCurveTo(x, y + 5, x + L * 0.45, y - 5); }); if (q.seams) line(c, k, q.seams, 2.6, () => { way.forEach(([x, y], i) => (i ? c.lineTo(x + s * L * 0.6, y) : c.moveTo(x + s * L * 0.6, y))); }); } }); if (q.turnup) tube(c, k, ways.at(-1), [L * 0.7, L * 0.7], q.turnup, { from: 0.92, to: 0.99, grow: 2 }); }
      if (q.skirt) { const w = Math.sin(p.time * 1.7) * 5 + walk * Math.sin(f) * 14, low = -36 + sit * 10, H = q.hw * (q.flare || 1.7), gold = q.trim || GOLD; S(c, k, () => curve(c, [[shift - q.ww * 0.98, hip - 34], [shift + q.ww * 0.98, hip - 34], [shift + q.hw * 1.08, hip + 26], [H * 0.86 + w * 0.6, (hip + low) * 0.42 + low * 0.16], [H + w, low], [0, low + 13], [-H + w, low], [-H * 0.86 + w * 0.6, (hip + low) * 0.42 + low * 0.16], [shift - q.hw * 1.08, hip + 26]]), q.skirt, { size: 170, detail: () => {
        for (let i = -4; i <= 4; i++) line(c, k, mix(q.skirt, i % 2 ? NIGHT : "#ffffff", 0.14), 7, () => { c.moveTo(shift + i * q.ww * 0.2, hip); c.quadraticCurveTo(i * H * 0.17, (hip + low) / 2, i * H * 0.235 + w, low + 14); }); const hem = (up, width, colour) => line(c, k, colour, width, () => { c.moveTo(-H * 1.15 + w, low - up); c.quadraticCurveTo(w, low + 26 - up, H * 1.15 + w, low - up); }); hem(8, 17, gold); hem(32, 4, gold); for (let i = -9; i <= 9; i++) dot(c, k, i * H * 0.115 + w, low - 33 + 13 * (1 - (i / 9) ** 2), 4.6, gold); } }); if (q.drape) q.drape(kit); }
      // Arms: the left one behind the body, the right one in front
      const R = (T * 0.27) * q.reach, reach = (s) => {
        const g = s < 0 ? p.left : p.right, aim = p.aim?.[s < 0 ? 0 : 1], ratio = R / 173, from = [s * (q.sw - q.arm * 0.9) + sway * 0.4, shoulder + q.arm * 1.05], far = Math.max(0, Math.abs(g[0]) - 0.72) * 2.5 * q.sw * Math.sign(g[0]), goal = aim ? aim.map((v) => v / SCALE) : [g[0] * 126 * ratio + s * (q.sw - 72 * ratio) + far, shoulder + (98 + g[1] * 280) * ratio], wide = joint(from, goal, R * 0.52, R * 0.48, -s), down = joint(from, goal, R * 0.52, R * 0.48, s);
        const out = { from, ...(goal[1] < shoulder + 90 && Math.abs(goal[0]) > q.sw * 0.9 && down.mid[1] > wide.mid[1] ? down : wide) };
        // A hand beside the body: the upper arm falls from the shoulder, and does not stick out sideways like the arm of a doll. A hand high above lifts the elbow with it
        const least = aim ? 0 : R * 0.3 * clamp((goal[1] - shoulder) / (R * 0.5) + 1.1) * clamp((Math.abs(goal[0]) / q.sw - 0.8) / 0.25), upper = R * 0.52;
        if (out.mid[1] - from[1] < least) { const mid = [from[0] + s * Math.sqrt(upper * upper - least * least), from[1] + least], dx = goal[0] - mid[0], dy = goal[1] - mid[1], long = Math.hypot(dx, dy) || 1; out.mid = mid; out.end = [mid[0] + dx / long * R * 0.48, mid[1] + dy / long * R * 0.48]; }
        return out;
      };
      const arm = (s, front) => { // front: only the lower half
        const j = reach(s), from = j.from, parts = run(from, j.mid, j.end), t = Math.atan2(j.end[1] - j.mid[1], j.end[0] - j.mid[0]), A = q.arm, W = [A * 1.12, A * 1.16, A * 0.86, A * 0.9, A * 0.6], cloth = q.shirt;
        const palm = () => hand(c, k, j.end, t + (p.wrist?.[s < 0 ? 0 : 1] || 0), s, q, p.fist?.[s < 0 ? 0 : 1]), light = q.cuff || mix(cloth, "#ffffff", 0.16);
        parts.forEach((way, n) => {
          if (front && n < parts.length - 1) return;
          if (n === parts.length - 1) palm();
          if (q.sleeve < 2) tube(c, k, way, W, q.fur, { detail: q.stripes && stripesOn(c, k, way, A, q.stripes, 0.1) });
          if (q.sleeve) { const [end, a, b, g] = { 0.5: [0.31, 0.25, 0.33, 5], 1: [0.54, 0.48, 0.58, 6], 2: [0.97, 0.89, 0.98, 6] }[q.sleeve]; tube(c, k, way, W, cloth, { to: end, grow: 3 }); if (way.at(-1)[3] >= b) tube(c, k, way, W, light, { from: Math.max(a, way[1][3]), to: b, grow: g }); }
        });
        const way = parts.flat();
        if (s > 0 && q.sleeve > 0 && !front && look.plainLook()) { c.save(); c.beginPath(); c.arc(from[0] - A * 0.62, from[1] + A * 0.1, A * 0.98, 0, TAU); c.fillStyle = k(q.shirt); c.fill(); c.restore(); }
        if (q.bangle) for (const [u, colour] of [[23, q.bangle], [24.2, q.bangle2 || "#d8323a"], [25.2, q.bangle]]) { const [x, y, a] = way.at(Math.floor(u) - 27); at(c, x, y, a, 1, 1, () => line(c, k, colour, 5, () => { c.moveTo((u % 1) * 9, -A * 0.74); c.quadraticCurveTo((u % 1) * 9 + 5, 0, (u % 1) * 9, A * 0.74); })); } if (q.wrist && q.wrist.side === s) { const [x, y, a] = way.at(-4); at(c, x, y, a, 1, 1, () => q.wrist.draw(kit, A)); }
        const grip = [(j.end[0] + Math.cos(t) * 26) * SCALE, (j.end[1] + Math.sin(t) * 26) * SCALE]; if (s > 0) p.grip = grip; else p.gripLeft = grip; };
      arm(-1);
      // Neck, body and clothes
      const neck = q.neckWide || q.sw * 0.3, bust = q.woman ? 0.86 : 0.93; S(c, k, () => curve(c, [[-neck, shoulder - 60 * q.head], [neck, shoulder - 60 * q.head], [neck * 1.15, shoulder + 14], [-neck * 1.15, shoulder + 14]]), q.neckFur || q.fur, { size: 50 });
      const low = hip + T * (q.kurta || 0), wave = Math.sin(p.time * 1.4) * 4 + walk * Math.sin(f) * 9, sides = q.kurta ? [[q.hw * 1.05, hip + 10], [q.hw * 1.2 + wave, low - 12], [q.hw * 1.18 + wave, low + 2], [wave, low + 9]] : [[q.hw + shift, hip + 8], [q.hw * 0.94 + shift, hip + 32]], other = q.kurta ? [[-q.hw * 1.18 + wave, low + 2], [-q.hw * 1.2 + wave, low - 12], [-q.hw * 1.05, hip + 10]] : [[-q.hw * 0.94 + shift, hip + 32], [-q.hw + shift, hip + 8]];
      S(c, k, () => curve(c, [[-neck * 1.2, shoulder - 13], [neck * 1.2, shoulder - 13], [q.sw * 0.84, shoulder + 2], [q.sw, shoulder + body * 0.15], [q.sw * bust, shoulder + body * 0.4], [q.ww + shift * 0.5, shoulder + body * 0.74], ...sides, ...other, [-q.ww + shift * 0.5, shoulder + body * 0.74], [-q.sw * bust, shoulder + body * 0.4], [-q.sw, shoulder + body * 0.15], [-q.sw * 0.84, shoulder + 2]]), q.jacket || q.shirt, { size: 170, detail: () => { at(c, 0, shoulder, 0, 1, 1, () => q.wear?.(kit)); if (q.kurta) q.hem?.({ ...kit, low, w: wave }); } });
      if (q.belt) { S(c, k, () => { c.beginPath(); c.roundRect(-q.hw * 1.0 + shift, hip + 6, q.hw * 2, 22, 7); }, q.belt, { size: 40, width: 4 }); S(c, k, () => { c.beginPath(); c.roundRect(-15 + shift, hip + 3, 30, 28, 6); }, "#e8b13e", { size: 20, width: 3.6 }); }
      // An arm that hangs goes under the hair and under a cloth on the shoulder. An arm that is raised, or in front of the chest, goes over them
      const over = () => { if (q.over) at(c, 0, shoulder, 0, 1, 1, () => q.over(kit)); }, reached = reach(1).end, hangs = reached[1] > shoulder + body * 0.3, beside = hangs && reached[0] > q.sw * 0.5;
      if (beside) { arm(1); over(); } else over(); if ((hangs && !beside) || (!hangs && q.veil)) arm(1); // under a veil only the hand of a raised arm comes out in front
      headOn(() => { q.hair?.(kit); HEADS[q.face](c, k, p, q); q.crown?.(kit); });
      if (!hangs && q.veil) { const { mid, end } = reach(1); c.save(); c.beginPath(); c.arc(...end, Math.hypot(end[0] - mid[0], end[1] - mid[1]) + q.arm * 1.4, 0, TAU); c.clip(); arm(1, true); c.restore(); } else if (!hangs) arm(1);
      if (q.front) at(c, 0, shoulder, 0, 1, 1, () => q.front(kit));
    });
    /** Where the shoulders, the waist and the side of the hips are, for a pose that puts a hand there. */
    const chest = -T + (q.top + 72) * q.head + q.neck, low = -T * q.legs, build = { shoulder: chest * SCALE, waist: (low - (low - chest) * 0.04) * SCALE, hip: q.hw * SCALE };
    return { height: T * SCALE, size: 1, kind: "person", tall: q.tall, model: { kind: "tall", q, tools }, paw: q.fur, label: q.label, short: q.short || q.label.split(",")[0], build, tags: ["animal", "adult", "tall", ...(q.tags || [])], draw };
  };
  return { person, S, line, dot, mix, NIGHT, GOLD };
};
