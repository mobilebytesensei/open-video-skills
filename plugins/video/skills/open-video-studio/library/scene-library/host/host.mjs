// The library's side of the handoff in HOST.md. Works in Node and in a browser.
import { applySeries, direct, directScript, redoShot, stageScript } from "../director.js";
import { castVoices, codeOf, fill, lint, normalise, repair, scriptCheck, timing } from "../engine/index.js";
/**
 * One episode: package in, film plan out. `ask` is the host's own model access, async ({ system, prompt, schema }) => text or object. Without it, a finished script is staged by simple rules.
 * `templates` is templates.json, needed only when the package names a template.
 */
export const produce = async (episode, { ask, templates = [] } = {}) => {
  const { script, series, template: id, prompt, format = "vertical", language, seconds, speech, meta, take = 1, words, change } = episode || {}, template = id ? templates.find((t) => t.id === id) : undefined; if (id && !template) throw new Error(`There is no template called ${id}.`); if (!script && !prompt && !template) throw new Error("The package needs a script, a prompt or a template."); let made;
  if (script) made = ask ? await directScript({ script, series, template, format, language, take }, ask) : { ...normalise(stageScript({ script, series, template, format, language, take })), wanted: [] }; else if (prompt && ask) made = await direct({ prompt, template, format, language, words, series, full: true }, ask); else if (template) made = { ...normalise(applySeries({ ...fill(template, words, change), format }, series)), wanted: [] }; else throw new Error("A prompt needs `ask`, because only a model can turn it into a film.");
  const { recipe } = script ? { recipe: made.film } : repair(made.film); return plan({ ...recipe, ...(meta !== undefined && { meta }) }, { speech, notes: made.notes, wanted: made.wanted, check: script ? scriptCheck({ script, template, format, language, seconds, mode: recipe.mode }) : undefined });
};
/** Everything a host needs to know about a recipe. Call it again when the voices are ready: plan(recipe, { speech }). */
export const plan = (recipe, { speech, notes = [], wanted = [], check } = {}) => { const { film, notes: more } = normalise(recipe), lines = castVoices(film).map((l, i) => ({ line: i + 1, shot: l.shot + 1, speaker: l.by || "narrator", name: l.name, text: l.text, voice: l.voice, language: l.language, feel: l.feel, power: l.power })); return { recipe: film, code: codeOf(film), notes: [...new Set([...notes, ...more])], lint: lint(film), lines, timing: timing(film, speech), wanted, meta: film.meta, ...(check && { check }) }; };
/** One shot again, after a note from the user. Every other shot stays the same. */
export const redo = async (recipe, shot, note, ask, options) => { const { film, notes } = await redoShot(recipe, shot, note, ask); return plan({ ...film, ...(recipe.meta !== undefined && { meta: recipe.meta }) }, { ...options, notes }); };
