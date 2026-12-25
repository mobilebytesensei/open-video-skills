// Speech as plain data, for an application that makes its own voices. Nothing here needs a browser.
//   One entry for each line of castVoices(film), in the same order:
//   { seconds, levels: [0 to 1, 30 a second], words: [{ text, from, to }], mouth: [[open, round], ... 30 a second], strong: [seconds], pcm and rate: samples }. Only seconds is needed.
import { wordsOf } from "./captions.js";
import { castVoices } from "./voices.js";
const inside = (v) => Math.min(1, Math.max(0, v)), moving = (t) => 0.2 + 0.6 * Math.abs(Math.sin(t * 9) * Math.sin(t * 3.7 + 1));
/** Join the host's plain data to the lines of a film. */
export const speechFrom = (film, data, { mode = "auto" } = {}) => {
  const lines = castVoices(film, mode); if (!Array.isArray(data) || data.length !== lines.length) throw new Error(`The film has ${lines.length} spoken lines, but the speech has ${Array.isArray(data) ? data.length : "no"} entries.`);
  return lines.map((line, i) => { const d = data[i], seconds = +d.seconds; if (!(seconds > 0 && seconds < 600)) throw new Error(`Speech line ${i + 1} needs its length in seconds.`); const levels = Array.isArray(d.levels) && d.levels.length ? d.levels.map((v) => inside(+v || 0)) : null, words = Array.isArray(d.words) && d.words.length ? d.words.map((w) => ({ w: String(w.text ?? w.w ?? ""), from: +w.from || 0, to: +w.to || 0 })) : undefined;
    const silent = (t) => (words && !words.some((w) => t >= w.from && t < w.to) ? 0.02 : moving(t)); return { ...line, seconds, words, pcm: d.pcm ? Float32Array.from(d.pcm) : undefined, rate: d.rate, ...(Array.isArray(d.strong) && { strong: d.strong.map(Number) }), ...(Array.isArray(d.mouth) && d.mouth.length && { mouth: (t) => { const p = Math.max(0, t * 30), a = d.mouth[Math.floor(p)] || [0, 0], b = d.mouth[Math.floor(p) + 1] || [0, 0], k = p % 1; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; } }), level: levels ? (t) => { const p = t * 30, a = levels[Math.floor(p)] || 0, b = levels[Math.floor(p) + 1] ?? 0; return a + (b - a) * (p % 1); } : silent }; });
};
/** Spoken lines as plain data, to save or send. */
export const speechData = (speech) => speech.map((l) => ({ seconds: +l.seconds.toFixed(3), levels: Array.from({ length: Math.ceil(l.seconds * 30) + 1 }, (_, i) => +inside(l.level(i / 30)).toFixed(3)), ...(l.mouth && { mouth: Array.from({ length: Math.ceil(l.seconds * 30) + 1 }, (_, i) => l.mouth(i / 30).map((v) => +v.toFixed(3))) }), ...(l.strong && { strong: l.strong }), ...((l.words || l.spoken?.length) && { words: wordsOf(l).map((w) => ({ text: w.w, from: +w.from.toFixed(3), to: +w.to.toFixed(3) })) }) }));
