// The choices of a person, in one order, with one name for each thing. The names and the order are in names.json, and a release has them in catalogue.json as `names` and `ways`.
// steps() says what to show, and requestFrom() turns what was picked into a film. A screen that uses both has no list, order or rule of its own.
import { EXPLAINERS } from "./explain.js"; import { WORDS } from "./layouts.js"; import { LAUNCH } from "./launch.js"; import { SRC, picturesIn, presents } from "./own.js"; import { FORMATS, normalise } from "./film.js"; import { castById } from "./people.js"; import { CHILD, OLD, personOf, shareVoices, speaking, suiting, voiceRows } from "./own-voices.js"; import { castVoices, hostOf, voiceInfo } from "./voices.js";
const uniq = (list) => [...new Set(list)], NARRATOR = { en: "Narrator", hi: "कथावाचक" }, HEX = /^#[0-9a-f]{6}$/i;
/** The one that is there most. The first one wins when two are equal. */
export const most = (list) => { const n = new Map(); for (const v of list) if (v) n.set(v, (n.get(v) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1])[0]?.[0]; };
/** The main character of a film: its host, or who is in most of the shots. */
export const leadOf = (film) => (film.host && film.host !== "auto" ? film.host : most(film.shots.flatMap((s) => (s.cast || []).map((a) => a.who))));
/** The main place of a film. A shot that draws a scene of its own shows no place. */
export const homeOf = (film) => most(film.shots.filter((s) => !s.scene?.draw).map((s) => s.world));
/** Who plays each role: { role: character }. When a character who is already in the film takes a role, the two change places, so nobody is there twice. */
const partsFor = (roles, wanted) => { const out = Object.fromEntries(roles.map((r) => [r, r])), asked = roles.filter((r) => wanted[r]), given = new Set(); for (const r of asked) { const to = wanted[r]; if (given.has(to)) continue; given.add(to); const other = roles.find((q) => q !== r && out[q] === to); if (other) out[other] = out[r]; out[r] = to; } return out; };
/** Give roles of a film to other characters: { owl: "panda", girl: "cast-0042" }. It changes the film that it gets, and says which roles are not there. */
export const recast = (film, wanted = {}) => {
  const roles = uniq([...(film.host && film.host !== "auto" ? [film.host] : []), ...film.shots.flatMap((s) => (s.cast || []).map((a) => a.who))]), map = partsFor(roles, wanted), swap = (v) => map[v] || v;
  if (film.host) film.host = swap(film.host); for (const s of film.shots) { for (const a of s.cast || []) a.who = swap(a.who); for (const card of s.scene?.options?.cards || []) for (const a of card?.photo?.cast || []) a.who = swap(a.who); } return Object.keys(wanted).filter((r) => wanted[r] && !roles.includes(r));
};
/** Who speaks in a film, in the order they start, with the voice, height and pace that fit each one. name(id, english) gives the label. */
const speakersOf = (film, name) => { const out = new Map(); for (const l of castVoices(film)) { const id = l.by || "narrator", own = film.characters?.[id]; if (out.has(id)) { out.get(id).lines += 1; continue; } out.set(id, { id, label: id === "narrator" ? NARRATOR : own ? { en: l.name } : name(id, l.name), voice: l.voice, sex: voiceInfo(l.voice).sex === "m" ? "man" : "woman", ...(id !== "narrator" && !own && { age: CHILD.includes(id) ? "child" : OLD.includes(id) ? "old" : "adult" }), pitch: Math.round(l.pitch * 100) / 100, pace: l.pace, ...(l.effect && { effect: l.effect }), lines: 1 }); } return [...out.values()]; };
/** What a clean film was made with: the defaults of a template in catalogue.json. The build and the browser both use this. */
export const defaultsOf = (film, { designs = false, name = (id, en) => ({ en: en || id }) } = {}) => {
  const drawn = film.shots.every((s) => s.scene?.draw), speakers = speakersOf(film, name), lead = leadOf({ ...film, host: film.shots.some((s) => s.cast.some((a) => a.who === film.host)) ? film.host : "auto" }), who = uniq(film.shots.flatMap((s) => s.cast.map((a) => a.who)));
  return { style: designs ? film.shots.map((s) => s.scene?.options?.design).find(Boolean) || "" : film.look, characters: who, roles: who.map((id) => ({ id, label: film.characters?.[id] ? { en: film.characters[id].label || id } : name(id), main: id === lead, speaks: speakers.some((s) => s.id === id) })), ...(homeOf(film) && { place: homeOf(film) }), ...(presents(film) && { host: hostOf(film) }), pictures: picturesIn(film, { ...EXPLAINERS, ...WORDS, ...LAUNCH }), places: drawn ? [] : uniq(film.shots.filter((s) => !s.scene?.draw).map((s) => s.world)), scenes: uniq(film.shots.map((s) => s.scene?.draw).filter(Boolean)), music: film.music, voice: film.narrator, speakers, captions: film.closed, captionBox: film.captions, format: film.format, accent: film.accent };
};
/** Which choices a film has: the keys of `change` in fill(). */
export const changesOf = (defaults, styles, lines) => ["hero", "place", "style", "format", "accent", "music", "voice", "language", "characters", "voices", "closed", "host", "pictures", "logo"].filter((k) => (["hero", "characters"].includes(k) ? defaults.roles.length : k === "place" ? defaults.place : k === "style" ? styles.length > 1 : ["voice", "voices", "closed", "language"].includes(k) ? lines : k === "host" || k === "pictures" ? defaults[k] : true));

/** A film that has no template, such as one that create() wrote, as a row like those of catalogue.json#templates. */
export const rowOf = (recipe, catalogue) => {
  const { film } = normalise(recipe), draws = film.shots.map((s) => s.scene?.draw || ""), designs = draws.every((d) => d === "layout" || EXPLAINERS[d] || LAUNCH[d]), engine = designs ? (draws.every((d) => d === "layout") ? "words" : "explainer") : draws.some(Boolean) ? "board" : "cartoon", list = catalogue.characters, name = (id, en) => list.find((v) => v.id === id)?.label || { en: castById(id)?.name || en || id };
  const styles = catalogue.engines.find((e) => e.id === engine).styles, defaults = defaultsOf(film, { designs, name }), lines = castVoices(film).length; return { id: "", title: { en: film.title }, engine, language: "", formats: Object.keys(FORMATS), styles, best: [], speaks: lines > 0, lines, inputs: [], defaults, changes: changesOf(defaults, styles, lines) };
};

/** The address of a picture that a person gave, or "". */
const address = (v) => { const s = typeof v === "string" ? v : v?.src; return typeof s === "string" && SRC.test(s) ? s : ""; };
/** The film that the choices are about: the picked template, in the picked language, or the film that create() made. */
const subject = (catalogue, picked) => {
  if (picked.made) { const { made } = picked, row = rowOf(made.film, catalogue), source = made.source; return { row: { ...row, inputs: (source?.inputs || []).map((i) => ({ key: i.key, type: i.type || "text", label: { en: i.label }, value: made.words?.[i.key] ?? i.value, ...(i.optional && { optional: true }) })) }, template: source || { id: "my-film", title: made.film.title, inputs: [], film: made.film } }; }
  const all = catalogue.templates, first = all.find((t) => t.id === picked.template && t.plays === "browser"), id = first && picked.language && first.language !== picked.language ? first.versions?.[picked.language] : "", row = all.find((t) => t.id === id) || first; return row ? { row, template: row.template || row.id } : null;
};
/**
 * What to show, in order. picked holds what the person has chosen until now, and may be empty:
 *   { way: "template" | "story", kind, language, template, story, words: { key: text }, characters: { role: id }, place, style, voices: { speaker: id }, music, captions, colour, shape, made }
 * A person's own things: own { id: design }, whose ids then fit in characters and presenter; presenter, pictures [address] and logo.
 * made is the answer of create(). It gives { way, steps, next, problems }:
 *   steps     [{ id, label, about, list, key, control, options, best, value, from, needed, none, roles, fields }]. A step that has nothing to choose is left out.
 *             key is the field of picked that holds the answer. control is how to show it: "one", "roles", "fields", "text" or "colour". With these two, a screen can show a step that it has never seen.
 *             list is the list of catalogue.json that the ids in options belong to. from is "you", "template" or "" when it is still open.
 *             pictures has its addresses in values, and most says how many fit.
 *             A step with roles (character, voice) or fields (words) has a value in each of them.
 * use is what the application brings itself. voices is its own list, for one that speaks with voices of its own: [{ id, label, sex, age, languages }].
 *   The voice step then has these and not the voices of the library: rows is the list itself, and list is empty. Each role has best, sex and age, and its value is the best voice until somebody picks one.
 *   next      the id of the first step that is needed and empty, or ""
 *   problems  [{ step, value, text }]: picks that do not fit, for example a style that this template cannot have. They are not used.
 */
export const steps = (catalogue, picked = {}, use = {}) => {
  const way = catalogue.ways.find((w) => w.id === (picked.way || (picked.story || picked.made ? "story" : "template"))) || catalogue.ways[0], problems = [], wrong = (step, value, text) => problems.push({ step, value, text }), now = subject(catalogue, picked), row = now?.row, d = row?.defaults, story = way.id === "story", waiting = story && !picked.made, open = !row || (waiting && row.writes !== "words"), playable = catalogue.templates.filter((t) => t.plays === "browser"), ids = (list) => catalogue[list].map((v) => v.id), can = (key) => open || row.changes.includes(key);
  const known = (step, value, options) => { if (value === undefined || value === null || value === "") return ""; if (options.includes(value)) return value; wrong(step, value, `"${value}" cannot be used here.`); return ""; }, one = (step, value, options, usual, more = {}) => { const mine = known(step, value, options); return { options, value: mine || usual || "", from: mine ? "you" : usual ? "template" : "", ...more }; }, own = picked.own || {}, person = (v) => ids("characters").includes(v) || !!castById(v) || !!own[v], everyone = () => [...Object.keys(own), ...ids("characters")];
  if (!open && person(picked.presenter) && d.roles.some((r) => r.id === d.host) && !picked.characters?.[d.host]) picked = { ...picked, characters: { ...picked.characters, [d.host]: picked.presenter } }; // the presenter is one of the roles
  const roles = (step, list, picks, good, make) => { for (const k of Object.keys(picks || {})) if (!list.some((r) => r.id === k)) wrong(step, k, `Nobody called "${k}" is in this film.`); return list.map((r) => { const v = picks?.[r.id]; if (v && !good(v)) wrong(step, v, `"${v}" cannot be used here.`); return make(r, v && good(v) ? v : ""); }); }, kindOf = (t) => !picked.kind || t.kind === picked.kind || t.also.includes(picked.kind);
  const cast = open ? {} : partsFor(d.roles.map((r) => r.id), Object.fromEntries(Object.entries(picked.characters || {}).filter(([, v]) => person(v)))), usual = open ? {} : d;
  const make = {
    kind: () => (picked.made ? null : one("kind", picked.kind, ids("kinds"), row?.kind)),
    language: () => (picked.made ? null : one("language", picked.language, story && /^[a-z]{2,3}(-[a-z0-9]+)*$/.test(picked.language || "") ? uniq([...ids("spoken"), picked.language]) : ids("spoken"), row?.language)),
    story: () => (picked.made ? null : { options: [], value: String(picked.story || "").trim(), from: picked.story ? "you" : "" }),
    template: () => { if (picked.made) return null; const list = playable.filter((t) => kindOf(t) && (!picked.language || t.language === picked.language || !playable.some((q) => q.language === picked.language))).sort((a, b) => (b.kind === picked.kind) - (a.kind === picked.kind)).map((t) => t.id), id = row?.id || ""; if (picked.template && !id) wrong("template", picked.template, `There is no template "${picked.template}" to play.`); else if (id && picked.language && row.language !== picked.language) !story && wrong("language", picked.language, "This template is not there in this language."); return { options: list, value: id, from: id ? "you" : "" }; },
    words: () => (open || !row.inputs.length ? null : { fields: row.inputs.map((i) => { const v = String(picked.words?.[i.key] ?? "").trim(); if (v && i.max && [...v].length > i.max) wrong("words", i.key, `${[...v].length} letters, and ${i.max} fit.`); return { ...i, value: v || i.value, from: v ? "you" : "template" }; }) }),
    character: () => (open ? { options: everyone(), roles: roles("character", [{ id: "main", label: { en: "Main character", hi: "मुख्य किरदार" }, main: true }], picked.characters, person, (r, v) => ({ ...r, value: v, from: v ? "you" : "" })) } : d.roles.length ? { options: everyone(), roles: roles("character", d.roles, picked.characters, person, (r, v) => { if (v && cast[r.id] !== v) wrong("character", v, `"${v}" already has another role.`); return { ...r, value: cast[r.id], from: cast[r.id] !== r.id ? "you" : "template" }; }) } : null),
    presenter: () => { if (open || !d.host) return null; const role = cast[d.host], mine = role ? (role !== d.host ? role : "") : known("presenter", picked.presenter, person(picked.presenter) ? [picked.presenter] : []); return { options: everyone(), value: mine || d.host, from: mine ? "you" : "template" }; },
    place: () => (can("place") ? one("place", picked.place, ids("places"), usual.place) : null),
    style: () => (can("style") ? one("style", picked.style, open ? ids("styles").filter((v) => catalogue.engines[0].styles.includes(v)) : row.styles, usual.style, { best: row?.best || [] }) : null),
    voice: () => {
      if (open || !d.speakers.length) return null; const code = picked.made?.language || row.language || "", whose = (r) => { const now = cast[r.id] || (r.id === d.host && person(picked.presenter) ? picked.presenter : ""), other = !!now && now !== r.id; return { who: other ? now : r.id, other, label: other ? catalogue.characters.find((c) => c.id === now)?.label || { en: own[now]?.label || castById(now)?.name || now } : r.label }; };
      if (use.voices) {
        const all = voiceRows(use.voices); if (!all.length) return null; const rows = speaking(all, code), list = roles("voice", d.speakers, picked.voices, (v) => all.some((q) => q.id === v), (r, v) => { const { who, other, label } = whose(r), want = personOf(who, own[who] || picked.made?.film.characters?.[who], other ? {} : r); return { id: r.id, label, ...want, suits: suiting(rows, want), picked: v }; }), given = shareVoices(list);
        return { list: "", rows, options: rows.map((v) => v.id), roles: list.map(({ picked: mine, suits, ...r }, i) => ({ ...r, best: suits.ids.slice(0, suits.best), value: given[i], from: mine ? "you" : given[i] ? "template" : "" })) };
      }
      const same = catalogue.voices.filter((v) => v.language.slice(0, 2) === code.slice(0, 2)).map((v) => v.id), options = same.length ? same : ids("voices"); return { options, roles: roles("voice", d.speakers, picked.voices, (v) => ids("voices").includes(v), (r, v) => { const { other, label } = whose(r); return { id: r.id, label, value: v || (other ? "" : r.voice), from: v ? "you" : other ? "" : "template" }; }) };
    },
    pictures: () => { if (!can("pictures")) return null; const list = [].concat(picked.pictures || []), good = list.filter(address), most = open ? 0 : d.pictures; for (const v of list) if (!address(v)) wrong("pictures", String(v?.src || v).slice(0, 80), "This is not the address of a picture."); if (most && good.length > most) wrong("pictures", String(good.length), `This film has room for ${most}.`); return { options: [], values: most ? good.slice(0, most) : good, ...(most && { most }), value: "", from: good.length ? "you" : "" }; },
    logo: () => { const good = address(picked.logo); if (picked.logo && !good) wrong("logo", String(picked.logo?.src || picked.logo).slice(0, 80), "This is not the address of a picture."); return { options: [], value: good || "", from: good ? "you" : "" }; },
    music: () => one("music", picked.music, [...ids("music"), "none"], usual.music),
    captions: () => (can("closed") ? one("captions", picked.captions, [...ids("captions"), "none"], usual.captions) : null),
    colour: () => { const good = HEX.test(picked.colour || ""); if (picked.colour && !good) wrong("colour", picked.colour, "Write a colour as #rrggbb."); return { options: [], value: good ? picked.colour.toLowerCase() : usual.accent || "", from: good ? "you" : usual.accent ? "template" : "" }; },
    shape: () => one("shape", picked.shape, open ? ids("shapes") : row.formats, usual.format),
  };
  const out = way.steps.filter((s) => (story ? !(s.after === "film" && waiting) : row || ["kind", "language", "template"].includes(s.id))).map((s) => { const name = catalogue.names.find((n) => n.id === s.id), step = make[s.id]?.(); return step && { id: s.id, label: step.roles ? name.plural : name.label, about: name.about, list: name.list || "", key: name.key || s.id, control: name.control || "", needed: !!s.needed, ...(name.none && { none: name.none }), ...step }; }).filter(Boolean);
  return { way: way.id, steps: out, next: out.find((s) => s.needed && !s.value)?.id || "", problems };
};
/**
 * What to do with the choices. A pick that does not fit is left out, and is in problems.
 *   { use: "open", template, words, change }   give it to open(template, { words, change, assets }), or to fill(template, words, change)
 *   { use: "create", input }                    give it to create(input, …). Then call steps() and requestFrom() again with made: the answer
 *   { use: "", next }                           something is still needed
 * use is the same as in steps(). With use.voices, the first answer also has hostVoices: { speaker: id of your voice }, with the ids that `by` has in linesOf(), and narrator. change has no voices then.
 */
export const requestFrom = (catalogue, picked = {}, use = {}) => {
  const { steps: list, next, way, problems } = steps(catalogue, picked, use); if (next) return { use: "", next, problems };
  const change = {}, own = {}, mine = (id) => { const s = list.find((v) => v.id === id); return s?.from === "you" ? s.value : ""; }, roles = (id) => list.find((v) => v.id === id)?.roles || [], put = (key, v) => { if (v) change[key] = v; }; for (const [id, key] of [["place", "place"], ["style", "style"], ["music", "music"], ["captions", "closed"], ["colour", "accent"], ["logo", "logo"]]) put(key, mine(id)); const pictures = list.find((v) => v.id === "pictures")?.values; if (pictures?.length) change.pictures = pictures; if (picked.logo?.corner && change.logo) change.logo = { src: change.logo, corner: picked.logo.corner };
  const bring = () => { for (const v of [change.hero, change.host, ...Object.values(change.characters || {})]) if (picked.own?.[v]) own[v] = picked.own[v]; if (Object.keys(own).length) change.own = own; };
  if (way === "story" && !picked.made) { const people = roles("character").filter((r) => r.from === "you"); if (people[0]?.id === "main") change.hero = people[0].value; else if (people.length) change.characters = Object.fromEntries(people.map((r) => [r.id, r.value])); bring(); const input = { prompt: String(picked.story).trim(), story: true, ...Object.fromEntries([["kind", mine("kind")], ["template", mine("template")], ["language", mine("language")], ["format", mine("shape")]].filter(([, v]) => v)), ...(Object.keys(change).length && { change }) }; return { use: "create", input, problems }; }
  put("format", mine("shape")); const now = subject(catalogue, picked), who = Object.fromEntries(roles("character").filter((r) => r.value !== r.id).map((r) => [r.id, r.value])); if (Object.keys(who).length) change.characters = { ...who }; const host = now.row.defaults.host, presenter = mine("presenter"); if (presenter && !roles("character").some((r) => r.id === host)) { change.host = presenter; who[host] = presenter; } bring();
  const voices = roles("voice"), spoken = Object.fromEntries(voices.filter((v) => v.value).map((v) => [who[v.id] || v.id, v.value])); if (!use.voices && voices.some((v) => v.from === "you")) change.voices = spoken;
  const words = Object.fromEntries((list.find((v) => v.id === "words")?.fields || []).filter((f) => f.from === "you" || picked.made).map((f) => [f.key, f.value])); return { use: "open", template: now.template, words, change: picked.made?.source ? { ...picked.made.change, ...change } : change, ...(use.voices && { hostVoices: spoken }), problems };
};
