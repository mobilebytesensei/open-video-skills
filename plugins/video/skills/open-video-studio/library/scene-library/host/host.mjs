// The library's side of the handoff in HOST.md. Works in Node and in a browser. A release has it as one file, scene-host.js.
import { applySeries, direct, directScript, redoShot, stageScript } from "../director.js";
import { castVoices, codeOf, fill, ignoredIn, lint, normalise, repair, scriptCheck, timing } from "../engine/draw.js";
import { missingIn, nearest } from "../reading.js";
const PACKAGE = ["script", "prompt", "template", "words", "change", "series", "format", "language", "seconds", "take", "speech", "meta", "empty"];
/**
 * One episode: package in, film plan out. `ask` is the host's own model access, async ({ system, prompt, schema }) => text or object. Without it, a finished script is staged by simple rules.
 * `templates` is templates.json, needed only when the package names a template.
 */
export const produce = async (episode, { ask, templates = [] } = {}) => {
  const { script, template: id, prompt, format = "vertical", language, seconds, speech, meta, take = 1, words, empty } = episode || {}, template = id ? templates.find((t) => t.id === id) : undefined; if (id && !template) throw new Error(`There is no template called ${id}.`); if (!script && !prompt && !template) throw new Error("The package needs a script, a prompt or a template."); let made;
  const { series, change, missing } = missingIn(episode), notes = [...Object.keys(episode).filter((k) => !PACKAGE.includes(k)).map((k) => `the field "${k}" of the package is not known here, so it was not used`), ...(script ? ignoredIn(script) : []), ...missing.map((m) => `${m.kind} "${m.name}" is not in the library, used "${m.usedInstead}", the nearest one`)];
  if (script) made = ask ? await directScript({ script, series, template, format, language, take, empty }, ask) : { ...normalise(stageScript({ script, series, template, format, language, take, empty })), wanted: [] }; else if (prompt && ask) made = await direct({ prompt, template, format, language, words, series, full: true }, ask); else if (template) made = { ...normalise(applySeries({ ...fill(template, words, change), format }, series)), wanted: [] }; else throw new Error("A prompt needs `ask`, because only a model can turn it into a film.");
  const { recipe } = script ? { recipe: made.film } : repair(made.film), where = (m) => { const test = { character: (s) => s.cast.some((a) => a.who === m.usedInstead), world: (s) => s.world === m.usedInstead }[m.kind]; return test ? recipe.shots.findIndex(test) + 1 : 0; };
  return plan({ ...recipe, ...(meta !== undefined && { meta }) }, { speech, notes: [...notes, ...made.notes], wanted: [...missing.map((m) => ({ ...m, shot: where(m) })), ...made.wanted], check: script ? scriptCheck({ script, template, format, language, seconds, mode: recipe.mode }) : undefined });
};
/** The parts that a recipe named and the library does not have, read from the notes of normalise(). */
const fromNotes = (notes) => notes.flatMap((n) => { const m = /^(?:shot (\d+) )?(character|world|prop|action|look): "(.+)" is not in the library, used "(.*)"$/.exec(n); return m ? [{ kind: m[2], name: m[3].toLowerCase().slice(0, 40), usedInstead: m[4], shot: +m[1] || 0 }] : []; });
/** Everything a host needs to know about a recipe. Call it again when the voices are ready: plan(recipe, { speech }). */
export const plan = (recipe, { speech, notes = [], wanted = [], check } = {}) => { const { film, notes: more } = normalise(recipe), all = [...new Set([...notes, ...more])], seen = new Set(), missing = [...wanted, ...fromNotes(all)].filter((w) => { const key = `${w.kind}|${String(w.name).toLowerCase()}`; if (seen.has(key)) return false; seen.add(key); return true; }), lines = castVoices(film).map((l, i) => ({ line: i + 1, shot: l.shot + 1, speaker: l.by || "narrator", name: l.name, text: l.text, voice: l.voice, language: l.language, feel: l.feel, power: l.power })); return { recipe: film, code: codeOf(film), notes: all, lint: lint(film), lines, timing: timing(film, speech), wanted: missing, meta: film.meta, ...(check && { check }) }; };
/** One shot again, after a note from the user. Every other shot stays the same. */
export const redo = async (recipe, shot, note, ask, options) => { const { film, notes } = await redoShot(recipe, shot, note, ask); return plan({ ...film, ...(recipe.meta !== undefined && { meta: recipe.meta }) }, { ...options, notes }); };
export { nearest };
