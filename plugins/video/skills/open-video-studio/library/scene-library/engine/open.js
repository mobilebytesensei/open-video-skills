// One way to open any template, whatever draws it, for an application that records the canvas itself: see "Record it yourself" in HOST.md.
import { allFontsFor, loadFonts } from "./fonts.js"; import { createFilm, normalise } from "./film.js"; import { loadPictures, lostPictures } from "./info.js"; import { settle } from "./ready.js"; import { castVoices } from "./voices.js"; import { speechFrom } from "./speech-data.js";
/** Sounds that play quietly under the whole film. */
export const BEDS = ["day", "night", "rain"];
const every = (v) => (typeof v === "string" ? `${v} ` : v && typeof v === "object" ? Object.values(v).map(every).join("") : "");
/**
 * open(template, { words, change, style, format, speech, assets, films, canvas }) gives a film with
 *   canvas, format, width, height, duration, lines, cues, ready and seek(t).
 * template is an id or the template itself. With an id, the films come from films, or from assets + "templates.json".
 * seek(t) draws at once: the picture is on the canvas when it returns. The same t always gives the same picture.
 * ready resolves when the fonts and pictures are there, and rejects when one is missing. Wait for it before the first seek.
 */
export const makeOpen = (fill) => async (template, { words = {}, change = {}, style, format, speech, assets = "", films, canvas, limits } = {}) => {
  const base = assets && !assets.endsWith("/") ? `${assets}/` : assets; let t = template;
  if (typeof t === "string") { const list = films || await fetch(`${base}templates.json`).then((r) => { if (!r.ok) throw new Error(`templates.json is missing at ${base || "this address"}`); return r.json(); }); t = list.find((v) => v.id === template); if (!t) throw new Error(`There is no template called ${template}.`); }
  if (!t?.film?.shots) throw new Error(`The template ${t?.id || ""} is not played by this engine.`);
  const recipe = fill(t, words, { ...change, ...(style && { style }), ...(format && { format }) }), { film: clean } = normalise(recipe, { limits }), given = speech && speechFrom(clean, speech.map((v) => (typeof v === "number" ? { seconds: v } : v))), film = createFilm(recipe, { speech: given || null, limits }), { width, height, seconds, fps } = film.settings, out = canvas || document.createElement("canvas"); out.width = width; out.height = height; const c = out.getContext("2d");
  const ready = (async () => { await loadFonts(allFontsFor(film.film), 0, { assets: base }); await loadPictures(film.film); const mine = every([film.film.brand.logo, film.film.shots.map((s) => [s.set.picture, s.elements.map((v) => v.src), s.scene?.options])]), lost = lostPictures().filter((v) => mine.includes(v)); if (lost.length) throw new Error(`These pictures are missing: ${lost.map((v) => v.slice(0, 80)).join(", ")}`); const calm = await settle(film, { wait: 15000 }); if (!calm.ready) throw new Error(`The picture did not stay the same: ${calm.changed.join(", ")}`); })(); ready.catch(() => {});
  return { template: t.id, recipe, notes: [...(recipe.notes || []), ...film.notes], film, canvas: out, format: film.film.format, width, height, fps, duration: seconds, ready, seek: (time) => film.draw(c, Math.min(Math.max(0, time), seconds)), lines: film.lines.map((l) => ({ text: l.text, by: l.by || "narrator", shot: l.shot, start: l.t, end: l.t + l.seconds })), cues: film.cues.map(({ t: at, sound, volume = 1 }) => ({ at, sound, volume, sample: `samples/sounds/${sound}.mp3`, ...(BEDS.includes(sound) && { loop: true }) })) };
};
/** The spoken lines of a template, in order, for the voices. Record them, then give their lengths to open() as speech. */
export const makeLinesOf = (fill) => (template, { words = {}, change = {} } = {}) => castVoices(normalise(fill(template, words, change)).film).map((l) => ({ text: l.text, by: l.by || "narrator", voice: l.voice, language: l.language, feel: l.feel, pitch: l.pitch, pace: l.pace, effect: l.effect }));
