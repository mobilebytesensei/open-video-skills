// The beings of the Ramayana that are more than a human body: Vanaras with tails, bears, the ten heads and twenty arms of Ravana, the great birds, and the golden deer.
// They stand on the body of epic-body.js: hooks draw behind it, on the head and over it. The birds and the deer have drawings of their own and read the same pose.
export default ({ stage }, body) => {
  const { TAU, at, blink, clamp, curve, glow, hash, mix, oval } = stage, { S, line, dot, gem, tube, art, HEADS, CROWN, FRONT, BACK, eyesOf, browsOf, NIGHT, GOLD, DEEP, PALE, SCALE } = body, PI = Math.PI;
  const shape = (c, k, points, fill, o) => S(c, k, () => curve(c, points), fill, { size: 60, width: 3.2, ...o }), fillOf = (c, k, points, colour) => { curve(c, points); c.fillStyle = k(colour); c.fill(); };
  const faint = (c, alpha, draw) => { c.save(); c.globalAlpha *= alpha; draw(); c.restore(); };
  /** Points along a soft curve, in the form that `tube` reads: [x, y, angle, part of the way]. */
  const along = (a, b, d, e, n = 24) => { const v = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, w = 1 - u; return [0, 1].map((j) => w * w * w * a[j] + 3 * w * w * u * b[j] + 3 * w * u * u * d[j] + u * u * u * e[j]).concat(u); }); return v.map(([x, y, u], i) => { const p = v[Math.max(0, i - 1)], q = v[Math.min(n, i + 1)]; return [x, y, Math.atan2(q[1] - p[1], q[0] - p[0]), u]; }); };

  // ---- Vanaras ----
  /** The tail of a Vanara. up: how high its end stands. It follows the steps and the wind. burn: a flame at its end. */
  const tail = ({ colour, up = 1, burn, side = -1 } = {}) => ({ c, k, p, q, hip, HW, T, L, wind, walk, stride }) => {
    const s = side, w = wind * 14 + walk * Math.sin(stride) * 18, y = hip + 26, end = [s * (HW + T * 0.25) + w * 1.6, y - T * 0.2 * up], v = along([s * HW * 0.3, y], [s * (HW + T * 0.2), y + T * 0.2], [s * (HW + T * 0.42) + w, y - T * 0.02], end), fur = colour || q.skin;
    tube(c, k, v, [L * 0.42, L * 0.38, L * 0.34, L * 0.32, L * 0.4], fur, { size: 50 }); shape(c, k, [[-26, 10], [-18, -22], [0, -46], [18, -22], [26, 10], [0, 26]].map(([a, b]) => [end[0] + a * L / 34, end[1] + b * L / 34]), mix(fur, "#fff0d0", 0.3), { size: 40 });
    if (burn) { const f = Math.sin(p.time * 11) * 7; glow(c, end[0], end[1] - 40, 190, "#ff8a2c", 0.6); shape(c, k, [[-34, 18], [-30, -36], [-8 + f, -112], [14, -66], [34 - f, -90], [38, -20], [26, 22]].map(([a, b]) => [end[0] + a, end[1] + b]), "#f0702c", { size: 80 }); fillOf(c, k, [[-16, 12], [-14, -24], [2 + f, -70], [18, -24], [14, 12]].map(([a, b]) => [end[0] + a, end[1] + b]), "#ffd84a"); }
  };
  /** Longer fur on the cheeks, for an older or a wilder Vanara. */
  const cheeks = (colour) => ({ c, k }) => { for (const s of [-1, 1]) shape(c, k, [[s * 52, -30], [s * 92, -20], [s * 82, 4], [s * 100, 22], [s * 82, 36], [s * 88, 60], [s * 60, 62], [s * 38, 78], [s * 34, 40]], colour, { size: 60 }); };

  /** Bears: a round head, a pale muzzle, small ears. */
  HEADS.bear = (c, k, p, q) => {
    const m = [p.look[0] * 7, p.look[1] * 4], pale = q.pale || "#d8b088", d = clamp(p.open) * 15, up = p.smile * 5, dark = mix(q.skin, NIGHT, 0.4);
    for (const s of [-1, 1]) { shape(c, k, [[s * 34, -66], [s * 44, -98], [s * 70, -100], [s * 82, -76], [s * 66, -48]], q.skin); fillOf(c, k, [[s * 48, -68], [s * 54, -86], [s * 68, -86], [s * 72, -72], [s * 62, -58]], mix(q.skin, "#f0a080", 0.4)); }
    S(c, k, () => { c.beginPath(); const n = 34; for (let i = 0; i < n; i++) { const a = i * TAU / n - PI / 2, r = i % 2 ? 1 : 0.94; c[i ? "lineTo" : "moveTo"](Math.cos(a) * 82 * r, Math.sin(a) * 84 * r - 2); } c.closePath(); }, q.skin, { size: 120, detail: () => { for (let i = 0; i < 22; i++) { const a = hash(i) * TAU, r = 54 + hash(i * 3) * 20, x = Math.cos(a) * r, y = Math.sin(a) * r; line(c, k, mix(q.skin, i % 2 ? "#ffffff" : NIGHT, 0.2), 3, () => { c.moveTo(x, y); c.lineTo(x * 1.12, y * 1.12 + 6); }); } } });
    if (d > 1.5) { shape(c, k, [[m[0] - 24, 46], [m[0] + 24, 46], [m[0] + 18, 62 + d], [m[0], 68 + d], [m[0] - 18, 62 + d]], "#5a1420", { size: 20 }); dot(c, k, m[0], 60 + d * 0.8, 11, "#d8606c", 5); shape(c, k, [[m[0] - 26, 58 + d], [m[0], 64 + d], [m[0] + 26, 58 + d], [m[0] + 18, 76 + d], [m[0] - 18, 76 + d]], pale, { size: 20 }); }
    shape(c, k, [[m[0] - 40, 34], [m[0] - 30, 12], [m[0], 4], [m[0] + 30, 12], [m[0] + 40, 34], [m[0] + 24, 58], [m[0], 60], [m[0] - 24, 58]], pale, { size: 50 }); shape(c, k, [[m[0] - 19, 14], [m[0], 6], [m[0] + 19, 14], [m[0] + 10, 29], [m[0], 32], [m[0] - 10, 29]], "#2a1a20", { size: 20 }); dot(c, (v) => v, m[0] + 5, 13, 4, "rgba(255,255,255,.6)", 2.4);
    line(c, k, NIGHT, 3.4, () => { c.moveTo(m[0], 32); c.lineTo(m[0], 44); c.moveTo(m[0] - 23, 46 - up); c.quadraticCurveTo(m[0] - 11, 54, m[0], 44); c.quadraticCurveTo(m[0] + 11, 54, m[0] + 23, 46 - up); });
    eyesOf(c, k, p, { ...q, eye: { iris: "#6a3a14", gap: 32, w: 14.5, h: 12, y: -14, tilt: 0.02 }, lid: q.lid || 0 }, m); browsOf(c, k, p, { ...q, eye: { gap: 32, y: -14, h: 12 }, brow: { colour: q.old ? "#e8e2d8" : dark, width: 9, up: 14, w: 19 } }, m); body.TILAK[q.tilak || "none"](c, k, m[0], -48 + m[1], q);
  };

  // ---- Ravana ----
  /** Nine more heads beside the first one, each with its own crown and its own look. */
  const tenHeads = ({ c, k, p, q }) => {
    const all = []; for (const s of [-1, 1]) for (let i = 1; i <= (s > 0 ? 5 : 4); i++) all.push([s, i]); all.sort((a, b) => b[1] - a[1]);
    for (const [s, i] of all) { const size = 0.9 - i * 0.055, x = s * (i * 100 - i * i * 4), n = i * 2 + (s > 0 ? 1 : 0), turn = Math.sin(p.time * 0.5 + n) * 0.03 + s * i * 0.022, look = [clamp(p.look[0] + s * 0.35 + Math.sin(p.time * 0.4 + n * 2) * 0.4, -1, 1), p.look[1] * 0.6];
      at(c, x, -6 + i * i * 1.4 + Math.sin(p.time * 0.8 + n) * 2, turn, size, size, () => { const o = { ...q, eye: { ...q.eye, h: q.eye.h * (0.9 + hash(n) * 0.2) }, brow: { ...q.brow, cross: 0.3 + hash(n * 3) * 0.6 }, skin: mix(q.skin, NIGHT, 0.05 + i * 0.02) }, v = { ...p, look, open: p.open * (0.25 + 0.5 * hash(n * 7)), tears: 0, time: p.time + n * 1.3 };
        BACK.short(c, k, v, q.hair); HEADS.human(c, k, v, o); FRONT.swept(c, k, v, q.hair); CROWN.kirita(c, k, v, { ...q.crown, high: 78 }, o); }); }
  };
  /** The bow, the sword, the mace and all the others, in eighteen more arms that open like a fan. */
  const HELD = ["sword", "trident", "mace", "spear", "conch", "noose", "discus", "thunderbolt", "sword"];
  const manyArms = ({ c, k, p, q, shoulder, SW, A, T }) => {
    for (const s of [-1, 1]) for (let i = 8; i >= 0; i--) { const a = -1.2 + i * 0.27 + Math.sin(p.time * 0.7 + i * 0.8 + s) * 0.03, R = T * (0.39 + (i % 2) * 0.045), from = [s * SW * 0.55, shoulder + A * 1.5], end = [from[0] + s * Math.cos(a) * R, from[1] + Math.sin(a) * R], mid = [from[0] + s * Math.cos(a + 0.42) * R * 0.56, from[1] + Math.sin(a + 0.42) * R * 0.56], v = along(from, mid, mid, end), skin = mix(q.skin, NIGHT, 0.06 + (i % 2) * 0.08);
      at(c, end[0], end[1], s * (0.22 + (a + 1.2) * 0.5), 0.72, 0.72, () => art[HELD[i]](c, k, p.time));
      tube(c, k, v, [A * 0.9, A * 0.84, A * 0.62, A * 0.6, A * 0.42], skin, { size: 40 }); tube(c, k, v, [A * 0.9, A * 0.84, A * 0.62, A * 0.6, A * 0.42], GOLD, { from: 0.84, to: 0.93, grow: 2.4, flat: true }); shape(c, k, [[-15, -13], [6, -18], [19, -6], [18, 10], [4, 17], [-14, 12]].map(([x, y]) => [end[0] + x, end[1] + y]), skin, { size: 20 }); }
  };
  /** Two curved horns, for some of the Rakshasas. */
  const horns = (colour = "#e8d8b8") => ({ c, k }) => { for (const s of [-1, 1]) shape(c, k, [[s * 38, -66], [s * 58, -58], [s * 86, -84], [s * 88, -128], [s * 78, -112], [s * 62, -96], [s * 42, -88]], colour, { size: 36, detail: () => { for (let i = 0; i < 3; i++) line(c, k, mix(colour, NIGHT, 0.34), 2.6, () => { c.moveTo(s * (50 + i * 12), -92 - i * 6); c.lineTo(s * (62 + i * 11), -70 - i * 9); }); } }); };

  // ---- The great birds ----
  /** One wing from the shoulder. spread: 0 folded, 1 wide open. Feathers in three rows. */
  const wing = (c, k, s, spread, size, tones, flap = 0) => { const [cover, middle, long] = tones, lift = -0.35 * spread + flap;
    for (let i = 0; i < 10; i++) { const u = i / 9, a = s * (mixOf(0.16 + u * 0.12, 0.3 + u * 1.55, spread) + (1 - u) * lift * 0.3 - u * lift * 0.2), l = size * mixOf(0.96 - u * 0.12, 0.62 + 0.46 * Math.sin(u * 2.5), spread), x = s * size * (0.04 + u * 0.36 * spread), y = -size * 0.2 * u * spread + size * 0.05;
      at(c, x, y, -a, 1, 1, () => shape(c, k, [[-size * 0.045, 0], [-size * 0.06, l * 0.55], [-size * 0.02, l], [size * 0.03, l * 0.96], [size * 0.055, l * 0.5], [size * 0.045, 0]], i % 2 ? long : mix(long, NIGHT, 0.12), { size: 40, detail: () => line(c, k, mix(long, "#ffffff", 0.3), 2.6, () => { c.moveTo(0, 8); c.lineTo(0, l * 0.9); }) })); }
    for (let i = 0; i < 8; i++) { const u = i / 7, a = s * mixOf(0.14 + u * 0.1, 0.24 + u * 1.45, spread), l = size * mixOf(0.6 - u * 0.1, 0.42 + 0.16 * Math.sin(u * 2.6), spread); at(c, s * size * (0.03 + u * 0.36 * spread), -size * 0.2 * u * spread + size * 0.02, -a, 1, 1, () => shape(c, k, [[-size * 0.045, 0], [-size * 0.055, l * 0.6], [0, l], [size * 0.055, l * 0.6], [size * 0.045, 0]], i % 2 ? middle : mix(middle, "#ffffff", 0.1), { size: 34, width: 2.8 })); }
    shape(c, k, [[-0.05, 0.1], [0.02, -0.1], [0.2 * spread + 0.06, -0.24 * spread - 0.05], [0.42 * spread + 0.07, -0.29 * spread], [0.44 * spread + 0.08, -0.16 * spread + 0.08], [0.2 * spread + 0.08, 0.06 + 0.2 * (1 - spread)], [0.05, 0.3 - 0.1 * spread]].map(([x, y]) => [s * x * size, y * size]), cover, { size: 80, detail: () => { for (let i = 0; i < 12; i++) { const x = s * size * (0.02 + hash(i * 3) * 0.36 * spread + 0.04), y = size * (-0.2 * spread * hash(i * 3) + hash(i * 7) * 0.12); line(c, k, mix(cover, i % 2 ? "#ffffff" : NIGHT, 0.24), 3, () => c.arc(x, y, size * 0.03, 0.3, PI - 0.3)); } } }); };
  const mixOf = (a, b, u) => a + (b - a) * u, spreadOf = (p) => clamp(Math.max((Math.abs(p.right[0]) - 0.74) / 0.36, (0.1 - p.right[1]) / 0.5, (0.1 - p.left[1]) / 0.6));
  /** Wings behind a person, such as Garuda. They open when the arms go up, and beat in flight. */
  const wings = (tones, always = 0.62) => ({ c, k, p, shoulder, body: b, SW, T }) => { const open = Math.max(always, spreadOf(p)), beat = p.y < -90 ? Math.sin(p.time * 5) * 0.42 : Math.sin(p.time * 0.9) * 0.05; for (const s of [-1, 1]) at(c, s * SW * 0.42, shoulder + b * 0.3, s * beat, 1, 1, () => wing(c, k, s, open, T * 0.62, tones, beat)); };
  /** A vulture as large as a man, old and wise. It speaks with its beak. */
  const vulture = ({ label, tall, coat, collar, skin, old, tags = [], short }) => {
    const T = tall * 4, tones = [coat, mix(coat, "#e8d8b8", 0.18), mix(coat, NIGHT, 0.34)];
    const draw = (c, p, k) => at(c, 0, 0, 0, SCALE, SCALE, () => {
      const sit = p.sit ? T * 0.13 : 0, sway = Math.sin(p.time * 0.8 + p.seed) * 3, step = p.step ? Math.sin(p.step * TAU) : 0, open = p.lying ? 0.5 : spreadOf(p), beat = p.y < -90 ? Math.sin(p.time * 5) * 0.4 : 0, chest = -T * 0.5 + sit, low = -T * 0.2 + sit * 0.8, m = [p.look[0] * 9, p.look[1] * 6];
      for (const s of [-1, 1]) { const x = s * T * 0.085 + step * s * 26, up = Math.max(0, step * s) * 26; line(c, k, mix(skin, NIGHT, 0.6), 25, () => { c.moveTo(s * T * 0.075, low); c.lineTo(x, -34 - up); }); line(c, k, skin, 18, () => { c.moveTo(s * T * 0.075, low); c.lineTo(x, -34 - up); }); for (const a of [-0.7, 0, 0.7]) { line(c, k, mix(skin, NIGHT, 0.6), 19, () => { c.moveTo(x, -34 - up); c.quadraticCurveTo(x + a * 26 + 8, -26 - up, x + a * 62 + 10, -4 - up); }); line(c, k, skin, 12, () => { c.moveTo(x, -34 - up); c.quadraticCurveTo(x + a * 26 + 8, -26 - up, x + a * 62 + 10, -5 - up); }); } }
      for (let i = -2; i <= 2; i++) at(c, 0, low + 10, i * 0.13, 1, 1, () => shape(c, k, [[-24, -40], [-30, T * 0.1], [0, T * 0.15], [30, T * 0.1], [24, -40]], tones[2], { size: 40 }));
      if (open > 0.3) for (const s of [-1, 1]) at(c, s * T * 0.1, chest - T * 0.04, s * beat, 1, 1, () => wing(c, k, s, open, T * 0.7, tones, beat));
      shape(c, k, [[0, -T * 0.72 + sit], [T * 0.1, -T * 0.66 + sit], [T * 0.165, chest], [T * 0.13, low - 20], [T * 0.05, low + 34], [-T * 0.05, low + 34], [-T * 0.13, low - 20], [-T * 0.165, chest], [-T * 0.1, -T * 0.66 + sit]], coat, { size: 220, width: 3.8, detail: () => { for (let r = 0; r < 8; r++) for (let i = -4; i <= 4; i++) line(c, k, mix(coat, (r + i) % 2 ? "#ffffff" : NIGHT, 0.2), 3.2, () => c.arc((i + (r % 2) / 2) * T * 0.036, -T * 0.6 + sit + r * T * 0.05, T * 0.016, 0.25, PI - 0.25)); } });
      if (open <= 0.3) for (const s of [-1, 1]) at(c, s * T * 0.115, chest - T * 0.08, s * 0.04, 1, 1, () => wing(c, k, s, open * 0.4, T * 0.5, tones));
      const hx = sway + m[0] * 1.4 + T * 0.012, hy = -T * 0.9 + sit * 1.1 + m[1] + (p.bowed || 0) * 60, neck = along([0, -T * 0.62 + sit], [-T * 0.03, -T * 0.72 + sit], [T * 0.01, -T * 0.82 + sit], [hx, hy]); tube(c, k, neck, [T * 0.05, T * 0.044, T * 0.038, T * 0.036, T * 0.036], skin, { size: 50, detail: () => { for (let i = 0; i < 7; i++) { const [x, y] = neck[3 + i * 2]; line(c, k, mix(skin, NIGHT, 0.26), 3, () => { c.moveTo(x - 26, y - 4); c.quadraticCurveTo(x, y + 7, x + 26, y - 4); }); } } });
      S(c, k, () => { c.beginPath(); const n = 26; for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = i % 2 ? 1.12 : 0.9; c[i ? "lineTo" : "moveTo"](Math.cos(a) * T * 0.105 * r, -T * 0.655 + sit + Math.sin(a) * T * 0.04 * r); } c.closePath(); }, collar, { size: 70 });
      at(c, hx, hy, p.turn * 0.7 + (p.tilt || 0), T / 760, T / 760, () => {
        const d = clamp(p.open) * 17; shape(c, k, [[0, -66], [40, -58], [60, -24], [54, 16], [30, 40], [-30, 40], [-54, 16], [-60, -24], [-40, -58]], skin, { size: 90, detail: () => { if (old) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(c, k, mix(skin, NIGHT, 0.3), 2.6, () => { c.moveTo(m[0] + s * 44, -2 + i * 8); c.lineTo(m[0] + s * 56, -6 + i * 11); }); } });
        for (let i = -3; i <= 3; i++) shape(c, k, [[i * 9 - 6, -58], [i * 13 - 4 + sway, -92 + Math.abs(i) * 7], [i * 9 + 6, -58]], old ? "#f0ece4" : collar, { size: 14, width: 2.6 });
        shape(c, k, [[m[0] - 15, 30 + d], [m[0] + 15, 30 + d], [m[0] + 5, 56 + d], [m[0] - 5, 56 + d]], "#b8782c", { size: 16 }); S(c, k, () => { c.beginPath(); c.moveTo(m[0] - 23, 6); c.quadraticCurveTo(m[0], -14, m[0] + 23, 6); c.bezierCurveTo(m[0] + 27, 34, m[0] + 13, 46, m[0] + 4, 76); c.quadraticCurveTo(m[0], 82, m[0] - 4, 76); c.bezierCurveTo(m[0] - 13, 46, m[0] - 27, 34, m[0] - 23, 6); c.closePath(); }, "#e0a03c", { size: 44, detail: () => { for (const s of [-1, 1]) dot(c, k, m[0] + s * 8, 13, 3, "#6a3c14", 2); } });
        eyesOf(c, k, p, { skin, eye: { iris: "#c8741c", gap: 31, w: 15, h: 12, y: -14, tilt: -0.08 }, sex: "m", lid: old ? 0.14 : 0 }, m); browsOf(c, k, p, { skin, hair: {}, eye: { gap: 31, y: -14, h: 12 }, brow: { colour: old ? "#f4f0e8" : mix(coat, NIGHT, 0.3), width: 10, up: 12, w: 21, cross: 0.2 } }, m);
      });
      p.grip = [T * 0.12 * SCALE, chest * SCALE]; p.gripLeft = [-T * 0.12 * SCALE, chest * SCALE];
    });
    return { label, short: short || label, height: T * SCALE, size: 1, kind: "person", tall, draw, paw: skin, build: { shoulder: -T * 0.62 * SCALE, waist: -T * 0.3 * SCALE, hip: T * 0.12 * SCALE }, aged: !!old, frame: { close: [0.62, 0.36, 0.86], extreme: [0.66, 0.2, 0.9], medium: [0.7, 0.62, 0.72] }, tags: ["animal", "epic", "ramayana", "bird", ...tags] };
  };

  // ---- The golden deer ----
  /** A deer from the side with a coat of gold and spots of silver. It walks, runs and looks back. */
  const deer = ({ label, tall = 150, coat = "#f0b63c", spots = "#f4f6fb", antler = "#8ad0e8", glowing = true, tags = [] }) => {
    const T = tall * 4, s0 = T / 600;
    const draw = (c, p, k) => at(c, 0, 0, 0, SCALE * s0, SCALE * s0, () => {
      const f = (p.step || 0) * TAU, go = p.step ? 1 : 0, hop = -Math.abs(Math.sin(f)) * 22 * go, down = p.sit ? 96 : 0, dark = mix(coat, NIGHT, 0.2), m = [p.look[0] * 5, p.look[1] * 7];
      if (glowing) { glow(c, 0, -230, 390, "#ffe07a", 0.42 + 0.05 * Math.sin(p.time * 2)); for (let i = 0; i < 13; i++) { const u = (p.time * 0.35 + hash(i)) % 1; faint(c, Math.sin(u * PI), () => { const x = (hash(i * 3) - 0.5) * 460, y = -80 - hash(i * 7) * 400 - u * 40; fillOf(c, k, [[x, y - 11], [x + 3, y - 3], [x + 11, y], [x + 3, y + 3], [x, y + 11], [x - 3, y + 3], [x - 11, y], [x - 3, y - 3]], "#fff8d8"); }); } }
      const leg = (x, phase, far) => { const a = go * Math.sin(f + phase) * 0.55, b = go * Math.max(0, Math.cos(f + phase)) * 0.9 + (p.sit ? 1.3 : 0), y = -190 + down, len = p.sit ? 56 : 92, kx = x + Math.sin(a) * len, ky = y + Math.cos(a) * len, fx = kx + Math.sin(a - b) * 94, fy = Math.min(-6 - hop, ky + Math.cos(a - b) * 94), col = far ? dark : coat; for (const [w, tone] of [[25, mix(col, NIGHT, 0.62)], [18, col]]) line(c, k, tone, w, () => { c.moveTo(x, y); c.lineTo(kx, ky); c.lineTo(fx, fy); }); shape(c, k, [[fx - 11, fy - 6], [fx + 11, fy - 6], [fx + 15, fy + 9], [fx - 12, fy + 9]], "#5a3a5a", { size: 12, width: 2.6 }); };
      at(c, 0, hop, 0, 1, 1, () => {
        leg(-84, 2.2, true); leg(92, 3.4, true); shape(c, k, [[-142, -262 + down], [-176, -286 + down], [-184, -250 + down + Math.sin(p.time * 6) * 5], [-152, -222 + down]], spots, { size: 30 }); leg(-104, 5.2); leg(76, 0.4);
        shape(c, k, [[-152, -236 + down], [-122, -276 + down], [-40, -270 + down], [50, -278 + down], [112, -304 + down], [134, -252 + down], [104, -188 + down], [20, -168 + down], [-84, -176 + down], [-142, -198 + down]], coat, { size: 170, width: 3.8, detail: () => { fillOf(c, k, [[-110, -186 + down], [0, -186 + down], [90, -196 + down], [40, -160 + down], [-80, -164 + down]], mix(coat, "#fff6dc", 0.62)); for (let i = 0; i < 24; i++) { const x = -130 + hash(i * 5) * 240, y = -262 + down + hash(i * 11) * 64; dot(c, k, x, y, 6 + hash(i) * 4, spots, 5 + hash(i) * 3); } } });
        shape(c, k, [[74, -282 + down], [106, -350 + down], [128, -412 + down], [168, -412 + down], [160, -340 + down], [142, -258 + down], [106, -226 + down]], coat, { size: 90, line: null }); line(c, k, mix(coat, NIGHT, 0.64), 3.8, () => { c.moveTo(74, -283 + down); c.quadraticCurveTo(106, -350 + down, 126, -412 + down); c.moveTo(168, -396 + down); c.quadraticCurveTo(160, -330 + down, 138, -250 + down); });
        at(c, 150 + m[0], -420 + down + m[1], p.look[0] < -0.35 ? -0.08 : p.look[1] * 0.2, 1, 1, () => {
          for (const s of [0, 1]) { const x = -10 + s * 24; line(c, k, mix(antler, NIGHT, 0.6), 13, () => { c.moveTo(x, -22); c.bezierCurveTo(x - 30, -70, x - 20 + s * 30, -110, x - 34 + s * 44, -150); c.moveTo(x - 14, -72); c.lineTo(x + 16 + s * 16, -112); c.moveTo(x - 17 + s * 14, -102); c.lineTo(x - 52 + s * 26, -118); }); line(c, k, antler, 7.6, () => { c.moveTo(x, -22); c.bezierCurveTo(x - 30, -70, x - 20 + s * 30, -110, x - 34 + s * 44, -150); c.moveTo(x - 14, -72); c.lineTo(x + 16 + s * 16, -112); c.moveTo(x - 17 + s * 14, -102); c.lineTo(x - 52 + s * 26, -118); }); }
          at(c, -26, -8, -0.4 + Math.sin(p.time * 2.3) * 0.12, 1, 1, () => shape(c, k, [[4, -8], [-26, -30], [-60, -24], [-40, 4], [0, 12]], coat, { size: 40, detail: () => fillOf(c, k, [[-8, -6], [-26, -20], [-46, -17], [-30, 0]], "#f8c8b0") }));
          shape(c, k, [[-32, -10], [-14, -36], [20, -36], [50, -12], [84, 12], [92, 28], [78, 40], [44, 36], [6, 34], [-22, 22]], coat, { size: 80 }); fillOf(c, k, [[52, 18], [82, 22], [84, 34], [60, 36]], mix(coat, "#fff6dc", 0.62)); dot(c, k, 88, 20, 7, "#5a2a3a", 6); const open = clamp(p.open) * 9; line(c, k, "#7a3a3a", 3, () => { c.moveTo(78, 33); c.quadraticCurveTo(66, 38 + open, 52, 31 - p.smile * 4); }); if (open > 2) dot(c, k, 66, 36 + open * 0.4, 9, "#8a2a3a", open * 0.5);
          const lid = Math.max(p.lid, blink(p.time, p.seed + 2)); if (lid > 0.8) line(c, k, NIGHT, 4.4, () => { c.moveTo(6, -8); c.quadraticCurveTo(18, 0, 30, -8); }); else { dot(c, k, 18, -8, 12.5, NIGHT, 14 * (1 - lid * 0.6)); dot(c, (v) => v, 22, -13, 4.4, "#ffffff"); dot(c, (v) => v, 14, -3, 2.2, "rgba(255,255,255,.7)"); for (const a of [0, 1]) line(c, k, NIGHT, 3, () => { c.moveTo(8 - a * 3, -16 + a * 6); c.lineTo(-2 - a * 3, -21 + a * 7); }); }
        });
      });
      p.grip = [60, -200]; p.gripLeft = [-60, -200];
    });
    return { label, height: T * SCALE, size: 1, kind: "person", tall, draw, paw: coat, build: { shoulder: -T * 0.5 * SCALE, waist: -T * 0.4 * SCALE, hip: 70 }, tags: ["animal", "epic", "ramayana", ...tags] };
  };
  return { tail, cheeks, tenHeads, manyArms, horns, wings, vulture, deer, along };
};
