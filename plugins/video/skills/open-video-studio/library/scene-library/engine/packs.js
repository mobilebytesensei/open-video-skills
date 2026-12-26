// Add parts from outside the engine: a host's own, or a folder with a pack. The names join the lists that recipes, the schema and the director use.
import { ACTIONS, CAST, HAND } from "./cast.js";
import { LOOKS } from "./look.js";
import { EFFECTS, WORLDS, addProp } from "./world.js";
import { MANNERS } from "./voices.js";
import { LATER } from "./later.js";
import { EXPLAINERS } from "./explain.js"; import { WORDS } from "./layouts.js"; import { SCENERY } from "./scenes.js"; import { PHONE } from "./phone.js"; import { SCREENS } from "./screens.js"; import { DIARY } from "./diary.js"; import { LAUNCH } from "./launch.js"; import { DARK } from "./dark.js";
import family from "./sheru-family.js"; import tall from "./sheru-tall.js"; import epic from "./epic-cast.js"; import ramayana from "./ramayana-cast.js"; import * as stage from "./stage.js"; import * as look from "./look.js"; import { readyFor } from "./info.js";
/** Scenes that a pack or a host draws itself: { id: { label, about, seconds, draw(c, { t, seconds, W, H, G, accent, options, colour }) } }. */
export const SCENES = { ...SCENERY, ...EXPLAINERS, ...WORDS, ...PHONE, ...SCREENS, ...DIARY, ...LAUNCH, ...DARK };
// The people, weapons and places of the Gita and the Mahabharata come last.
// The family of Sheru Bhai: grown-up animals, their jungle, and their world in 3D.
{ const f = family({ stage, look }); Object.assign(CAST, f.characters); Object.assign(WORLDS, f.worlds); Object.assign(MANNERS, f.voices); Object.assign(SCENES, f.scenes); for (const [name, v] of Object.entries(f.scenes)) readyFor.set(name, v.load);
  const t = tall({ stage, look }, f); Object.assign(CAST, t.characters); Object.assign(WORLDS, t.worlds); Object.assign(MANNERS, t.voices);
  const u = epic({ stage, look }); Object.assign(CAST, u.characters); Object.assign(WORLDS, u.worlds); Object.assign(MANNERS, u.voices); Object.assign(ACTIONS, u.actions); Object.assign(SCENES, u.scenes);
  for (const [name, v] of Object.entries(u.props)) { addProp(name, v.draw, { label: v.label, tags: v.tags }); if (v.hand) HAND[name] = v.hand; }
  // The people, things and places of the Ramayana stand on the same body.
  const r = ramayana({ stage, look }, u.body); Object.assign(CAST, r.characters); Object.assign(WORLDS, r.worlds); Object.assign(MANNERS, r.voices);
  for (const [name, v] of Object.entries(r.props)) { addProp(name, v.draw, { label: v.label, tags: v.tags }); if (v.hand) HAND[name] = v.hand; } }
export const PACKS = {};
const id = (v) => { if (!/^[a-z][a-z0-9-]{1,39}$/.test(v)) throw new Error(`"${v}" cannot be a name. Use lowercase letters, numbers and hyphens.`); return v; };
/** A pack may keep a name that came into the library after 2.1.0, because the pack may be older than the part. Then its own drawing is used, and its films stay the same. */
const late = (kind, name) => (LATER[`${kind}s`] || []).includes(name);
const add = (to, from, check, pack, kind, list) => { for (const [name, v] of Object.entries(from || {})) { id(name); if (to[name] && to[name].pack !== pack && !late(kind, name)) throw new Error(`${kind} "${name}" is already in the library. Give yours another name, such as ${pack}-${name}.`); check(v, name); if (typeof v === "object") v.pack = pack; to[name] = v; list.push(name); } };
const need = (ok, text) => { if (!ok) throw new Error(text); };
/**
 * register({ id, label, licence, characters, worlds, props, effects, actions, looks, scenes, voices })
 *   characters: { name: { height, tags, floats, draw(c, p, k) } }   worlds: { name: { label, tags, layers(e) } }   props: { name: { label, tags, draw(c, k, { t, level }) } }
 *   A character or a prop may also bring a 3D model for the style Real 3D: solid(kit), see three-studio.
 *   effects: { name: (e) => (c) => {} }   actions: { name: (t) => pose }   looks: see look.js   scenes: see SCENES   voices: { character: { sex: "f", pitch: 1.1, pace: 1 } }
 * Every drawing must depend on the time it is given and on nothing else, so that any frame can be drawn alone.
 */
export const register = (pack) => {
  const name = id(pack.id || "own"), added = { id: name, label: pack.label || name, licence: pack.licence || "", about: pack.about || "", characters: [], worlds: [], props: [], effects: [], actions: [], looks: [], scenes: [] };
  add(CAST, pack.characters, (v, n) => need(typeof v.draw === "function" && v.height > 0, `character "${n}" needs height and draw`), name, "character", added.characters); add(WORLDS, pack.worlds, (v, n) => { need(typeof v.layers === "function" && v.label, `world "${n}" needs label and layers`); v.tags ||= []; }, name, "world", added.worlds);
  for (const [n, v] of Object.entries(pack.props || {})) { id(n); need(typeof v.draw === "function", `prop "${n}" needs draw`); addProp(n, v.draw, { label: v.label, tags: v.tags || [], pack: name, ...(v.solid && { solid: v.solid }) }); added.props.push(n); } add(EFFECTS, pack.effects, (v, n) => need(typeof v === "function", `effect "${n}" must be a function`), name, "effect", added.effects); add(ACTIONS, pack.actions, (v, n) => need(typeof v === "function", `action "${n}" must be a function`), name, "action", added.actions);
  add(LOOKS, pack.looks, (v, n) => { need(v.label, `look "${n}" needs a label`); v.fps ||= 0; v.tags ||= []; }, name, "look", added.looks); add(SCENES, pack.scenes, (v, n) => need(typeof v.draw === "function", `scene "${n}" needs draw`), name, "scene", added.scenes); for (const [n, v] of Object.entries(pack.voices || {})) MANNERS[n] = { sex: v.sex === "m" ? "m" : "f", pitch: +v.pitch || 1, pace: +v.pace || 1, effect: v.effect || "" }; PACKS[name] = added; return added;
};
