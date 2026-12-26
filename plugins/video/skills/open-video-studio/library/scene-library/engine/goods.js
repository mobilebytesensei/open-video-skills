// Products that are drawn here, for launch films: a bottle, a can, a box, a phone and others, in any colour and with any name on them.
// They are our own shapes and look like no real brand. A person's own photo takes their place with `src`. Everything depends on the time alone.
import { TAU, box, canvas, clamp, linear, mix, oval, radial } from "./stage.js";
import { ink, pictureOf, write } from "./info.js";

const dark = (v, k) => mix(v, "#0a0814", k), light = (v, k) => mix(v, "#ffffff", k);
/** The shine on something round. turn moves the light, as if the thing turned. */
const round = (c, x0, x1, v, turn = 0) => {
  const at = 0.34 + 0.12 * Math.sin(turn), g = c.createLinearGradient(x0, 0, x1, 0);
  for (const [k, col] of [[0, dark(v, 0.5)], [at * 0.45, dark(v, 0.12)], [at, light(v, 0.5)], [at + 0.09, light(v, 0.16)], [0.68, dark(v, 0.08)], [0.93, dark(v, 0.52)], [1, dark(v, 0.34)]]) g.addColorStop(clamp(k), col);
  return g;
};
const flat = (c, x0, y0, x1, y1, v) => linear(c, x0, y0, x1, y1, light(v, 0.24), v, dark(v, 0.28));
const path = (c, points) => { c.beginPath(); for (const [i, p] of points.entries()) { if (!i) c.moveTo(...p); else if (p.length === 2) c.lineTo(...p); else if (p.length === 4) c.quadraticCurveTo(...p); else c.bezierCurveTo(...p); } c.closePath(); };
const print = (c, d, text, x, y, w, size, col, most = 1) => { if (!text) return; write(c, d.q, text, x + Math.sin(d.turn) * (d.slide || 0), y, w, size, most, col); };
const plastic = "#262433";

/**
 * Every product stands on y 0 with its middle on x 0, and is `h` high and `w` wide.
 * draw(c, d): d has v (its colour), two (a second colour), name, q (the font), t, turn and on (0 to 1, how far its light or screen is on).
 */
export const GOODS = {
  bottle: { label: "Bottle", w: 150, h: 430, draw: (c, d) => {
    path(c, [[-72, -8], [-72, -262], [-72, -318, -30, -322, -27, -352], [-27, -384], [27, -384], [27, -352], [30, -322, 72, -318, 72, -262], [72, -8], [72, 0, 60, 0], [-60, 0], [-72, 0, -72, -8]]); c.fillStyle = round(c, -72, 72, d.v, d.turn); c.fill();
    box(c, -33, -430, 66, 58, 10); c.fillStyle = round(c, -33, 33, d.two, d.turn); c.fill(); c.save(); c.beginPath(); c.rect(-72, -236, 144, 150); c.clip(); c.fillStyle = round(c, -72, 72, "#fbf6ea", d.turn); c.fillRect(-72, -236, 144, 150); print(c, { ...d, slide: 8 }, d.name, 0, -196, 112, 44, "#1f1a2b"); c.fillStyle = d.two; c.fillRect(-72, -100, 144, 14); c.restore(); } },
  jar: { label: "Jar", w: 250, h: 270, draw: (c, d) => {
    box(c, -122, -206, 244, 206, [22, 22, 40, 40]); c.fillStyle = round(c, -122, 122, d.v, d.turn); c.fill(); box(c, -128, -270, 256, 74, 16); c.fillStyle = round(c, -128, 128, d.two, d.turn); c.fill(); c.strokeStyle = "rgba(0,0,0,0.14)"; c.lineWidth = 3; for (let i = -5; i < 6; i++) { c.beginPath(); c.moveTo(i * 22, -262); c.lineTo(i * 22, -206); c.stroke(); }
    print(c, { ...d, slide: 16 }, d.name, 0, -140, 206, 58, ink(d.v)); } },
  can: { label: "Can", w: 190, h: 360, draw: (c, d) => {
    path(c, [[-94, -326], [-80, -346], [80, -346], [94, -326], [94, -22], [80, -2], [-80, -2], [-94, -22]]); c.fillStyle = round(c, -94, 94, d.v, d.turn); c.fill(); oval(c, 0, -346, 80, 13); c.fillStyle = "#c9ccd6"; c.fill(); oval(c, 0, -346, 66, 9); c.fillStyle = "#9da2b2"; c.fill(); oval(c, 8, -348, 22, 4); c.fillStyle = "#e9ebf2"; c.fill();
    c.save(); c.beginPath(); c.rect(-94, -326, 188, 304); c.clip(); c.fillStyle = d.two; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(-94, -110); c.quadraticCurveTo(Math.sin(d.turn) * 60, -180, 94, -96); c.lineTo(94, -22); c.lineTo(-94, -22); c.fill(); c.globalAlpha = 1; c.fillStyle = linear(c, -94, 0, 94, 0, "rgba(0,0,0,0.42)", "rgba(255,255,255,0.12)", "rgba(0,0,0,0)", "rgba(0,0,0,0.42)"); c.fillRect(-94, -326, 188, 304); print(c, { ...d, slide: 9 }, d.name, 0, -258, 142, 58, ink(d.v), 2); c.restore(); } },
  box: { label: "Box", w: 300, h: 330, draw: (c, d) => {
    path(c, [[-150, -290], [70, -276], [70, 0], [-150, -18]]); c.fillStyle = flat(c, -150, -290, 70, 0, d.v); c.fill(); path(c, [[70, -276], [150, -300], [150, -34], [70, 0]]); c.fillStyle = dark(d.v, 0.42); c.fill(); path(c, [[-150, -290], [-62, -318], [150, -300], [70, -276]]); c.fillStyle = light(d.v, 0.36); c.fill();
    c.save(); c.transform(1, 0.05, 0, 1, 0, 0); box(c, -128, -112, 60, 60, 14); c.fillStyle = d.two; c.fill(); print(c, d, d.name, -40, -218, 190, 56, ink(d.v), 2); c.restore(); } },
  pouch: { label: "Pouch", w: 250, h: 350, draw: (c, d) => {
    path(c, [[-104, -340], [104, -340], [112, -210, 122, -30], [60, 6, 0, 2], [-60, 6, -122, -30], [-112, -210, -104, -340]]); c.fillStyle = round(c, -122, 122, d.v, d.turn); c.fill(); c.fillStyle = "rgba(0,0,0,0.2)"; c.fillRect(-105, -312, 210, 5); c.fillStyle = "rgba(255,255,255,0.22)"; c.fillRect(-105, -340, 210, 24);
    oval(c, 0, -176, 84, 84); c.fillStyle = "#fbf6ea"; c.fill(); print(c, d, d.name, 0, -206, 146, 50, "#1f1a2b", 2); c.fillStyle = d.two; c.fillRect(-60, -66, 120, 10); } },
  tube: { label: "Tube", w: 130, h: 390, draw: (c, d) => {
    path(c, [[-64, -386], [64, -386], [58, -70], [-58, -70]]); c.fillStyle = round(c, -64, 64, d.v, d.turn); c.fill(); c.fillStyle = "rgba(0,0,0,0.16)"; c.fillRect(-64, -386, 128, 22); box(c, -46, -72, 92, 72, 12); c.fillStyle = round(c, -46, 46, d.two, d.turn); c.fill(); c.save(); c.translate(0, -220); c.rotate(-Math.PI / 2); print(c, d, d.name, 0, -32, 220, 56, ink(d.v)); c.restore(); } },
  phone: { label: "Phone", w: 214, h: 430, draw: (c, d) => {
    box(c, -107, -430, 214, 430, 38); c.fillStyle = round(c, -107, 107, d.v, d.turn); c.fill(); box(c, -96, -419, 192, 408, 29); c.fillStyle = "#0b0a12"; c.fill(); if (d.on > 0) { c.save(); c.globalAlpha *= d.on; box(c, -96, -419, 192, 408, 29); c.clip(); c.fillStyle = linear(c, -96, -419, 96, 0, light(d.two, 0.2), d.two, dark(d.two, 0.6)); c.fillRect(-96, -419, 192, 408); for (let i = 0; i < 3; i++) { oval(c, Math.sin(d.t * 0.5 + i * 2) * 60, -300 + i * 110, 70); c.fillStyle = "rgba(255,255,255,0.10)"; c.fill(); } print(c, d, d.name, 0, -250, 166, 46, "#ffffff", 2); c.restore(); } box(c, -28, -408, 56, 13, 7); c.fillStyle = "#0b0a12"; c.fill(); } },
  laptop: { label: "Laptop", w: 560, h: 350, draw: (c, d) => {
    box(c, -230, -346, 460, 310, 20); c.fillStyle = "#17161f"; c.fill(); box(c, -216, -332, 432, 276, 8); c.fillStyle = "#0b0a12"; c.fill(); if (d.on > 0) { c.save(); c.globalAlpha *= d.on; box(c, -216, -332, 432, 276, 8); c.clip(); c.fillStyle = linear(c, -216, -332, 216, -56, light(d.two, 0.2), d.two, dark(d.two, 0.6)); c.fillRect(-216, -332, 432, 276); print(c, d, d.name, 0, -232, 390, 72, "#ffffff"); c.restore(); }
    path(c, [[-230, -36], [230, -36], [280, -8], [280, 0, 268, 0], [-268, 0], [-280, 0, -280, -8]]); c.fillStyle = flat(c, 0, -36, 0, 0, d.v); c.fill(); box(c, -48, -34, 96, 9, 4); c.fillStyle = "rgba(0,0,0,0.28)"; c.fill(); } },
  watch: { label: "Watch", w: 190, h: 400, draw: (c, d) => {
    path(c, [[-56, -400], [56, -400], [70, -290], [-70, -290]]); c.fillStyle = round(c, -70, 70, d.two, d.turn); c.fill(); path(c, [[-70, -110], [70, -110], [56, 0], [-56, 0]]); c.fill(); box(c, 90, -222, 14, 44, 6); c.fillStyle = dark(d.v, 0.3); c.fill(); box(c, -92, -296, 184, 192, 50); c.fillStyle = flat(c, -92, -296, 92, -104, d.v); c.fill(); box(c, -78, -282, 156, 164, 38); c.fillStyle = "#0b0a12"; c.fill();
    if (d.on > 0) { c.save(); c.globalAlpha *= d.on; c.lineWidth = 11; c.lineCap = "round"; for (const [r, col, k] of [[58, d.two, 0.78], [42, "#ffffff", 0.52]]) { c.beginPath(); c.arc(0, -200, r, -Math.PI / 2, -Math.PI / 2 + TAU * k * clamp(d.t / 1.6)); c.strokeStyle = col; c.stroke(); } print(c, d, d.name, 0, -214, 64, 24, "#ffffff"); c.restore(); } } },
  speaker: { label: "Speaker", w: 230, h: 320, draw: (c, d) => {
    box(c, -112, -312, 224, 312, 56); c.fillStyle = round(c, -112, 112, d.v, d.turn); c.fill(); c.save(); box(c, -112, -270, 224, 226, 0); c.clip(); c.fillStyle = "rgba(0,0,0,0.22)"; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { oval(c, -108 + x * 14.5 + (y % 2) * 7, -262 + y * 14.5, 3.4); c.fill(); } c.restore(); oval(c, 0, -306, 84, 15); c.fillStyle = dark(d.v, 0.62); c.fill(); if (d.on > 0) { c.globalAlpha *= d.on; oval(c, 0, -306, 76, 11); c.strokeStyle = light(d.two, 0.3); c.lineWidth = 6; c.shadowColor = d.two; c.shadowBlur = 24; c.stroke(); c.shadowBlur = 0; } box(c, -62, -176, 124, 46, 12); c.fillStyle = "rgba(10,8,20,0.6)"; c.fill(); print(c, d, d.name, 0, -168, 108, 28, "#ffffff"); } },
  earbuds: { label: "Earbuds", w: 280, h: 250, draw: (c, d) => {
    box(c, -138, -232, 276, 104, [54, 54, 12, 12]); c.fillStyle = flat(c, 0, -232, 0, -128, dark(d.v, 0.12)); c.fill(); box(c, -112, -206, 224, 70, 30); c.fillStyle = dark(d.v, 0.72); c.fill(); for (const s of [-1, 1]) { box(c, s * 58 - 14, -176, 28, 72, 14); c.fillStyle = round(c, s * 58 - 14, s * 58 + 14, d.two, d.turn); c.fill(); oval(c, s * 58, -178, 32, 29); c.fillStyle = radial(c, s * 58 - 10, -190, 44, light(d.two, 0.6), d.two, dark(d.two, 0.3)); c.fill(); }
    box(c, -138, -124, 276, 124, [12, 12, 56, 56]); c.fillStyle = flat(c, 0, -124, 0, 0, d.v); c.fill(); oval(c, 0, -30, 5); c.fillStyle = d.on > 0.5 ? "#5dffa0" : "#777"; c.fill(); print(c, d, d.name, 0, -92, 210, 40, ink(d.v)); } },
  headphones: { label: "Headphones", w: 320, h: 330, draw: (c, d) => {
    c.beginPath(); c.arc(0, -178, 128, Math.PI * 1.02, -Math.PI * 0.02); c.lineCap = "round"; c.strokeStyle = dark(d.v, 0.25); c.lineWidth = 34; c.stroke(); c.strokeStyle = light(d.v, 0.24); c.lineWidth = 12; c.beginPath(); c.arc(0, -180, 134, Math.PI * 1.1, Math.PI * 1.6); c.stroke();
    for (const s of [-1, 1]) { c.save(); c.translate(s * 126, -100); c.rotate(s * -0.08); box(c, -38, -98, 76, 188, 38); c.fillStyle = round(c, -38, 38, d.v, d.turn + s); c.fill(); box(c, s > 0 ? -58 : 26, -76, 32, 146, 16); c.fillStyle = plastic; c.fill(); oval(c, s * 8, -4, 16, 36); c.fillStyle = d.two; c.fill(); c.restore(); } } },
  book: { label: "Book", w: 270, h: 370, draw: (c, d) => {
    path(c, [[118, -352], [138, -362], [138, -12], [118, 0]]); c.fillStyle = "#efe6d2"; c.fill(); c.strokeStyle = "rgba(80,60,40,0.35)"; c.lineWidth = 1.5; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(118 + i * 4, -354 - i * 2); c.lineTo(118 + i * 4, -2 - i * 2); c.stroke(); } path(c, [[-132, -352], [-112, -364], [138, -364], [118, -352]]); c.fillStyle = "#fbf5e6"; c.fill(); box(c, -132, -352, 252, 352, [4, 10, 10, 4]); c.fillStyle = flat(c, -132, -352, 120, 0, d.v); c.fill(); c.fillStyle = "rgba(0,0,0,0.24)"; c.fillRect(-132, -352, 20, 352);
    c.fillStyle = d.two; c.fillRect(-82, -118, 170, 9); oval(c, 4, -66, 25); c.fill(); print(c, d, d.name, 4, -306, 200, 62, ink(d.v), 3); } },
  shirt: { label: "T-shirt", w: 380, h: 360, draw: (c, d) => {
    path(c, [[-62, -356], [0, -312, 62, -356], [112, -338], [188, -250], [134, -204], [108, -228], [112, -110, 106, -6], [0, 8, -106, -6], [-112, -110, -108, -228], [-134, -204], [-188, -250], [-112, -338]]); c.fillStyle = flat(c, -120, -356, 120, 0, d.v); c.fill(); c.strokeStyle = "rgba(0,0,0,0.16)"; c.lineWidth = 5; c.beginPath(); c.moveTo(-108, -228); c.lineTo(-96, -292); c.moveTo(108, -228); c.lineTo(96, -292); c.moveTo(-58, -350); c.quadraticCurveTo(0, -294, 58, -350); c.stroke();
    print(c, d, d.name, 0, -232, 176, 58, ink(d.v), 2); c.fillStyle = d.two; c.fillRect(-44, -112, 88, 10); } },
  shoe: { label: "Shoe", w: 420, h: 220, draw: (c, d) => {
    path(c, [[-196, -44], [-204, -170, -176, -206], [-150, -190, -112, -210], [-70, -204], [-20, -130, 70, -112], [186, -100, 200, -44]]); c.fillStyle = flat(c, -100, -210, 60, -40, d.v); c.fill(); path(c, [[-206, -50], [206, -50], [214, -6, 176, 0], [-176, 0], [-212, -4, -206, -50]]); c.fillStyle = linear(c, 0, -50, 0, 0, "#ffffff", "#dcd7e6"); c.fill(); c.fillStyle = d.two; c.fillRect(-206, -36, 412, 8);
    path(c, [[-150, -58], [-96, -58], [10, -112], [-14, -128]]); c.fillStyle = d.two; c.fill(); c.strokeStyle = "#ffffff"; c.lineWidth = 9; c.lineCap = "round"; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-76 + i * 30, -184 + i * 19); c.lineTo(-44 + i * 30, -196 + i * 21); c.stroke(); } print(c, d, d.name, 118, -88, 104, 28, ink(d.v)); } },
  tote: { label: "Bag", w: 290, h: 380, draw: (c, d) => {
    c.beginPath(); c.moveTo(-64, -262); c.bezierCurveTo(-64, -400, 64, -400, 64, -262); c.strokeStyle = dark(d.v, 0.36); c.lineWidth = 17; c.stroke(); path(c, [[-128, -266], [128, -266], [144, -10], [140, 0, 128, 0], [-128, 0], [-140, 0, -144, -10]]); c.fillStyle = flat(c, -140, -266, 140, 0, d.v); c.fill(); c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(-128, -266, 256, 15); print(c, d, d.name, 0, -178, 220, 66, ink(d.v), 2); } },
  card: { label: "Card", w: 430, h: 270, draw: (c, d) => {
    box(c, -215, -270, 430, 270, 26); c.fillStyle = flat(c, -215, -270, 215, 0, d.v); c.fill(); c.save(); box(c, -215, -270, 430, 270, 26); c.clip(); oval(c, 150 + Math.sin(d.turn) * 30, -20, 190); c.fillStyle = d.two; c.globalAlpha *= 0.5; c.fill(); c.restore(); box(c, -178, -168, 70, 52, 9); c.fillStyle = "#e6c66e"; c.fill(); c.strokeStyle = "rgba(90,60,0,0.5)"; c.lineWidth = 3; c.beginPath(); c.moveTo(-178, -142); c.lineTo(-108, -142); c.moveTo(-143, -168); c.lineTo(-143, -116); c.stroke(); write(c, d.q, d.name, -178, -240, 340, 52, 1, ink(d.v), "left"); c.fillStyle = ink(d.v); c.globalAlpha *= 0.7; for (let g = 0; g < 4; g++) for (let i = 0; i < 4; i++) { oval(c, -172 + g * 88 + i * 16, -52, 5); c.fill(); } } },
  namecard: { label: "Business card", w: 430, h: 260, draw: (c, d) => {
    c.save(); c.translate(26, -30); c.rotate(0.09); box(c, -200, -236, 400, 236, 14); c.fillStyle = dark(d.v, 0.25); c.fill(); c.restore(); box(c, -215, -250, 410, 240, 14); c.fillStyle = "#fbf8f1"; c.fill(); c.save(); box(c, -215, -250, 410, 240, 14); c.clip(); c.fillStyle = d.v; c.fillRect(-215, -250, 116, 240); oval(c, -157, -130, 34); c.fillStyle = ink(d.v); c.fill(); oval(c, -147, -140 + 2 * Math.sin(d.turn), 26); c.fillStyle = d.v; c.fill(); c.restore(); write(c, d.q, d.name, -74, -204, 246, 60, 1, "#1f1a2b", "left"); c.fillStyle = d.v; c.fillRect(-74, -128, 70, 8); c.fillStyle = "#c9c4d2"; for (const [y, w] of [[-94, 190], [-70, 150], [-46, 170]]) { box(c, -74, y, w, 10, 5); c.fill(); } } },
  ticket: { label: "Ticket", w: 460, h: 220, draw: (c, d) => {
    c.beginPath(); c.roundRect(-230, -220, 460, 220, 20); c.moveTo(118, -220); c.arc(98, -220, 20, 0, TAU); c.moveTo(118, 0); c.arc(98, 0, 20, 0, TAU); c.fillStyle = flat(c, -230, -220, 230, 0, d.v); c.fill("evenodd"); c.setLineDash([10, 10]); c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 4; c.beginPath(); c.moveTo(98, -190); c.lineTo(98, -30); c.stroke(); c.setLineDash([]); print(c, d, d.name, -66, -160, 276, 60, ink(d.v), 2); c.fillStyle = ink(d.v); for (let i = 0; i < 13; i++) c.fillRect(134 + i * 5.6, -170, i % 3 ? 2 : 4, 120); } },
  device: { label: "Small device", w: 280, h: 280, draw: (c, d) => {
    box(c, -138, -276, 276, 276, 74); c.fillStyle = flat(c, -138, -276, 138, 0, d.v); c.fill(); box(c, -126, -264, 252, 252, 64); c.strokeStyle = "rgba(255,255,255,0.22)"; c.lineWidth = 4; c.stroke(); oval(c, 0, -156, 66); c.fillStyle = dark(d.v, 0.42); c.fill(); oval(c, 0, -160, 56); c.fillStyle = radial(c, -16, -180, 86, light(d.two, 0.45), d.two, dark(d.two, 0.25)); c.fill(); if (d.on > 0) { oval(c, 0, -156, 74 + 3 * Math.sin(d.t * 3)); c.strokeStyle = light(d.two, 0.3); c.globalAlpha *= d.on * 0.8; c.lineWidth = 5; c.stroke(); c.globalAlpha = 1; } print(c, d, d.name, 0, -70, 200, 34, ink(d.v)); } },
};
export const GOODS_LIST = Object.keys(GOODS);

/** Does a picture have an empty background? Then it stands free, and no card is put behind it. */
const free = new WeakMap(), cutOut = (image) => { if (!free.has(image)) { const k = canvas(24, 24), g = k.getContext("2d", { willReadFrequently: true }); g.drawImage(image, 0, 0, 24, 24); let clear = 0; const d = g.getImageData(0, 0, 24, 24).data; for (const i of [0, 23, 552, 575]) if (d[i * 4 + 3] < 40) clear++; free.set(image, clear >= 3); } return free.get(image); };
/** How far the lowest point of a prop is above the ground of its square, from 0 to 1. So a flat thing, such as a pan, stands on the floor. */
const gaps = new Map(), gapOf = (g, kind) => { if (!gaps.has(kind)) { const n = 60, k = canvas(n, n), s = k.getContext("2d", { willReadFrequently: true }); g.icon(s, kind, n / 2, n / 2, n * 0.94); const d = s.getImageData(0, 0, n, n).data; let low = n - 1; while (low > n / 2 && !Array.from({ length: n }, (_, x) => d[(low * n + x) * 4 + 3]).some((v) => v > 60)) low--; gaps.set(kind, (n - 1 - low) / n); } return gaps.get(kind); };
/** How wide and how high a product is when its longer side has to fit. Gives { w, h, s }. */
export const goodSize = (kind, src, w, h) => { const image = pictureOf(src), g = image ? { w: image.width, h: image.height } : GOODS[kind] || { w: 300, h: 300 }, s = Math.min(w / g.w, h / g.h); return { w: g.w * s, h: g.h * s, s }; };
/**
 * Draw a product with its foot in the middle at x, y, in a space of w by h. kind is a name of GOODS or any prop. src, a person's own picture, comes first.
 * shadow is how dark its outline is, from 0 (seen well) to 1 (only a dark shape). Then `rim` is the colour of the light behind it.
 */
export const drawGood = (c, g, kind, x, y, w, h, { name = "", colour, two, src, turn = 0, on = 1, shadow = 0, rim, float = false } = {}) => {
  const image = pictureOf(src), z = goodSize(kind, src, w, h), paint = (c) => {
    if (image) { c.save(); if (!cutOut(image)) { box(c, -z.w / 2, -z.h, z.w, z.h, Math.min(z.w, z.h) * 0.06); c.clip(); } c.drawImage(image, -z.w / 2, -z.h, z.w, z.h); c.restore(); } else if (GOODS[kind]) { c.save(); c.scale(z.s, z.s); GOODS[kind].draw(c, { v: colour || g.accent, two: two || (g.p.design ? g.p.design.second : "#ffffff") || "#ffffff", name, q: g.q, t: g.t, turn, on: on * (1 - shadow) }); c.restore(); } else g.icon(c, kind, 0, -z.h / 2 + (float ? 0 : gapOf(g, kind) * z.h), Math.min(z.w, z.h) * 0.94);
  };
  c.save(); c.translate(x, y); if (shadow > 0.01) {
    // The dark shape: the product on a sheet of its own, painted over, with a thin light along its edge.
    const pad = 40, k = canvas((z.w + pad * 2) * 1.4, (z.h + pad * 2) * 1.4), s = k.getContext("2d"); s.scale(1.4, 1.4); s.translate(z.w / 2 + pad, z.h + pad); paint(s); s.globalCompositeOperation = "source-atop"; s.globalAlpha = shadow; s.fillStyle = "#07060d"; s.fillRect(-z.w, -z.h * 2, z.w * 2, z.h * 3);
    const put = () => c.drawImage(k, -z.w / 2 - pad, -z.h - pad, z.w + pad * 2, z.h + pad * 2); c.save(); c.shadowColor = rim || g.accent; c.shadowBlur = 46 * shadow; put(); put(); c.restore(); put();
  } else { c.save(); if (image && !cutOut(image)) { c.shadowColor = "rgba(0,0,0,0.4)"; c.shadowBlur = 40; c.shadowOffsetY = 16; box(c, -z.w / 2, -z.h, z.w, z.h, Math.min(z.w, z.h) * 0.06); c.fillStyle = "#222"; c.fill(); } c.restore(); paint(c); }
  c.restore(); return z;
};
