// Is a new film too close to one that is already out? Compares words, openings, endings, plots and shapes. No model is asked, and nothing is sent anywhere.
// A print of a film holds codes in place of its words, so a host can compare the films of different people without showing them to each other.
import { createFilm, normalise } from "./engine/draw.js";
import { fill } from "./engine/index.js";
import { plotPrint, samePlot, usualIn } from "./plot.js";

/** Codes kept for one film. Long films keep the lowest ones, and two films are compared only as far as both lists reach. */
const MOST = 400;
/** The share of the words of the shorter film: from here on two films are the same, or close. */
const SAME = 0.6, CLOSE = 0.3;
/** A film with fewer groups of words than this is judged by its lines only, because a few common words would decide. */
const FEW = 8;

const wordsOf = (text) => String(text || "").toLowerCase().normalize("NFC").replace(/\[[a-z]+\]/g, " ").replace(/[^\p{L}\p{M}\p{N}\s]/gu, "").split(/\s+/).filter(Boolean);
const code = (text) => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
const lineCode = (text) => { const w = wordsOf(text); return w.length > 2 ? code(w.join(" ")) : 0; };
const isPrint = (v) => Array.isArray(v?.words) && !v.shots;
const most = (list) => { const n = new Map(); for (const v of list.filter(Boolean)) n.set(v, (n.get(v) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] || ""; };

/** What a viewer reads in a film without a voice. */
const readIn = (film) => film.shots.flatMap((s) => [s.caption, ...(s.elements || []).flatMap((e) => [e.text, e.note, ...(e.items || []).map((v) => (typeof v === "string" ? v : v?.text || v?.label))])]).filter((v) => wordsOf(v).length);
/** The order of places, people and actions. Two films without any words are compared by it. */
const picturesOf = (film) => code(JSON.stringify(film.shots.map((s) => [s.world, s.scene?.draw || "", (s.cast || []).map((a) => [a.who, a.action])])));

/**
 * The print of a finished film, as small plain data to save beside it. `id` and `channel` are the host's own, and come back in the answer of sameness().
 * `plot` is made.plot of create(). With it, the same story is found in another language or in other words.
 */
export const filmPrint = (recipe, { id = "", channel = "", plot = null } = {}) => {
  const story = plotPrint(plot, code), { film } = normalise(recipe), said = createFilm(film).lines.map((l) => l.text).filter(Boolean), lines = said.length ? said : readIn(film), groups = new Set();
  for (const line of lines) { const w = wordsOf(line); for (let i = 0; i + 3 <= w.length; i++) groups.add(code(w.slice(i, i + 3).join(" "))); }
  return { version: 1, id: String(id), channel: String(channel), template: film.made?.template || "", place: most(film.shots.map((s) => s.world)), music: film.music || "", pictures: picturesOf(film), first: lineCode(lines[0]), last: lineCode(lines[lines.length - 1]), words: [...groups].sort((a, b) => a - b).slice(0, MOST), ...(story && { plot: story }) };
};

/** What a channel can repeat. The story is its goal, what is against it, its turn and its end. */
const habitOf = (print, what) => (what !== "story" ? print[what] : print.plot?.shape?.every(Boolean) ? print.plot.shape.join(", ") : "");

/** How much of the shorter film is also in the other one, from 0 to 1. null: too few words to say. */
const shared = (a, b) => {
  const reach = Math.min(a.length >= MOST ? a[a.length - 1] : Infinity, b.length >= MOST ? b[b.length - 1] : Infinity), x = a.filter((v) => v <= reach), y = new Set(b.filter((v) => v <= reach)), least = Math.min(x.length, y.size);
  return least < FEW ? null : x.filter((v) => y.has(v)).length / least;
};

/**
 * Compare a film with others. `film` is a recipe or a print. `others` are prints: the films of this channel with the newest first, those of other channels, and samplePrints().
 * Gives { level, nearest, habits, tips }. level is "fine", "close" (change it first) or "same" (do not publish it).
 * nearest: the films that are too close, [{ id, channel, level, words, plot, why }]. habits: what comes back too often in the last films of this channel, [{ what, name, films, of }]. A habit does not change the level.
 */
export const sameness = (film, others = [], { channel = film?.channel || "", latest = 10 } = {}) => {
  const own = isPrint(film) ? film : filmPrint(film, { channel }), rest = others.filter((o) => isPrint(o) && !(own.id && o.id === own.id && o.channel === own.channel)), rank = { fine: 0, close: 1, same: 2 };
  const usual = usualIn(channel ? rest.filter((o) => o.channel === channel).map((o) => o.plot) : []);
  const nearest = rest.map((o) => {
    const part = shared(own.words, o.words), words = part ?? 0, first = own.first && own.first === o.first, last = own.last && own.last === o.last, mute = !own.words.length && !o.words.length && own.pictures === o.pictures, story = samePlot(own.plot, o.plot, channel && o.channel === channel ? usual(o.plot) : null);
    // The same goodbye in every episode is normal, so a last line alone is no fault.
    const why = [words >= CLOSE && "words", first && "first line", (words >= CLOSE || first) && last && "last line", mute && "pictures", story.level !== "fine" && "plot"].filter(Boolean);
    return { id: o.id, channel: o.channel, level: words >= SAME || (part === null && first && last) || mute || story.level === "same" ? "same" : why.length ? "close" : "fine", words: Math.round(words * 100) / 100, plot: Math.round(story.words * 100) / 100, why };
  }).filter((v) => v.level !== "fine").sort((a, b) => rank[b.level] - rank[a.level] || Math.max(b.words, b.plot) - Math.max(a.words, a.plot)).slice(0, 5);
  const past = channel ? rest.filter((o) => o.channel === channel).slice(0, latest - 1) : [], habits = past.length < 4 ? [] : ["template", "place", "music", "story"].map((what) => ({ what, name: habitOf(own, what), films: 1 + past.filter((o) => habitOf(o, what) === habitOf(own, what)).length, of: past.length + 1 })).filter((h) => h.name && h.films / h.of > 0.5);
  const level = nearest[0]?.level || "fine", why = new Set(nearest.flatMap((v) => v.why)), tips = [level === "same" && "This film is already out. Write a new story, and do not only change its colours, music or voice.", level === "close" && why.has("words") && "Many of its words are in another film. Tell another case, with other facts and another turn.", level !== "fine" && why.has("plot") && "The same story is already told, in another language or in other words. Change who it is about, what happens and how it ends, and not only the words.", level === "close" && why.has("first line") && "Another film opens with the same line. Write a new opening.", habits.some((h) => h.what === "template") && "Most of the last films have the same shape. Choose another template, or let the story turn and end in another way.", habits.some((h) => h.what === "story") && "Most of the last films tell the same kind of story, with the same turn and the same end. Let the next one go wrong, or end in another way."].filter(Boolean);
  return { level, nearest, habits, tips };
};

/** The prints of everything that this library gives to everybody: each template with its sample words, and each sample episode of a starter. Pass them to sameness(), so that nobody publishes a sample as it is. */
export const samplePrints = ({ films = [], starters = [] } = {}) => [
  ...films.map((t) => filmPrint(fill(t), { id: t.id, channel: "samples" })),
  ...starters.flatMap((s) => Object.entries(s.templates).flatMap(([language, id]) => { const t = films.find((v) => v.id === id); return t ? s.episodes[language].map((words, i) => filmPrint(fill(t, { ...words, episode: String(i + 1) }), { id: `${id}/${i + 1}`, channel: "samples" })) : []; })),
];

/**
 * What to send to create() for an episode of a channel that begins with a starter. The words are new, and the ten sample episodes are only avoided.
 * `angle` is what this person brings: who they are, what they have seen, whom they talk to. `used` are the titles or subjects of the channel so far.
 */
export const starterRequest = (starter, { language = "en", angle = "", subject = "", number = 1, used = [], ...more } = {}) => {
  const lang = starter.templates[String(language).slice(0, 2)] ? String(language).slice(0, 2) : "en";
  if (!String(angle).trim()) throw new Error("A channel needs its own angle. Ask the person who they are, what they know or have seen, and whom they talk to.");
  return { ...more, template: starter.templates[lang], language, story: false, words: { ...more.words, episode: String(number) }, avoid: [...used, ...starter.episodes[lang].map((e) => e.title)], prompt: [`Episode ${number} of the series "${starter.show[lang]}", about: ${starter.label[lang]}.`, subject && `Subject: ${subject}`, `The person behind this channel, and their own angle: ${angle}`, "Choose a subject and an example that fit this person, and that another channel with the same series would not have.", `Rules of the series: ${starter.rules.join(". ")}.`].filter(Boolean).join("\n") };
};
