// What a template asks of an application, as ids of NEEDS in adopt.js. A scene of the engine or of a pack says it in its own `needs`.
import { normalise } from "./film.js"; import { SCENES } from "./packs.js"; import { castVoices } from "./voices.js";
/** makeNeedsOf(fill) gives needsOf(template), for a template of the catalogue and for a person's own. */
export const makeNeedsOf = (fill) => (template) => {
  const plays = template.plays || "browser", film = plays === "browser" ? normalise(fill(template)).film : null;
  return [...new Set([`play:${plays}`, ...(template.inputs || []).map((i) => `input:${i.type || "text"}`), ...(film ? film.shots.flatMap((s) => SCENES[s.scene?.draw]?.needs || []) : []), ...(film && !castVoices(film).length ? ["silent"] : [])])];
};
