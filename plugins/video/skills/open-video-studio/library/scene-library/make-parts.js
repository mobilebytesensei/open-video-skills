// New animals, places, things and actions for one story. The model describes in short lines what the library does not have, and the engine draws it: engine/own-animals.js, engine/own-parts.js and engine/own-moves.js.
// The model is asked only when something is missing. Works in a browser and on a server: you give it `ask`, async ({ system, prompt, schema, effort, task }) => text or object.
import { cleanCharacters, idOf } from "./engine/design.js";
import { DESIGN } from "./engine/cast.js";
import { LAYERS, MOVES, SHAPES, cleanParts } from "./engine/own-parts.js";
import { cleanMoves } from "./engine/own-moves.js";
import { parts } from "./engine/draw.js";
import { clearFaces, read } from "./director.js";

const text = { type: "string" }, number = { type: "integer" }, many = (items) => ({ type: "array", items }), one = (list) => ({ type: "string", enum: list }), object = (properties) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const KINDS = { character: "animal", world: "place", prop: "thing", action: "action" }, COLOURS = ["colour", "belly", "inner", "foot", "patch", "stripes", "mane", "antlers", "shell", "spots", "beak", "crest", "disc", "scarf", "iris", "hornColour", "fin", "wool", "spikes"], NUMBERS = ["size", "neck", "legLength", "bulk", "hump", "limbs"], WORDS = { body: "bodies", ear: "ears", snout: "snouts", horns: "horns", tail: "ends" }, FLAGS = ["whisk", "air", "eyePatch"];
const isHex = (v) => /^#[0-9a-f]{6}$/i.test(v || ""), short = (v, n) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);

/** What can be made new: animals, places, things and actions. An art style cannot. */
export const canMake = (wanted) => (Array.isArray(wanted) ? wanted : []).filter((w) => KINDS[w?.kind] && w.name).slice(0, 8);
/** How to write each kind. Only the kinds that are missing are in the question. */
const HOW = {
  character: () => `ANIMAL. One line for each property, only those it has:
body ${DESIGN.bodies.filter((v) => v !== "upright").join("|")} (four legs, arms like an octopus)
ear ${DESIGN.ears.join("|")} · snout ${DESIGN.snouts.join("|")} · horns ${DESIGN.horns.join("|")} · tail ${DESIGN.ends.join("|")}
neck, legLength, bulk 0 to 100 (50 is a horse) · hump 0 to 2 · limbs 0 to 12 · size 0.5 to 1.4
${COLOURS.filter((v) => !["inner", "disc", "iris"].includes(v)).join(", ")}: a colour each. colour is the whole body.
sounds ${["girl", "boy", "woman", "man", "grandma", "grandpa", "small", "big", "robot"].join("|")}
Camel: ["body four","colour #d9a566","belly #f0d9a8","mane #a8743a","snout long","ear leaf","tail tuft","neck 75","legLength 75","hump 1","size 1.2"]`,
  world: () => `PLACE. First its base, then 3 to 7 layers from far to near:
sky #top #bottom · ground #colour · indoor #wall (instead of a sky) · water (when it is under water)
layer: name #colour far size many, each 0 to 100, and at 0 to 100 for only one of it in that spot
names: ${LAYERS.filter((v) => v !== "thing").join(", ")}, or thing:id for a thing of the film or the library
Harbour: ["sky #8fc8e8 #fdf0dc","ground #b89a74","sea #3a8ab8 70 40 50","houses #e8c89a 60 40 50 at 85","poles #6b5a4a 30 40 40"]`,
  prop: () => `THING. 3 to 14 shapes, from back to front: shape x y width height #colour, then maybe turn degrees, and one of ${MOVES.filter(Boolean).join("|")}
shapes: ${SHAPES.join(", ")}. x is from the middle, y is from the ground up to the middle of the shape. A person is 285 high. Things for a hand are about 120 high here, and get small by themselves. To ride it: seat x y, or inside x y behind its side, as in a boat.
When nothing stands for it now, or an emoji, say where it goes, once for each shot: put shot who (in the hand), or put shot ground|back|front|air x tiny|small|normal|big|huge.
Pocket watch: ["ring 0 128 34 34 #c9992e","round 0 62 120 120 #d9a93a","round 0 62 94 94 #fff6e0","line 0 78 7 34 #3a2a40","line 10 62 34 6 #c0392b turn 20 spin"]`,
  action: () => `ACTION. What one figure does with its body, as 2 to 6 poses that repeat:
seconds 0.3 to 12 for all poses once · once (when it happens one time and stays in the last pose) · step 0 to 4 (legs that walk, steps in a second) · holds id (a thing in the front hand)
pose at: at is 0 to 100, the moment of the pose. After it, only what the pose needs: front out high · back out high (the two hands: out 0 to 100 away from the body, high 0 hanging down, 50 at the chest, 100 above the head) · lean -80 to 80 (forward is more than 0) · up 0 to 400 (off the ground) · sit 0 or 1 · roll 0 to 100 (100 lies flat) · open 0 to 100 (mouth) · smile -100 to 100 · look x y, each -100 to 100 (x 100 is forward, y 100 is down)
beside id size x y x y: a thing on its own way beside the figure, through 1 to 8 points. End with behind when it is behind the body, such as a rope to climb, so that no face is covered. x 0 is its middle and more is in front, y is from the ground up. Size 40 is as big as in a hand. The same line again is one more of it.
Use the ids of things in use, or ball, book, flower. A thing that it needs may be one more part: made thing, the same for.
Juggle: ["seconds 1.2","pose 0 front 45 25 back 45 40 look 0 -80","pose 50 front 45 40 back 45 25 look 20 -80","beside ball 40 70 140 45 330 -20 400 -70 140 0 110","beside ball 40 70 140 45 330 -20 400 -70 140 0 110"]`,
};
const system = (kinds) => `You design parts for a simple cartoon film that its drawing library does not have. An engine draws them from your short lines. Give each part that is asked for once, with its number in "for".
- replaces: the id in the film that stands there now. shots: the numbers of the shots where it belongs, or an empty list for every shot with that id.
- made: "animal", "place", "thing" or "action". Use "none" with no lines when what the film has now is already right, or when it is a human.
- label: its short name in English. Colours are #rrggbb. Draw what makes it easy to know at once, in clear, warm colours. Never copy a character or a logo that belongs to somebody.

${Object.keys(HOW).filter((k) => kinds.includes(k)).map((k) => HOW[k]()).join("\n\n")}`;

const wordsOf = (v) => String(v ?? "").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || [], single = (w) => w.replace(/(?<=[^s])s$/, "");
/** True when two names mean the same part: "ropes" and "rope", "tanker" and "water tanker", but not "well" and "well rope". */
export const sameName = (a, b) => { const [x, y] = [a, b].map((v) => wordsOf(v).map(single)).sort((p, q) => p.length - q.length); return x.length > 0 && x.at(-1) === y.at(-1) && x.every((w) => y.includes(w)); };
const HOME = { character: "characters", world: "places", prop: "things", action: "actions" };
/** A wish that this film or its series has a drawing for already: { id, design }. It is used again, so that it looks the same in every film. */
const drawnBefore = (have, w) => { const found = Object.entries(have?.[HOME[w.kind]] || {}).find(([id, v]) => v.builder !== "copy" && v.builder !== "person" && (sameName(w.name, id) || sameName(w.name, v.label))); return found && { id: found[0], design: found[1] }; };
/** What the library has under this very name. A series asks without seeing the list of things, so it can wish for a bucket. */
export const inLibrary = (w) => { const p = parts(), list = { character: p.characters.map((c) => c.id), world: p.worlds.map((v) => v.id), prop: p.props, action: p.actions }[w.kind] || [], name = wordsOf(w.name).map(single).join(""); return list.some((id) => wordsOf(id).map(single).join("") === name); };

/** The question for what is missing. used: { character: ids, world: ids, prop: ids } that are in the film or the series now. about: a few lines on the story. */
export const partsQuestion = (wanted, { used = {}, about = "", have } = {}) => {
  const list = canMake(wanted), ids = [...new Set(list.flatMap((w) => used[w.kind] || []))].slice(0, 60);
  return { task: "parts", effort: "low", system: system(list.map((w) => w.kind)), prompt: `${about ? `<story>${String(about).trim().slice(0, 2200)}</story>\n\n` : ""}Missing:\n${list.map((w, i) => `${i + 1}. ${KINDS[w.kind]} "${short(w.name, 40)}"${w.usedInstead ? `, now shown as "${short(w.usedInstead, 40)}"` : ""}${w.shot ? `, first in shot ${w.shot}` : ""}${have && drawnBefore(have, w) ? ". It is drawn already: give only replaces, shots or put lines" : ""}`).join("\n")}\n\nIn use now: ${[...new Set(list.map((w) => w.kind))].map((k) => `${KINDS[k]}s: ${(used[k] || []).slice(0, 30).join(", ") || "none"}`).join(". ")}`,
    schema: object({ parts: many(object({ for: number, made: one(["animal", "place", "thing", "action", "none"]), label: text, replaces: one(["", ...ids]), shots: many(number), lines: many(text) })) }) };
};

const animalFrom = (lines) => { const o = { builder: "animal" }; for (const line of lines) { const [key, v = ""] = line.replace(":", " ").trim().split(/\s+/); if (COLOURS.includes(key) && isHex(v)) o[key] = v; else if (NUMBERS.includes(key) && Number.isFinite(parseFloat(v))) o[key] = parseFloat(v); else if (WORDS[key] && DESIGN[WORDS[key]].includes(v)) o[key] = v; else if (key === "sounds") o.sounds = v; else if (FLAGS.includes(key)) o[key] = v !== "false" && v !== "0"; } if (o.snout === "trunk") delete o.beak; return o.body || o.colour ? o : null; };
const placeFrom = (lines, known) => {
  const o = { layers: [] }; for (const line of lines) { const v = line.replace(/^layer:?\s*/i, "").replace(/,/g, " ").trim().split(/\s+/), key = v[0].toLowerCase().replace(/:$/, ""), hexes = v.filter(isHex);
    if (key === "sky") { if (hexes.length) o.sky = hexes; } else if (key === "ground") { if (hexes[0]) o.ground = hexes[0]; } else if (key === "indoor") { o.indoor = true; if (hexes[0]) o.wall = hexes[0]; } else if (key === "water") o.water = true;
    else { const thing = /^thing:(.+)/.exec(key)?.[1], what = thing ? "thing" : key, at = v.indexOf("at"), n = v.slice(1, at < 0 ? undefined : at).filter((q) => /^\d+(\.\d+)?$/.test(q)).map(Number); if (LAYERS.includes(what) && (!thing || known.has(idOf(thing)))) o.layers.push({ what, ...(thing && { thing: idOf(thing) }), colour: hexes[0] || "#8fae7a", far: n[0] ?? 40, size: n[1] ?? 50, many: n[2] ?? 50, ...(at > 0 && Number.isFinite(+v[at + 1]) && { x: +v[at + 1] }) }); } }
  return o.layers.length || o.sky || o.wall ? o : null;
};
const thingFrom = (lines) => { const list = []; let seat = null; for (const line of lines) { const v = line.replace(/,/g, " ").trim().split(/\s+/), shape = v[0].toLowerCase(); if (["seat", "inside"].includes(shape) && Number.isFinite(+v[1]) && Number.isFinite(+v[2])) { seat = { seat: [+v[1], +v[2]], ...(shape === "inside" && { inside: true }) }; continue; } const n = v.slice(1, 5).map(Number), colour = v.find(isHex), turn = v.indexOf("turn"); if (SHAPES.includes(shape) && n.length === 4 && n.every(Number.isFinite)) list.push({ shape, x: n[0], y: n[1], w: n[2], h: n[3], colour: colour || "#b98a5a", ...(turn > 0 && Number.isFinite(+v[turn + 1]) && { turn: +v[turn + 1] }), ...(v.find((q) => q && MOVES.includes(q)) && { moves: v.find((q) => q && MOVES.includes(q)) }) }); } return list.length ? { parts: list, ...seat } : null; };
const SPOTS = ["ground", "back", "front", "air"], BIG = ["tiny", "small", "normal", "big", "huge"];
/** Where a new thing goes when nothing stands there now: "put 3 boy-1" or "put 3 ground 60 small". */
const putsFrom = (lines) => lines.map((l) => l.replace(/,/g, " ").trim().split(/\s+/)).filter((v) => v[0].toLowerCase() === "put" && +v[1] >= 1 && v[2]).map(([, shot, where, x, size]) => (SPOTS.includes(where) ? { shot: Math.round(+shot), place: where, x: Number.isFinite(+x) ? clampTo(Math.round(+x), 0, 100) : 50, size: BIG.find((v) => v === size || v === x) || "normal" } : { shot: Math.round(+shot), who: where }));
const actionFrom = (lines) => {
  const o = { poses: [], beside: [] }, whole = (v) => (v === undefined || v === "" ? NaN : +v), hand = (out, high) => [clampTo(out / 100, -0.6, 1.1), 0.45 - 1.4 * clampTo(high / 100, 0, 1)];
  for (const line of lines) { const v = line.replace(/[,:]/g, " ").trim().split(/\s+/), key = v[0].toLowerCase();
    if (key === "seconds" || key === "step") { if (whole(v[1]) >= 0) o[key] = +v[1]; } else if (key === "once") o.once = true; else if (key === "holds") o.holds = idOf(v[1]);
    else if (key === "beside") { const n = v.slice(2).map(whole), path = []; for (let i = 1; i + 1 < n.length; i += 2) if (Number.isFinite(n[i]) && Number.isFinite(n[i + 1])) path.push([n[i], n[i + 1]]); if (path.length) o.beside.push({ what: idOf(v[1]), size: n[0], path, ...(v.at(-1).toLowerCase() === "behind" && { behind: true }) }); }
    else if (key === "pose") { const at = whole(v[1]), pose = Number.isFinite(at) ? { at: clampTo(at / 100, 0, 1) } : {}; for (let i = Number.isFinite(at) ? 2 : 1; i < v.length; i++) { const k = v[i].toLowerCase(), a = whole(v[i + 1]), b = whole(v[i + 2]); if (!Number.isFinite(a)) continue; if (["front", "back", "look"].includes(k)) { if (!Number.isFinite(b)) continue; if (k === "look") pose.look = [a / 100, b / 100]; else { const h = hand(a, b); pose[k === "front" ? "right" : "left"] = k === "front" ? h : [-h[0], h[1]]; } i += 2; } else if (k === "up") { pose.up = a; i++; } else if (k === "sit") { pose.sit = a > 1.25 ? a / 100 : a; i++; } else if (["lean", "roll", "open", "smile"].includes(k)) { pose[k] = a / 100; i++; } } o.poses.push(pose); } }
  return o.poses.length ? o : null;
};
const clampTo = (v, a, b) => Math.min(b, Math.max(a, v));
/** The answer, checked and cleaned: [{ wish, kind, id, replaces, shots, design }]. A part that cannot be drawn is not in the list. taken: ids that the new ones must not have. */
export const partsFrom = (answer, wanted, { used = {}, taken = [], have } = {}) => {
  const list = canMake(wanted), out = [], names = new Set(taken), given = (Array.isArray(answer?.parts) ? answer.parts : []).filter((v) => v && Array.isArray(v.lines)), helpers = new Set(), old = (w) => have && !helpers.has(w) && drawnBefore(have, w), own = new Set(parts().props), done = new Set();
  // Things first, because a place or an action can have one in it.
  for (const v of [...given].sort((a, b) => (b.made === "thing") - (a.made === "thing"))) {
    const asked = list[Math.round(v.for) - 1], wish = v.made === "thing" && asked && ["action", "world"].includes(asked.kind) ? { kind: "prop", name: short(v.label, 40) || asked.name, usedInstead: "", shot: 0 } : asked, lines = v.lines.map((l) => short(l, 160)).filter(Boolean).slice(0, 24); if (wish !== asked) helpers.add(wish); if (!wish || done.has(wish) || v.made !== KINDS[wish.kind] || !(lines.length || old(wish))) continue;
    const label = short(v.label, 40) || wish.name, raw = v.made === "animal" ? animalFrom(lines) : v.made === "place" ? placeFrom(lines, own) : v.made === "action" ? actionFrom(lines) : thingFrom(lines), replaces = (used[wish.kind] || []).includes(v.replaces) ? v.replaces : wish.kind === "action" && (used.action || []).includes(wish.usedInstead) ? wish.usedInstead : "", put = wish.kind === "prop" ? putsFrom(lines) : [], shots = [...new Set((Array.isArray(v.shots) ? v.shots : []).map(Math.round).filter((n) => n > 0))], before = old(wish); if (before) { done.add(wish); out.push({ wish, kind: wish.kind, id: before.id, replaces, shots, put, design: before.design }); continue; } if (!raw) continue;
    let id = idOf(label) || idOf(wish.name) || `own-${v.made}`; while (names.has(id)) id = `my-${id}`.slice(0, 30) === id ? `${id.slice(0, 27)}-${names.size}` : `my-${id}`.slice(0, 30); names.add(id);
    const design = wish.kind === "action" ? cleanMoves({ [id]: { ...raw, label } }, [...own]).actions[id] : wish.kind === "character" ? cleanCharacters({ [id]: { ...raw, label } }).characters[id] : cleanParts({ places: {}, things: out.filter((q) => q.kind === "prop").reduce((o, q) => ({ ...o, [q.id]: q.design }), {}), [wish.kind === "world" ? "places" : "things"]: { ...(wish.kind === "prop" ? {} : null), [id]: { ...raw, label } } })[wish.kind === "world" ? "places" : "things"][id]; if (!design) continue;
    delete design.tags; if (wish.kind === "prop") own.add(id); done.add(wish); out.push({ wish, kind: wish.kind, id, replaces, shots, put, design });
  }
  return out;
};
const VOICED = ["label", "voice", "sounds"], swapIn = (design, old) => { const next = { ...design }; if (old) for (const k of VOICED) if (old[k] && old[k] !== "auto") next[k] = old[k]; return next; };
const emojiIn = (v) => String(v || "").match(/\p{Extended_Pictographic}/gu) || [];
/** The new parts, put into a film in place of what stood there. Gives { film, left }: left is what still has no part of its own. */
export const placeParts = (film, made) => {
  const out = structuredClone(film), left = []; out.characters ||= {};
  for (const m of made) { const here = (n) => !m.shots.length || m.shots.includes(n + 1); let hits = 0;
    if (m.kind === "character") { const old = out.characters[m.replaces]; if (!m.replaces) { left.push(m.wish); continue; } if (old && old.builder !== "copy") { out.characters[m.replaces] = swapIn(m.design, old); hits++; } else { out.characters[m.id] = swapIn(m.design, old); for (const s of out.shots) for (const a of s.cast || []) if (a.who === m.replaces) { a.who = m.id; hits++; } if (out.host === m.replaces) out.host = m.id; if (out.voices?.[m.replaces]) { out.voices[m.id] = out.voices[m.replaces]; delete out.voices[m.replaces]; } } }
    if (m.kind === "world") out.shots.forEach((s, n) => { if (m.shots.length ? here(n) : s.world === m.replaces) { s.world = m.id; hits++; } });
    // An action such as "wave" is right in other shots, so only the shot that missed something gets the new one.
    if (m.kind === "action" && m.replaces) { const at = m.shots.length ? m.shots : m.wish.shot ? [m.wish.shot] : [], swap = (o, k) => { if (o?.[k] === m.replaces) { o[k] = m.id; hits++; } }; out.shots.forEach((s, n) => { if (at.length && !at.includes(n + 1)) return; for (const a of s.cast || []) { swap(a, "action"); swap(a, "then"); for (const b of a.beats || []) swap(b, "action"); } for (const l of s.talk || []) { swap(l, "action"); swap(l, "react"); }
      // Hands that are busy with something of the action hold nothing else.
      if (m.design.beside?.length && m.design.poses.every((v) => v.left && v.right)) for (const s of out.shots) for (const a of s.cast || []) if (a.action === m.id) { a.holds = ""; for (const b of a.beats || []) b.holds = ""; }
      // Whoever hangs on a rope or swims stays up there, also while they speak.
      if (m.design.poses.every((v) => v.up > 0)) (s.cast || []).forEach((a, i) => { if (a.action !== m.id) return; for (const b of a.beats || []) if (b.action) b.action = m.id; a.then = ""; for (const l of s.talk || []) if (l.by === i + 1 && l.action) l.action = m.id; }); }); }
    if (m.kind === "prop") { const signs = emojiIn(m.wish.usedInstead), swap = (o, k) => { if (o?.[k] && o[k] === m.replaces) { o[k] = m.id; hits++; } }; if (m.replaces) out.shots.forEach((s, n) => { if (!here(n)) return; for (const p of s.props || []) swap(p, "what"); for (const q of s.pairs || []) swap(q, "what"); for (const a of s.cast || []) for (const o of [a, ...(a.beats || [])]) { swap(o, "holds"); swap(o, "wears"); } });
      for (const q of m.put || []) { const s = out.shots[q.shot - 1]; if (!s) continue; if (q.who) { const a = (s.cast || []).find((c) => c.who === q.who); if (!a) continue; a.holds = m.id; for (const b of a.beats || []) if (b.holds) b.holds = m.id; } else { if ((s.props ||= []).length >= 8 || s.props.some((p) => p.what === m.id)) continue; s.props.push({ what: m.id, x: q.x, place: q.place, size: q.size, level: 80 }); } hits++; if (s.elements) s.elements = s.elements.filter((v) => v.kind !== "icon" || !signs.some((q) => emojiIn(v.text).includes(q))); } }
    if (!hits) { left.push(m.wish); continue; } if (m.kind === "world") (out.places ||= {})[m.id] = m.design; if (m.kind === "prop" || m.kind === "thing") (out.things ||= {})[m.id] = m.design; if (m.kind === "action") (out.actions ||= {})[m.id] = m.design; }
  // A new place or action can have a new thing in it that nobody holds.
  for (const m of made) if (m.kind === "prop" && !out.things?.[m.id] && (Object.values(out.places || {}).some((p) => p.layers.some((l) => l.thing === m.id)) || Object.values(out.actions || {}).some((v) => v.holds === m.id || (v.beside || []).some((q) => q.what === m.id)))) { (out.things ||= {})[m.id] = m.design; const i = left.indexOf(m.wish); if (i >= 0) left.splice(i, 1); }
  for (const s of out.shots) clearFaces(s, out.things);
  if (!Object.keys(out.characters).length) delete out.characters; return { film: out, left };
};
const usedIn = (film) => { const cast = film.shots.flatMap((s) => s.cast || []); return { character: [...new Set(cast.map((a) => a.who))], world: [...new Set(film.shots.map((s) => s.world))], prop: [...new Set(film.shots.flatMap((s) => [...(s.props || []).map((p) => p.what), ...(s.pairs || []).map((q) => q.what)]).concat(cast.flatMap((a) => [a, ...(a.beats || [])].flatMap((o) => [o.holds, o.wears]))))].filter((v) => v && v !== "none"), action: [...new Set([...cast.flatMap((a) => [a.action, a.then, ...(a.beats || []).map((b) => b.action)]), ...film.shots.flatMap((s) => (s.talk || []).flatMap((l) => [l.action, l.react]))])].filter(Boolean) }; };
/** What a film has that only it has, so that a series can keep it: { characters, places, things, actions }. */
export const ownParts = (film, made) => { const pick = (list, kind) => Object.fromEntries(made.filter((m) => m.kind === kind).map((m) => [kind === "character" && !list?.[m.id] ? m.replaces : m.id, list?.[m.id] || list?.[m.replaces]]).filter(([, v]) => v)); const out = { characters: pick(film.characters, "character"), places: pick(film.places, "world"), things: pick(film.things, "prop"), actions: pick(film.actions, "action") }; return Object.fromEntries(Object.entries(out).filter(([, v]) => Object.keys(v).length)); };
/** Ask for what a film misses, and put it in. Gives { film, wanted, parts }: wanted is what is still missing. When the answer cannot be used, the film comes back as it was. */
export const makeParts = async (film, wanted, { ask, about = "" }) => {
  const list = canMake(wanted), same = { film, wanted, parts: {} }; if (!list.length || !ask) return same; const used = usedIn(film), p = parts(), taken = [...Object.keys(film.characters || {}), ...Object.keys(film.places || {}), ...Object.keys(film.things || {}), ...Object.keys(film.actions || {}), ...p.actions, ...p.characters.map((c) => c.id), ...p.worlds.map((w) => w.id), ...p.props];
  const room = Math.min(90, Math.max(20, Math.round(1700 / film.shots.length) - 75)), scenes = film.shots.map((s, i) => `Shot ${i + 1}: ${s.world}; ${(s.cast || []).map((a) => `${a.who} at ${a.to ?? a.x}`).join(", ")}; ${list.some((w) => w.kind === "prop") ? `${[...(s.props || []).map((q) => `${q.what} at ${q.x}`), ...(s.elements || []).filter((v) => v.kind === "icon").map((v) => v.text)].join(", ")}; ` : ""}${short([s.caption, ...(s.talk || []).map((l) => l.say)].filter(Boolean).join(" "), room)}`).join("\n").slice(0, 1700);
  // What the series has a drawing for goes straight to where its stand-in is. The model is only asked for the rest.
  const again = list.filter((w) => drawnBefore(film, w) && (used[w.kind] || []).includes(w.usedInstead)).map((wish) => ({ wish, kind: wish.kind, ...drawnBefore(film, wish), replaces: wish.usedInstead, shots: wish.kind === "action" && wish.shot ? [wish.shot] : [], put: [] })), open = list.filter((w) => !again.some((m) => m.wish === w));
  let made = [], failed; if (open.length) try { made = partsFrom(read(await ask(partsQuestion(open, { used, have: film, about: `${short(about, 500)}\n${scenes}` }))), open, { used, taken, have: film }); } catch (e) { if (e?.status) failed = { failed: String(e.message || e).slice(0, 200) }; } made = [...again, ...made]; if (!made.length) return { ...same, ...failed };
  const placed = placeParts(film, made), got = new Set(made.map((m) => m.wish).filter((w) => !placed.left.includes(w))); return { film: placed.film, wanted: wanted.filter((w) => !got.has(w)), parts: ownParts(placed.film, made.filter((m) => got.has(m.wish))), ...failed };
};
/** The same for a series: its people and its home places. Gives { series, wanted }. */
export const makeSeriesParts = async (series, wanted, { ask, about = "" }) => {
  const list = canMake(wanted), same = { series, wanted }; if (!list.length || !ask) return same; const used = { character: Object.keys(series.characters || {}), world: series.homes || [], prop: [], action: [] }, p = parts(), taken = [...used.character, ...p.characters.map((c) => c.id), ...p.worlds.map((w) => w.id), ...p.props];
  let made; try { made = partsFrom(read(await ask(partsQuestion(list, { used, about }))), list, { used, taken }); } catch { return same; } const out = structuredClone(series), got = new Set();
  for (const m of made) { if (m.kind === "character") { if (!out.characters?.[m.replaces]) continue; out.characters[m.replaces] = swapIn(m.design, out.characters[m.replaces]); } else if (m.kind === "world") { (out.places ||= {})[m.id] = m.design; out.homes = m.replaces ? out.homes.map((h) => (h === m.replaces ? m.id : h)) : [m.id, ...(out.homes || [])].slice(0, 4); } else (out[m.kind === "action" ? "actions" : "things"] ||= {})[m.id] = m.design; got.add(m.wish); }
  return { series: out, wanted: wanted.filter((w) => !got.has(w)) };
};
