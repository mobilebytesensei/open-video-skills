// Several pictures at the same moment: security cameras, or one screen cut in two.
//   scene: { draw: "screens", options: { tone: "camera", clock: "02:14:07", cards: [{ text: "CAM 1", photo: { world: "kitchen", cast: [{ who: "cat" }] } }, …] } }
// Give every shot the same number of cards. Each photo is a small shot with its own place and people, and it moves. Everything depends on the time alone.
import { TAU, box, clamp, ease, hash, lerp, oval, seg } from "./stage.js";
import { ink, write } from "./info.js";

const str = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, n);
/** Where each picture stands, as parts of the screen: one, two (cut across the longer side, or `rows` or `columns`), or four */
const places = (n, tall, layout) => {
  if (n < 2) return [[0, 0, 1, 1]];
  if (n === 2) return layout === "columns" || (layout !== "rows" && !tall) ? [[0, 0, 0.5, 1], [0.5, 0, 0.5, 1]] : [[0, 0, 1, 0.5], [0, 0.5, 1, 0.5]];
  return [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5]].slice(0, n);
};
/** "02:14:07" goes on with the time. A clock without seconds stands still. */
const clockAt = (v, t) => { const m = /^(\d{1,2}):(\d{2}):(\d{2})$/.exec(v); if (!m) return v; const s = (+m[1] * 3600 + +m[2] * 60 + +m[3] + Math.floor(t)) % 86400; return [s / 3600, (s / 60) % 60, s % 60].map((x) => String(Math.floor(x)).padStart(2, "0")).join(":"); };

const screens = (c, o) => {
  const { t, W, H, options, q, accent } = o, camera = options.tone === "camera", cards = (Array.isArray(options.cards) ? options.cards : []).filter((v) => v && typeof v === "object").slice(0, 4), u = Math.min(W, H) / 1080, gap = (camera ? 10 : 14) * u, main = clamp(Math.round(+options.main) || 0, 0, cards.length), grow = main ? seg(t, 0.15, 0.75, ease.inOut) : 0, clock = clockAt(str(options.clock, 12), t), hot = Math.round(+options.hot) || 0, join = options.join ? seg(t, 0.5, 1.1, ease.inOut) : 0;
  c.fillStyle = camera ? "#050807" : "#ffffff"; c.fillRect(0, 0, W, H);
  const list = places(cards.length, H > W, options.layout).map((r, i) => ({ r, i })).filter((v) => cards[v.i]).sort((a, b) => (a.i + 1 === main) - (b.i + 1 === main));
  for (const { r, i } of list) {
    const card = cards[i], k = i + 1 === main ? grow : 0, half = (gap / 2) * (1 - k) * (1 - join), edge = (v) => (v > 0.001 && v < 0.999 ? half : 0);
    const x0 = lerp(r[0], 0, k), y0 = lerp(r[1], 0, k), x1 = lerp(r[0] + r[2], 1, k), y1 = lerp(r[1] + r[3], 1, k), x = x0 * W + edge(x0), y = y0 * H + edge(y0), w = x1 * W - edge(x1) - x, h = y1 * H - edge(y1) - y, small = Math.min(1, w / (560 * u)) * u;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    if (card.off) {
      c.fillStyle = "#0c1110"; c.fillRect(x, y, w, h); const f = Math.floor(t * 12); for (let n = 0; n < 220; n++) { c.fillStyle = `rgba(220,240,232,${0.05 + 0.22 * hash(n * 7 + f * 13)})`; c.fillRect(x + hash(n * 3 + f * 5) * w, y + hash(n * 11 + f * 17) * h, (8 + 46 * hash(n + f)) * u, 5 * u); }
      const word = str(card.off === true ? "" : card.off, 24); if (word) { box(c, x + w * 0.12, y + h / 2 - 44 * small, w * 0.76, 88 * small, 10 * small); c.fillStyle = "rgba(5,8,7,0.82)"; c.fill(); write(c, q, word, x + w / 2, y + h / 2 - 24 * small, w * 0.7, 46 * small, 1, "#e9fff6"); }
    } else if (card.photo) o.photo(c, card.photo, x, y, w, h, t + (+card.from || 0));
    if (camera) {
      // Like a cheap camera at night: a little green, lines, and dark corners.
      if (!card.off) { c.save(); c.globalCompositeOperation = "color"; c.globalAlpha = 0.72; c.fillStyle = "#6fae98"; c.fillRect(x, y, w, h); c.restore(); }
      c.fillStyle = "rgba(0,10,6,0.16)"; for (let yy = y + ((t * 26 * u) % (8 * u)) - 8 * u; yy < y + h; yy += 8 * u) c.fillRect(x, yy, w, 3 * u);
      const g = c.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.35, x + w / 2, y + h / 2, Math.hypot(w, h) * 0.56); g.addColorStop(0, "rgba(0,8,5,0)"); g.addColorStop(1, "rgba(0,8,5,0.62)"); c.fillStyle = g; c.fillRect(x, y, w, h);
    }
    const label = str(card.text, 28), pad = 22 * small, top = y + pad + (y0 < 0.01 && H > W ? 56 * u : 0);
    if (camera) {
      if (label) write(c, q, label, x + pad, top, w * 0.6, 34 * small, 1, "#eafff7", "left"); if (clock) write(c, q, clock, x + w - pad, y + h - pad - 34 * small, w * 0.6, 30 * small, 1, "#eafff7", "right");
      if (!card.off && Math.sin(t * TAU * 0.9) > -0.2) { oval(c, x + w - pad - 10 * small, top + 18 * small, 10 * small); c.fillStyle = "#ff4b3e"; c.fill(); }
    } else if (label && join < 1) { c.globalAlpha = 1 - join; c.font = `${q.weight} ${36 * small}px ${q.font}`; const lw = Math.min(w - pad * 2, c.measureText(label).width + 44 * small); box(c, x + pad, top, lw, 60 * small, 30 * small); c.fillStyle = accent; c.fill(); write(c, q, label, x + pad + lw / 2, top + 11 * small, lw - 24 * small, 36 * small, 1, ink(accent)); }
    c.restore();
    if (hot === i + 1 && k < 1) { c.strokeStyle = accent; c.globalAlpha = 0.55 + 0.45 * Math.sin(t * 7); c.lineWidth = 9 * u; c.strokeRect(x + 5 * u, y + 5 * u, w - 10 * u, h - 10 * u); c.globalAlpha = 1; }
  }
};
export const SCREENS = {
  screens: { label: "Several pictures at once", about: "Two to four small shots at the same moment. Each card is { text, photo: { world, light, cast, props, framing } }, with off for a camera without a signal (off: \"NO SIGNAL\"). tone is camera for security cameras, with a running clock such as 02:14:07, or plain for a screen cut in two. layout is rows or columns for two pictures. main is the number of the picture that grows to fill the screen, hot the one with a blinking edge, join takes the line between the pictures away", fields: ["cards", "tone", "layout", "clock", "main", "hot", "join"], tags: ["story", "comedy", "cameras", "split screen"], sample: { tone: "camera", clock: "02:14:07", hot: 1, cards: [{ text: "CAM 1", photo: { world: "kitchen", light: "night", cast: [{ who: "cat", x: 50, action: "dance", face: "happy" }] } }, { text: "CAM 2", photo: { world: "livingroom", light: "night", cast: [{ who: "dog", x: 50, action: "sleep" }] } }, { text: "CAM 3", photo: { world: "corridor", light: "night" } }, { text: "CAM 4", photo: { world: "bedroom", light: "night", cast: [{ who: "man", x: 50, action: "sleep" }] } }] }, draw: screens },
};
