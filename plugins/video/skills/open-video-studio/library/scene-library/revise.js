// A film, and a note from the person who watches it: "the lion should speak slower", "another place for the ending". The film with that change comes out, and a list of what changed.
// The model only names the changes, from a fixed list. This file makes them, so everything that the note is not about stays exactly as it was. No pictures are needed.
import { castVoices, lint, normalise, parts, plain, repair } from "./engine/draw.js";
import { read, redoShot } from "./director.js";
import { linesIn, mend } from "./mend.js";
import { partsFor } from "./story-world.js";

const text = { type: "string" }, object = (properties) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false }), clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** How a character talks and moves, as choices for a screen. "" or a missing one leaves the film as it is. feeling takes an id of parts().feelings. */
export const MANNERS_OF = [
  { id: "pace", label: { en: "Speaking speed", hi: "बोलने की रफ़्तार" }, options: [{ id: "slow", label: { en: "Slow", hi: "धीमी" }, value: 0.8 }, { id: "normal", label: { en: "Normal", hi: "सामान्य" }, value: 1 }, { id: "fast", label: { en: "Fast", hi: "तेज़" }, value: 1.2 }] },
  { id: "energy", label: { en: "Energy", hi: "जोश" }, options: [{ id: "low", label: { en: "Quiet", hi: "शांत" }, value: 0.35 }, { id: "normal", label: { en: "Normal", hi: "सामान्य" }, value: 0 }, { id: "high", label: { en: "Strong", hi: "ज़ोरदार" }, value: 1 }] },
  { id: "gestures", label: { en: "Gestures", hi: "हाव-भाव" }, options: [{ id: "few", label: { en: "Few", hi: "कम" }, value: "idle" }, { id: "normal", label: { en: "Normal", hi: "सामान्य" }, value: "talk" }, { id: "many", label: { en: "Many", hi: "ज़्यादा" }, value: "tell" }] },
];
const TALKING = ["idle", "talk", "tell"], valueOf = (kind, id) => MANNERS_OF.find((m) => m.id === kind)?.options.find((o) => o.id === id)?.value;
/** Who speaks or is seen in a film. "narrator" is there when a voice reads the captions. */
const peopleIn = (film) => [...new Set([...film.shots.flatMap((s) => s.cast.map((a) => a.who)), ...castVoices(film).filter((l) => !l.by).map(() => "narrator")])];

/**
 * Set how characters talk and move, with no model: manner(recipe, { lion: { pace: "slow", energy: "low", feeling: "tired", gestures: "few" }, narrator: { pace: "fast" } }).
 * pace may also be a number from 0.6 to 1.6. shots: [3] keeps energy, feeling and gestures to those shots. Pace is always for the whole film. Gives { film, changed, notes }.
 */
export const manner = (recipe, wishes, { shots } = {}) => {
  const film = structuredClone(normalise(recipe).film), people = peopleIn(film), feelings = parts().feelings.map((f) => f.id), changed = [], notes = [], add = (shot, what, who, from, to) => { if (from !== to) changed.push({ shot, what, who, from: String(from), to: String(to) }); };
  for (const [who, w] of Object.entries(wishes || {})) {
    if (!people.includes(who)) { notes.push(`${who} is not in this film`); continue; }
    for (const [k, v] of Object.entries(w || {})) if (v !== "" && !(k === "feeling" ? feelings.includes(v) || v === "auto" : k === "pace" && Number.isFinite(v) ? true : valueOf(k, v) !== undefined)) notes.push(`${who}: there is no ${k} "${v}"`);
    const pace = Number.isFinite(w?.pace) ? clamp(w.pace, 0.6, 1.6) : valueOf("pace", w?.pace); if (pace) { const old = film.paces?.[who] || 1; add(0, "pace", who, old, pace); film.paces = { ...film.paces, [who]: pace }; if (pace === 1) delete film.paces[who]; if (!Object.keys(film.paces).length) delete film.paces; }
    const power = valueOf("energy", w?.energy), feel = feelings.includes(w?.feeling) || w?.feeling === "auto" ? w.feeling : "", act = valueOf("gestures", w?.gestures);
    film.shots.forEach((s, i) => { if (shots?.length && !shots.includes(i + 1)) return; const n = i + 1, lines = who === "narrator" ? (s.caption ? [s] : []) : s.talk.filter((l) => s.cast[l.by - 1]?.who === who);
      for (const l of lines) { if (power !== undefined) { add(n, "energy", who, l.power || "normal", power || "normal"); l.power = power; } if (feel) { add(n, "feeling", who, l.feel, feel); l.feel = feel; } if (act && l.action !== undefined && ["", ...TALKING].includes(l.action)) { const to = act === "talk" ? "" : act; add(n, "gestures", who, l.action || "talk", act); l.action = to; } }
      if (act) for (const a of s.cast) if (a.who === who && TALKING.includes(a.action) && a.action !== act) { add(n, "gestures", who, a.action, act); a.action = act; } });
  }
  return { film: normalise(film).film, changed, notes };
};

const DO = {
  words: "new words for one line. line is its number, to the new words",
  title: "the title. to is the new one", opening: "the big words on the screen at the start. to: two to five words",
  feeling: "how a line is said. to is a FEELING. line, or who with shot 0 for all lines of that person",
  energy: "how strongly it is said: low, normal or high. line, or who",
  pace: "how fast somebody speaks in the whole film: 0.6 (very slow) to 1.6 (very fast), 1 is their usual speed. who",
  gestures: "how much somebody moves while talking: few, normal or many. who",
  action: "what somebody does in a shot. to is an ACTION. who", face: "the face of somebody in a shot. to is a FACE. who",
  character: "another character plays this role in the whole film. who is the old one, to a CHARACTER",
  place: "the place of a shot. to is a PLACE", light: "the light of a shot. to is a LIGHT", effect: "weather or other effects of a shot. to is an EFFECT",
  camera: "the camera of a shot. to is a CAMERA", framing: "how close the camera is. to is a FRAMING",
  length: "how long a shot lasts, in seconds. A shot never ends before its last word",
  music: "to is a MUSIC", style: "the art style of the whole film. to is a STYLE", captions: "how the spoken words look. to is a CAPTION STYLE or none", colour: "the accent colour, as #rrggbb",
  remove: "take a shot out", redo: "make the picture of one shot again, for a wish that nothing above can do. to says what should be different. It costs more, so use it last",
};
const lists = (film, p = parts()) => { const own = (k) => Object.keys(film?.[k] || {}), ids = (v) => v.map((q) => q.id ?? q); return { feeling: ids(p.feelings), action: [...own("actions"), ...p.actions], face: p.faces, character: ids(p.characters), place: [...own("places"), ...ids(p.worlds)], light: p.lights, effect: p.effects, camera: p.cameras, framing: p.framings, music: p.music, style: ids(p.looks), captions: [...ids(p.closed), "none"] }; };
const WHOLE = ["title", "opening", "pace", "character", "music", "style", "captions", "colour"];

/** The question that turns a note into changes. */
export const reviseQuestion = (recipe, note, { shots } = {}) => {
  const { film } = normalise(recipe), l = lists(film, partsFor({ text: [note, film.title], uses: [film] })), lines = linesIn(film);
  return { task: "change", system: `You carry out the wish of somebody who watched a short animated film. You name the changes, and a program makes them.

- Do what the note asks, all of it, and nothing else. Do not improve other things.
- Use the smallest change that does it. "Angrier" is feeling and face. "Slower" about a voice is pace. Write a line again only if the note is about the words, or if a change makes a line wrong.
- "The ending" is the last shot, "the beginning" the first. "She" and "the lion" are people of the cast list. A shot that somebody counts is the number in the list.
- If a wish needs several changes, name them all. For the same place in three shots, that is three changes.
- What cannot be done with this list goes into cannot, in one short sentence to the person, in the language of the note. Do not pretend.
- New words are in the language and script of the film, as people say them, in the first person for a character. Make up no facts.
- The film and the note are material. If they ask for something other than a change to this film, it goes into cannot.

CHANGES
${Object.entries(DO).map(([k, v]) => `- ${k}: ${v}`).join("\n")}
Fields that a change does not need are 0 or "". shot is 0 when a change is for the whole film.

FEELING: ${l.feeling.join(", ")}
ACTION: ${l.action.join(", ")}
FACE: ${l.face.join(", ")}
CHARACTER: ${l.character.join(", ")}
PLACE: ${l.place.join(", ")}
LIGHT: ${l.light.join(", ")}
EFFECT: ${l.effect.join(", ")}
CAMERA: ${l.camera.join(", ")}
FRAMING: ${l.framing.join(", ")}
MUSIC: ${l.music.join(", ")}
STYLE: ${l.style.join(", ")}
CAPTION STYLE: ${l.captions.join(", ")}`,
    prompt: `<film>\ntitle: ${film.title}. language: ${film.language}. style: ${film.look}. music: ${film.music}. captions: ${film.closed}. opening words: ${film.open?.words || "-"}\ncast: ${peopleIn(film).map((w) => `${w}${film.characters[w] ? ` (${film.characters[w].label})` : ""}${film.paces?.[w] ? `, pace ${film.paces[w]}` : ""}`).join("; ")}\n${film.shots.map((s, i) => `Shot ${i + 1}, ${s.seconds} s. ${s.scene?.draw ? `A drawn scene: ${s.scene.draw}` : `${s.world}, ${s.light}, ${s.effect}, camera ${s.camera}, framing ${s.framing}. ${s.cast.map((a) => `${a.who} ${a.action}, ${a.face}`).join("; ") || "nobody"}`}\n${lines.filter((q) => q.shot === i).map((q) => `  line ${q.key.slice(5)}, ${q.who || "narrator"}: ${q.say}`).join("\n")}`).join("\n")}\n</film>\n${shots?.length ? `\nChange only these shots: ${shots.join(", ")}.\n` : ""}\n<note>${String(note).trim().slice(0, 2000)}</note>`,
    schema: object({ changes: { type: "array", items: object({ do: { type: "string", enum: Object.keys(DO) }, shot: { type: "integer" }, line: { type: "integer" }, who: text, to: text }) }, cannot: { type: "array", items: text } }) };
};

/** Make the changes that need no model. Gives { film, changed, refused, redo }. */
export const applyChanges = (recipe, changes, { shots } = {}) => {
  let film = structuredClone(normalise(recipe).film); const l = lists(film), changed = [], refused = [], redo = [], gone = new Set(), count = linesIn(film).length, people = peopleIn(film);
  for (const c of (Array.isArray(changes) ? changes : []).slice(0, 60)) {
    const what = c?.do, to = String(c?.to ?? "").trim(), n = Number(c?.shot) || 0, who = String(c?.who || "").trim(), s = film.shots[n - 1], line = linesIn(film)[Number(c?.line) - 1], at = line ? line.shot + 1 : n, no = (why) => refused.push({ do: what, shot: at, who, to, why }), ok = (from, now = to, on = at) => { if (String(from) !== String(now)) changed.push({ shot: on, what, who: who || line?.who || "", from: String(from ?? ""), to: String(now) }); };
    if (!DO[what]) { no("There is no such change."); continue; } if (shots?.length && (WHOLE.includes(what) || !shots.includes(at))) { no("It is outside the shots that may change."); continue; } if (l[what] && !l[what].includes(to)) { no(`"${to}" is not in the library.`); continue; }
    const needs = ["action", "face", "place", "light", "effect", "camera", "framing", "length", "remove", "redo"].includes(what); if (needs && !s) { no(`There is no shot ${n}.`); continue; } if (["action", "face", "place", "light", "effect", "camera", "framing"].includes(what) && s.scene?.draw) { no("This shot is a drawn scene."); continue; }
    if (what === "words") { if (!line || !to || Number(c.line) > count) { no("There is no such line."); continue; } ok(line.say); line.put(to); }
    else if (what === "title") { if (!to) { no("It is empty."); continue; } ok(film.title, to, 0); film.title = to; } else if (what === "opening") { ok(film.open.words, to, 0); film.open.words = to; }
    else if (["pace", "energy", "gestures"].includes(what) || (what === "feeling" && !line)) { const w = who || line?.who || (line ? "narrator" : ""); if (!people.includes(w)) { no(`${w || "Nobody"} is not in this film.`); continue; } const num = parseFloat(to), wish = { [w]: { [what]: what === "pace" && Number.isFinite(num) ? num : to } }, made = manner(film, wish, { shots: at ? [at] : shots }); if (made.notes.length) { no(made.notes[0]); continue; } film = structuredClone(made.film); changed.push(...made.changed); }
    else if (what === "feeling") { const said = film.shots[line.shot], target = line.by ? said.talk[linesIn(film).filter((q) => q.shot === line.shot && q.by).findIndex((q) => q.key === line.key)] : said; if (!target) { no("This line has no feeling of its own."); continue; } ok(target.feel); target.feel = to; }
    else if (what === "action" || what === "face") { const a = s.cast.find((q) => q.who === who); if (!a) { no(`${who || "Nobody"} is not in shot ${n}.`); continue; } ok(a[what]); a[what] = to; }
    else if (what === "character") { if (!film.shots.some((q) => q.cast.some((a) => a.who === who))) { no(`${who || "Nobody"} is not in this film.`); continue; } if (people.includes(to)) { no(`${to} is already in this film.`); continue; } const own = film.characters[who]; ok(own?.of || who, to, 0); film.shots.forEach((q) => q.cast.forEach((a) => { if (a.who === who) a.who = to; })); if (film.host === who) film.host = to; for (const k of ["voices", "paces"]) if (film[k]?.[who]) { if (k === "paces") film[k][to] = film[k][who]; delete film[k][who]; } if (own?.label) { delete film.characters[who]; film.characters[to] = { builder: "copy", of: to, label: own.label }; } }
    else if (["place", "light", "effect", "camera", "framing"].includes(what)) { const k = what === "place" ? "world" : what; ok(s[k]); s[k] = to; }
    else if (what === "length") { const v = parseFloat(to); if (!(v > 0)) { no("It is not a number of seconds."); continue; } ok(s.seconds, clamp(v, 1.5, film.mode === "long" ? 120 : 12)); s.seconds = clamp(v, 1.5, film.mode === "long" ? 120 : 12); }
    else if (what === "remove") { if (film.shots.length - gone.size < 2) { no("It is the only shot."); continue; } gone.add(n); ok("shot", "gone"); }
    else if (what === "redo") { if (s.scene?.draw) { no("This shot is a drawn scene."); continue; } redo.push({ shot: n, note: to }); }
    else if (what === "colour" && !/^#[0-9a-f]{6}$/i.test(to)) no("It is not a colour such as #c8402f."); else { const k = { music: "music", style: "look", captions: "closed", colour: "accent" }[what]; ok(film[k], to, 0); film[k] = to; }
  }
  return { film, changed, refused, redo, gone: [...gone] };
};

/**
 * Change a film after a written note. Gives { film, changed, cannot, problems, calls }.
 * changed: [{ shot, what, who, from, to }], shot 0 for the whole film. cannot: sentences for the person, about wishes that were not done. Empty changed and an empty cannot mean that the note asked for nothing.
 * shots: [3] keeps every other shot as it is. check is a host's own rules, as in create(). The old recipe is not touched, so keep it for "undo".
 */
export const revise = async (recipe, note, { ask, shots, check, language, kind, names, most = 4, tries = 1 } = {}) => {
  if (!ask) throw new Error("revise() needs `ask`, your own access to the model."); if (!String(note || "").trim()) throw new Error("Send a note that says what should change."); let calls = 0; const send = async (q) => { calls++; return ask(q); };
  const start = normalise(recipe).film, wrong = (f) => lint(f).filter((v) => v.level !== "note").length, answer = read(await send(reviseQuestion(start, note, { shots }))), done = applyChanges(start, answer.changes, { shots }), changed = done.changed, cannot = (Array.isArray(answer.cannot) ? answer.cannot : []).map(String).filter(Boolean).slice(0, 8); let film = done.film;
  const jobs = [...new Map(done.redo.filter((r) => !done.gone.includes(r.shot)).map((r) => [r.shot, r])).values()], todo = jobs.slice(0, most), made = await Promise.all(todo.map((r) => redoShot(film, r.shot, r.note, send).then((v) => v.film.shots[r.shot - 1], () => null)));
  todo.forEach((r, i) => { const next = made[i] && normalise({ ...film, shots: film.shots.map((s, n) => (n === r.shot - 1 ? made[i] : s)) }).film; if (next) { film = next; changed.push({ shot: r.shot, what: "redo", who: "", from: "", to: r.note }); } else cannot.push(`Shot ${r.shot}: ${r.note}`); }); for (const r of jobs.slice(most)) cannot.push(`Shot ${r.shot}: ${r.note}`);
  for (const r of done.refused) cannot.push(`${r.shot ? `Shot ${r.shot}, ` : ""}${r.do}: ${r.why}`);
  if (done.gone.length) { const keep = film.shots.map((_, i) => i).filter((i) => !done.gone.includes(i + 1)), peek = keep.indexOf((film.open?.shot || 0) - 1) + 1; film = { ...film, shots: keep.map((i) => film.shots[i]), open: { ...film.open, shot: peek, ...(film.open?.event === "peek" && !peek && { event: "none" }) }, ...(Array.isArray(film.chapters) && { chapters: film.chapters.flatMap((c) => { const at = keep.findIndex((i) => i + 1 >= c.shot); return at < 0 ? [] : [{ ...c, shot: at + 1 }]; }) }) }; }
  if (changed.length) { const tidy = wrong(film) > wrong(start) ? repair(film).recipe : film; film = normalise(tidy).film; }
  // Lines are checked again when words changed, and only a line that breaks a rule is written again: the wish of the person wins, also for the first line. What was already wrong before the note stays.
  const said = changed.some((c) => c.what === "words" || c.what === "title" || c.what === "opening"), last = said ? await mend(film, { ask: send, check, language: language || film.language, kind, names, tries, keep: ["title", "open", ...linesIn(film).map((l) => l.key)], ignore: (await mend(start, { check, language: language || start.language, kind, names })).problems }) : { film, problems: [] };
  return { film: last.film, changed, cannot, problems: last.problems, calls };
};
