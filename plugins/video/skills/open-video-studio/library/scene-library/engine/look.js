// Art styles. A look changes how every shape is painted, how often the drawings change, and what lies over the picture.
// The parts, the acting and the recipe stay the same. Add one here, or with register({ looks }).
//   paint(c, k, path, fill, extra, base)  one solid shape. base() paints it the normal way
//   tint(hex, near)                       change a colour. near is true for characters, props and the ground
//   fps                                   how many drawings a second (0 is every frame)
//   sky, behind(c, e), after(c, w, h, t)  other sky colours, something over the background, something over the whole picture
import { TAU, form, hash, mix, radial } from "./stage.js";
import { moreLooks } from "./more-looks.js";
import { newLooks } from "./new-looks.js";
import { solidLooks } from "./solid.js"; import { finishLooks } from "./finishes.js";

const INK = "#2a1a35", bright = (hex) => { const n = (i) => parseInt(hex.slice(i, i + 2), 16); return (n(1) * 0.3 + n(3) * 0.59 + n(5) * 0.11) / 255; };
const vivid = (hex, by) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), g = (v[0] + v[1] + v[2]) / 3; return `#${v.map((q) => Math.round(Math.min(255, Math.max(0, g + (q - g) * by))).toString(16).padStart(2, "0")).join("")}`; };
const sheet = (w, h) => (typeof document === "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h }));
const patterns = new Map(), pattern = (c, id, size, draw) => { if (!patterns.has(id)) { const s = sheet(size, size); draw(s.getContext("2d"), size); patterns.set(id, s); } return c.createPattern(patterns.get(id), "repeat"); };
const dots = (c, colour) => pattern(c, `dots${colour}`, 14, (d) => { d.fillStyle = colour; for (const [x, y] of [[3.5, 3.5], [10.5, 10.5]]) { d.beginPath(); d.arc(x, y, 2.9, 0, TAU); d.fill(); } });
const fibres = (c, id, n, dark) => pattern(c, id, 256, (d) => { for (let i = 0; i < n; i++) { d.strokeStyle = hash(i) > 0.5 ? "rgba(255,255,255,0.07)" : `rgba(70,50,30,${dark})`; d.lineWidth = 1; d.beginPath(); const x = hash(i * 3) * 256, y = hash(i * 5) * 256, a = hash(i * 7) * TAU; d.moveTo(x, y); d.lineTo(x + Math.cos(a) * 4, y + Math.sin(a) * 4); d.stroke(); } });
const over = (c, w, h, fill, mode = "source-over", alpha = 1) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = mode; c.globalAlpha = alpha; c.fillStyle = fill; c.fillRect(0, 0, w, h); c.restore(); };
let step = 0, count = 0, small; // step: which drawing this is, for lines that shiver

export const LOOKS = {
  cartoon: { label: "Cartoon", about: "Soft shading and a firm outline. The look of the previews", tags: ["default", "kids"], fps: 0 },
  paper: { label: "Paper cut-out", about: "Flat pieces of paper that cast shadows and move in steps", tags: ["craft", "kids", "story"], fps: 10,
    paint: (c, k, path, fill) => { c.save(); const s = Math.hypot(c.getTransform().a, c.getTransform().b); c.shadowColor = "rgba(30,16,40,0.42)"; c.shadowBlur = 9 * s; c.shadowOffsetX = 5 * s; c.shadowOffsetY = 8 * s; path(); c.fillStyle = k(fill); c.fill(); c.restore(); c.save(); path(); c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = 2; c.stroke(); c.restore(); },
    after: (c, w, h) => over(c, w, h, fibres(c, "paper", 1500, 0.07)) },
  doodle: { label: "Pencil doodle", about: "Shaky ink lines and a wash of colour on white paper", tags: ["hand-drawn", "learn", "funny"], fps: 7, sky: ["#fdfbf4", "#fbf8ee", "#f6f1e2"],
    tint: (hex, near) => (hex === INK ? "#26222e" : mix(hex, "#fffdf6", near ? 0.3 : 0.58)),
    paint: (c, k, path, fill, extra) => { c.save(); path(); c.fillStyle = k(fill); c.fill(); c.lineJoin = c.lineCap = "round"; c.strokeStyle = "#26222e"; const n = ++count; for (let i = 0; i < 2; i++) { c.save(); c.translate((hash(n * 3 + step * 7 + i) - 0.5) * 5, (hash(n * 5 + step * 11 + i) - 0.5) * 5); path(); c.globalAlpha *= i ? 0.55 : 0.9; c.lineWidth = i ? 2 : (extra.width || 5) * 0.62; c.stroke(); c.restore(); } c.restore(); },
    behind: (c, e) => { c.fillStyle = "rgba(255,253,246,0.22)"; c.fillRect(-e.W, -e.H, e.W * 3, e.H * 3); }, after: (c, w, h) => over(c, w, h, fibres(c, "pencil", 900, 0.05)) },
  pixel: { label: "Pixel art", about: "Big square pixels and few colours, like an old game", tags: ["game", "retro", "tech"], fps: 8, tint: (hex) => vivid(hex, 1.15),
    after: (c, w, h) => { const side = Math.max(2, Math.round(Math.min(w, h) / 190)), W = Math.ceil(w / side), H = Math.ceil(h / side); if (small?.width !== W || small.height !== H) small = sheet(W, H); const s = small.getContext("2d", { willReadFrequently: true }); s.globalCompositeOperation = "copy"; s.drawImage(c.canvas, 0, 0, w, h, 0, 0, W, H); const d = s.getImageData(0, 0, W, H), v = d.data; for (let i = 0; i < v.length; i += 4) { const x = (i / 4) % W, y = Math.floor(i / 4 / W), o = ((x + y) % 2 ? 9 : -9); for (let q = 0; q < 3; q++) v[i + q] = Math.round((v[i + q] + o) / 36) * 36; } s.putImageData(d, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(small, 0, 0, W, H, 0, 0, W * side, H * side); c.restore(); } },
  shadow: { label: "Shadow puppets", about: "Black shapes in front of a warm, lit screen", tags: ["story", "spooky", "tradition"], fps: 12, sky: ["#7a2a1c", "#e2702c", "#ffd98a"],
    tint: (hex, near) => (near ? mix("#140b12", hex, 0.07) : mix("#c2511f", "#ffe2a0", bright(hex) * 0.9)), paint: (c, k, path, fill, extra, base, near) => { path(); c.save(); c.fillStyle = k(fill); c.fill(); if (!near) { c.strokeStyle = "rgba(120,40,16,0.35)"; c.lineWidth = 3; } else { c.strokeStyle = "rgba(255,190,110,0.32)"; c.lineWidth = 2.5; } c.stroke(); c.restore(); },
    behind: (c, e) => { c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = radial(c, e.W / 2, e.G - e.H * 0.18, e.H * 0.5, "rgba(255,196,96,0.42)", "rgba(255,150,60,0.12)", "rgba(255,120,40,0)"); c.fillRect(-e.W, -e.H, e.W * 3, e.H * 3); c.restore(); }, after: (c, w, h) => over(c, w, h, fibres(c, "cloth", 1500, 0.1)) },
  clay: { label: "Soft clay", about: "Rounded clay shapes with no outline, moved by hand", tags: ["craft", "kids", "funny"], fps: 12,
    paint: (c, k, path, fill, extra) => { form(c, path, { fill: k(fill), shade: null, rim: null, line: null }); c.save(); path(); c.clip(); const size = extra.size || 90; for (let i = 1; i < 11; i++) { c.save(); c.translate(-size * 0.028 * i, -size * 0.038 * i); path(); c.rect(5000, -5000, -10000, 10000); c.fillStyle = "rgba(60,20,70,0.045)"; c.fill("evenodd"); c.restore(); } for (let i = 1; i < 4; i++) { c.save(); c.translate(size * 0.035 * i, size * 0.045 * i); path(); c.rect(5000, -5000, -10000, 10000); c.globalCompositeOperation = "screen"; c.fillStyle = "rgba(255,244,220,0.17)"; c.fill("evenodd"); c.restore(); } c.restore(); }, tint: (hex, near) => (hex === INK && near ? "#4a3040" : hex) },
  comic: { details: true, label: "Comic book", about: "Bold ink, strong colour and printed dots", tags: ["action", "funny", "hero"], fps: 0, tint: (hex) => (hex === INK ? "#0f0a14" : vivid(hex, 1.35)),
    paint: (c, k, path, fill, extra) => form(c, path, { fill: k(fill), shade: dots(c, "rgba(20,10,40,0.5)"), rim: null, line: extra.line === null ? null : "#0f0a14", width: (extra.width || 5) * 1.7, size: (extra.size || 90) * 1.25, light: [-0.6, -0.8], detail: extra.detail }),
    behind: (c, e) => { c.save(); c.globalAlpha = 0.16; c.fillStyle = dots(c, "#1c1030"); c.fillRect(-e.W, -e.H, e.W * 3, e.H * 3); c.restore(); } },
  soft3d: { label: "Soft 3D", about: "Round, smooth shapes with soft light and deep shadows, like small vinyl toys", tags: ["3d", "kids", "product", "premium"], fps: 0, soft: true, details: true,
    tint: (hex, near) => (hex === INK ? (near ? "#3c2440" : "#6a5a86") : near ? vivid(hex, 1.08) : mix(hex, "#cfd6f2", 0.16)),
    paint: (c, k, path, fill, extra) => { const size = extra.size || 90, m = c.getTransform(), s = Math.hypot(m.a, m.b), far = 9000 * s + 6000, base = k(fill), dim = /^#[0-9a-f]{6}$/i.test(base) ? [1, 3, 5].map((i, n) => Math.round(parseInt(base.slice(i, i + 2), 16) * [0.34, 0.24, 0.42][n])).join() : "50,16,80", inside = (dx, dy, blur, colour, mode) => { c.save(); c.globalCompositeOperation = mode; c.shadowColor = colour; c.shadowBlur = blur * s; c.shadowOffsetX = dx * s - far; c.shadowOffsetY = dy * s; c.setTransform(m.a, m.b, m.c, m.d, m.e + far, m.f); path(); c.rect(5000, -5000, -10000, 10000); c.fillStyle = "#000"; c.fill("evenodd"); c.restore(); };
      c.save(); path(); c.fillStyle = base; c.fill(); c.clip(); if (extra.detail) extra.detail(); inside(-size * 0.09, -size * 0.13, size * 0.34, `rgba(${dim},0.6)`, "source-atop"); inside(size * 0.035, size * 0.05, size * 0.07, "rgba(255,248,230,0.42)", "source-atop"); c.restore(); },
    behind: (c, e) => { const g = c.createLinearGradient(0, e.G - e.H * 0.5, 0, e.G + 40); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(236,232,255,0.3)"); c.fillStyle = g; c.fillRect(-e.W, -e.H, e.W * 3, e.H * 3); },
    after: (c, w, h) => { over(c, w, h, radial(c, w * 0.3, h * 0.18, Math.hypot(w, h) * 0.8, "rgba(255,240,214,0.2)", "rgba(255,236,220,0.05)", "rgba(40,16,70,0.16)")); } },
};
Object.assign(LOOKS, moreLooks({ INK, bright, vivid, pattern, dots, fibres, over, drawing: () => ({ count: ++count, step }) }));
Object.assign(LOOKS, newLooks({ INK, bright, vivid, pattern, fibres, over, drawing: () => ({ count: ++count, step }) }));
Object.assign(LOOKS, solidLooks({ INK })); Object.assign(LOOKS, finishLooks(LOOKS.real3d, () => madeWith()));
let now = LOOKS.cartoon, near = false, from = "";
/** The 3D stage that takes over a drawing, or nothing. A canvas can have its own (c.solid), and false there keeps everything flat. */
export const inSolid = (c) => (c.solid === undefined ? now.solid?.() : c.solid) || null;
/** Choose the look before a picture is drawn. t is the time of the film, and release is the one that the film was made with. */
export const useLook = (id, t = 0, release = "") => { from = release; now = LOOKS[id] || LOOKS.cartoon; step = Math.floor(t * (now.fps || 8) + 1e-6); count = 0; near = false; return now; };
/** The look that is drawn now. */
export const lookNow = () => now;
/** The release that the film was made with, or nothing for a new film. A part that got a new shape keeps the old one in films from before it. */
export const madeWith = () => from;
export const nearLayer = (v) => { near = v; };
/** Time in the steps of the look: paper and pixels do not move on every frame. */
export const stepped = (look, t) => (look.fps ? Math.floor(t * look.fps + 1e-6) / look.fps : t);
/** Paint one solid shape in the look of the film. `base` is the normal options. */
export const paint = (c, k, path, fill, extra, base) => { if (!now.paint) return form(c, path, { fill: k(fill), ...base, line: k(INK), ...extra }); now.paint(c, k, path, fill, { ...base, ...extra }, null, near); if (extra.detail && !now.details) { c.save(); path(); c.clip(); extra.detail(); c.restore(); } };
/** True while shapes are painted the normal way, and no look changes them. */
export const plainLook = () => !now.paint;
/** The colours of the look alone, without the light of the scene. */
export const lookOnly = (hex) => (now.tint && /^#[0-9a-f]{6}$/i.test(hex) ? now.tint(hex, near) : hex);
/** The colour of an arm or a leg. */
export const limbTint = (k, fill) => (now.limb ? now.limb(fill) : k(fill));
/** The line around an arm or a leg: ink, or a darker tone of the same colour in a look without lines. */
export const edge = (k, fill, line) => { if (!now.soft) return k(line); const base = k(fill); return /^#[0-9a-f]{6}$/i.test(base) ? mix(base, "#2a1040", 0.32) : k(line); };
/** The colours of the look on top of the light of the scene. */
export const lookTint = (k) => { const { tint } = now; return tint ? (hex) => (/^#[0-9a-f]{6}$/i.test(hex) ? tint(hex === INK ? INK : k(hex), near) : k(hex)) : k; };
