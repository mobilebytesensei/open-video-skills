// How long a film of a template can be, and in which shape: the one place for these rules. A release has the answers in catalogue.json, and a host asks shapeFor().
import { LIMITS, createFilm, normalise } from "./film.js"; import { plain } from "./feelings.js"; import { castVoices } from "./voices.js";
/** Seconds. A short film ends at most here, and a film that is written new becomes a long one after `after`, up to `most`. usual is for a long film of a template that is short itself. cinema: a long film with `coverage` cuts itself, so it can fill half an hour. */
export const SPANS = { short: { most: 90 }, long: { after: 150, usual: 300, most: 600 }, cinema: { most: 1800 } };
export const spokenIn = (film) => film.shots.flatMap((s) => [s.caption, ...(s.talk || []).map((l) => l.say), ...(s.cast || []).map((a) => a.say)]).filter(Boolean);
/** "words" when the inputs of a template hold what is said, so that filling them makes a new film. "whole" when most lines are fixed, so that the film itself has to be written. */
export const writesOf = (template) => { const said = spokenIn(template.film); return said.length && said.filter((v) => v.includes("{{")).length / said.length >= 0.8 ? "words" : "whole"; };
/** How long a line of so many letters takes, as in a film without voices. */
const time = (letters) => Math.max(0.9, letters / 14 + 0.25);
/**
 * The lengths of a template in whole seconds: { short: { least, usual, most }, long: { least, usual, most } }. A mode that does not fit is left out.
 * least: its shots with the shortest lines. usual: as it is. most: every line as long as LIMITS allows. A template whose film is written new can also be longer, and long.
 * recipe is the template with its words filled in.
 */
export const lengthsOf = (template, recipe) => {
  const { film } = normalise(recipe), voices = castVoices(film), long = film.mode === "long", limit = LIMITS[film.mode], span = (seconds) => createFilm(recipe, voices.length ? { speech: voices.map((l) => ({ seconds: seconds(l) })) } : {}).settings.seconds;
  const usual = Math.round(createFilm(recipe).settings.seconds), whole = voices.length > 0 && writesOf(template) === "whole", cap = long && film.coverage && film.coverage !== "none" ? SPANS.cinema.most : SPANS[film.mode].most, least = Math.min(usual, Math.ceil(span(() => time(0)))), full = Math.floor(span((l) => time(Math.max([...plain(l.text)].length, l.source === "caption" ? limit.caption : l.source === "say" ? 90 : limit.line)))), most = Math.max(usual, whole ? cap : Math.min(cap, full));
  return { [film.mode]: { least, usual, most }, ...(whole && !long && { long: { least: SPANS.long.after + 1, usual: SPANS.long.usual, most: SPANS.long.most } }) };
};
/**
 * The shape, the mode and the length for a film of a template: { format, mode, seconds }. Use it instead of a rule of your own.
 * row is a template from catalogue.json. seconds is the length that you want. Without it you get the usual one, and a length that does not fit becomes the nearest one that does.
 * The length never changes the shape: format is the one that the template is made for, and row.formats has the others.
 */
export const shapeFor = (row, seconds) => {
  if (!row?.lengths) throw new Error("shapeFor() needs a template from catalogue.json."); const want = +seconds > 0 && Number.isFinite(+seconds) ? +seconds : row.lengths[row.mode].usual, modes = [row.mode, ...Object.keys(row.lengths).filter((m) => m !== row.mode)], fit = (m) => Math.min(row.lengths[m].most, Math.max(row.lengths[m].least, Math.round(want)));
  const mode = modes.reduce((a, b) => (Math.abs(fit(b) - want) < Math.abs(fit(a) - want) ? b : a)); return { format: row.format, mode, seconds: fit(mode) };
};
