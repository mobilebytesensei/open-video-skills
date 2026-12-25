// Wait until the first frame is right. A browser that has just started can draw letters with another font for a moment, or change how it draws a canvas.
// So the film draws a few moments again and again, until the picture stays the same. It says what changed, if something did.
import { fontOf, stackOf, wordsOf } from "./fonts.js";
import { canvas } from "./stage.js";

const print = (c, w, h) => { const d = new Uint32Array(c.getImageData(0, 0, w, h).data.buffer); let v = 7; for (let i = 0; i < d.length; i++) v = (Math.imul(v, 31) + d[i]) | 0; return v; };
/**
 * Resolves when the film draws the same picture every time. Call it after loadFonts and loadPictures, before the first frame that counts.
 * Gives { ready, rounds, changed }: changed names what was different at first, such as "letters" or "shot 1".
 */
export const settle = async (film, { wait = 4000, moments = 3, pause = 40 } = {}) => {
  const { width, height } = film.settings, big = canvas(width, height).getContext("2d", { willReadFrequently: true }), small = canvas(640, 120).getContext("2d", { willReadFrequently: true }), letters = [...new Set(film.film ? wordsOf(film.film) : "")].filter((v) => v.trim()).slice(0, 48).join("") || "Aa", n = film.shots.length, picks = [...new Set(Array.from({ length: Math.min(moments, n) }, (_, i) => Math.round((i * (n - 1)) / Math.max(1, Math.min(moments, n) - 1))))];
  const type = film.film && fontOf(film.film), text = () => { small.clearRect(0, 0, 640, 120); small.fillStyle = "#000"; if (type) small.font = `${type.weight} 26px ${stackOf(film.film)}`; small.fillText(letters.slice(0, 24), 4, 40); small.fillText(letters.slice(24), 4, 90); return print(small, 640, 120); }, look = () => [["letters", text()], ...picks.map((i) => { film.draw(big, film.shots[i].start + (i ? 0.35 : 0) * film.shots[i].seconds); return [`shot ${i + 1}`, print(big, width, height)]; })];
  const changed = new Set(), end = Date.now() + wait; let last = look(), rounds = 1, same = 0; while (same < 2) { await new Promise((done) => setTimeout(done, pause)); const now = look(); rounds++; const other = now.filter(([name, v], i) => v !== last[i][1]).map(([name]) => name); other.forEach((v) => changed.add(v)); same = other.length ? 0 : same + 1; last = now; if (Date.now() > end && same < 2) return { ready: false, rounds, changed: [...changed] }; }
  return { ready: true, rounds, changed: [...changed] };
};
