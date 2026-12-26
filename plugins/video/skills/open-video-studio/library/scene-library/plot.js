// What happens under the words of a film, so that the same story is found in another language or told in other words.
// The model that writes a film also fills in PLOT, in the same answer. Comparing two plots asks no model.
const word = (description) => ({ type: "string", description }), list = (items, description) => ({ type: "array", items, description }), one = (values, description) => ({ type: "string", enum: values, description });
const SHAPE = {
  goal: one(["win", "get", "find", "protect", "escape", "love", "prove", "understand", "change", "none"], "What the main person wants, or what the film wants for its viewer"),
  against: one(["person", "nature", "time", "money", "self", "rule", "secret", "mistake", "none"], "What stands in the way"),
  turn: one(["discovery", "trick", "sacrifice", "accident", "help", "choice", "reversal", "answer", "none"], "What changes everything"),
  end: one(["won", "lost", "bittersweet", "open", "justice", "joke", "lesson"], "How it ends"),
};
const PARTS = {
  who: list(word("One common noun"), "Up to 3. Who it is about, each as one common noun for the role, such as farmer, mother or alarm clock. No invented names"),
  things: list(word("One common noun"), "4 to 6. The objects, places and events without which it would be another story, the most particular one first. Each as one common English noun, singular, the most usual word for it"),
  real: list(word("A name or a year"), "Up to 6. Real names, places and years in it, in their usual English form, such as Boston or 1919. Empty when it has none"),
  steps: list(word("Up to 6 words"), "3 to 5. What happens, in the order of time and not of telling. Each up to 6 words: who, one plain verb in the present, what. For example: farmer digs well"),
  ...SHAPE,
};
/** The part of an answer that holds the plot. It is always in English, so that films in two languages can be compared. */
export const PLOT = { type: "object", description: "What happens in this film, so that a computer can recognise the same story in another language or in other words. Always in English, also for a film in another language. Do not repeat the lines of the film: say what happens under them", properties: PARTS, required: Object.keys(PARTS), additionalProperties: false };

/** Clean what a model wrote. null when there is no plot in it. */
export const plotOf = (v) => {
  const rows = (key, most, long) => (Array.isArray(v?.[key]) ? v[key] : []).map((s) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, long)).filter(Boolean).slice(0, most);
  const plot = { who: rows("who", 3, 40), things: rows("things", 6, 40), real: rows("real", 6, 40), steps: rows("steps", 5, 90), ...Object.fromEntries(Object.entries(SHAPE).map(([key, s]) => [key, s.enum.includes(v?.[key]) ? v[key] : ""])) };
  return plot.steps.length && plot.who.length + plot.things.length ? plot : null;
};

const SMALL = new Set("a an the of to in on at for from with and or is are be it its his her their this that not no by as up out into he she they him them who what".split(" "));
/** "sachets" and "sachet", "carries" and "carry" count as one word. */
const stem = (w) => { for (const s of ["ing", "ies", "es", "ed", "s"]) if (w.endsWith(s) && w.length - s.length >= 3) return w.slice(0, -s.length) + (s === "ies" ? "y" : ""); return w; };
const words = (rows) => [...new Set(rows.flatMap((r) => r.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || []).filter((w) => !SMALL.has(w)).map(stem))];
/** The plot as numbers, for the print of a film: `about` (who and what), `all` (every word of it), and `shape` (goal, against, turn and end). */
export const plotPrint = (v, code) => { const plot = plotOf(v), codes = (rows) => words(rows).map(code).sort((a, b) => a - b); return plot && { about: codes([...plot.who, ...plot.things]), all: codes([...plot.who, ...plot.things, ...plot.real, ...plot.steps]), shape: Object.keys(SHAPE).map((key) => plot[key]) }; };

/**
 * The words that a channel uses all the time: its people, its bus, its island. They say nothing about a single film.
 * Gives a function for one of these films: which words do at least two, and a third, of the other films have? The film itself is left out, so that a copy is still found.
 */
export const usualIn = (plots) => { const n = new Map(), rows = plots.filter((p) => Array.isArray(p?.all)); for (const p of rows) for (const v of p.all) n.set(v, (n.get(v) || 0) + 1); return (film) => { const own = new Set(film?.all || []), others = rows.length - (rows.includes(film) ? 1 : 0); return (v) => { const times = (n.get(v) || 0) - (rows.includes(film) && own.has(v) ? 1 : 0); return times >= 2 && times / others >= 1 / 3; }; }; };

/** Fewer words than this say nothing. */
const FEW = 6;
const part = (a, b) => { const least = Math.min(a.length, b.length), set = new Set(b); return least ? a.filter((v) => set.has(v)).length / least : 0; };
/**
 * Two plots: { level, words }. The numbers come from a test with real pairs, see tests/plots.json. Films that only share a subject stay clearly under them.
 * `usual` says which words do not count, see usualIn().
 * A short plot with the same people and things, and the same way to the same end, is close with fewer equal words.
 */
export const samePlot = (a, b, usual = null) => {
  if (usual) [a, b] = [a, b].map((p) => p && Array.isArray(p.all) && { ...p, about: (p.about || []).filter((v) => !usual(v)), all: p.all.filter((v) => !usual(v)) });
  if (!Array.isArray(a?.all) || !Array.isArray(b?.all) || Math.min(a.all.length, b.all.length) < FEW) return { level: "fine", words: 0 };
  const all = part(a.all, b.all), shape = (a.shape || []).filter((v, i) => v && v === b.shape?.[i]).length;
  return { level: all >= 0.65 && shape >= 2 ? "same" : all >= 0.45 || (all >= 0.35 && shape >= 3 && part(a.about, b.about) >= 0.5) ? "close" : "fine", words: all };
};
