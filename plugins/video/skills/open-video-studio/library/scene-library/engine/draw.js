// The library without its voice engine: drawing, checks, music and sounds. All of it is under the MIT licence. index.js adds the voices.
import { ACTIONS, CAST } from "./cast.js";
import { CAMERAS, ENTERS, FACES, FORMATS, PLACES, SIZES, STYLES, TRANSITIONS, createFilm, normalise } from "./film.js";
import { CLOSED } from "./captions.js";
import { FONTS, fontsFor, loadFonts } from "./fonts.js";
import { FEELINGS } from "./feelings.js";
import { HOOKS, STORIES } from "./hooks.js";
import { OPENERS, keepWhole } from "./openers.js";
import { LANGUAGES, TELLING, VOICES, languageOf } from "./voices.js";
import { EFFECTS, MOODS, PROPS, PROP_INFO, WORLDS } from "./world.js";
import { DESIGN } from "./cast.js";
import { ELEMENTS, CORNERS, SAFE, loadPictures } from "./info.js";
import { LOOKS } from "./look.js";
import { PACKS, SCENES } from "./packs.js";
import { ADS, DELIVERIES, PRESENTERS, REELS, SUITS } from "./formats.js";
import { PLAYBOOKS, STRUCTURE } from "./playbook.js";
import { DESIGNS } from "./designs.js"; import { EXPLAINERS } from "./explain.js"; import { LAYOUTS, WORDS } from "./layouts.js"; import { LAUNCH } from "./launch.js"; import { SUMS, short, spoken } from "./money.js";
import { FRAMINGS, PAIRS } from "./staging.js";
import { RECIPE, RELEASE } from "./version.js"; import { shoot } from "./coverage.js";
import { SONGS, SOUNDS, soundtrack } from "./sound.js";
export { captionFile } from "./captions.js";
export { allFontsFor, everyFont, fontFile, fontsFor, loadFonts } from "./fonts.js";
export { hookCheck, scoreLine } from "./hooks.js";
export { plain } from "./feelings.js";
export { playbookText } from "./playbook.js";
export { CAST_CHOICES, CAST_SIZE, browseCast, castById, castMember } from "./people.js";
export { loudnessOf, openSound, pitchOf, soundtrack, tracks } from "./sound.js";
export { addVoice, castVoices, dropVoice, languageInfo, ownVoices } from "./voices.js";
export { printing } from "./finishes.js";
export { LIMITS, PROFILES } from "./film.js";
export { SAFE, givePicture, loadPictures, lostPictures } from "./info.js";
export { register } from "./packs.js";
export { speechData, speechFrom } from "./speech-data.js";
export { RECIPE, RELEASE, codeOf, migrate } from "./version.js";
export { settle } from "./ready.js";
import { makeLinesOf, makeOpen } from "./open.js"; import { homeOf, leadOf, recast } from "./choose.js"; import { brief, ownOf, placeAccent, placeHost, placeLogo, placePictures } from "./own.js"; import { makeNeedsOf } from "./needs.js"; import { makeCheckTemplate, makeProposal, makeWithTemplates } from "./saved.js";
/** The longest story that create() reads. A longer one is refused, so that no end is lost in silence. A page needs it for its story field. */
export const STORY_LETTERS = 12000;
export { requestFrom, rowOf, steps } from "./choose.js"; export { idOf } from "./design.js"; export { INPUT_TYPES, usable } from "./saved.js"; export { shapeFor, writesOf } from "./lengths.js"; export { MOST_PICTURES } from "./own.js";
export { NEEDS, adopt, offered } from "./adopt.js";
export { drawCast, ignoredIn, lint, repair, scriptCheck, timing } from "./check.js";
export { createFilm, normalise };

/** Every name that a recipe can use. */
export const parts = () => ({ worlds: Object.entries(WORLDS).map(([id, w]) => ({ id, label: w.label, tags: w.tags, ...(w.pack && { pack: w.pack }) })), lights: Object.keys(MOODS), characters: Object.entries(CAST).map(([id, a]) => ({ id, tags: a.tags || [], floats: !!a.floats, ...(a.tags?.includes("epic") && { label: a.label }), ...(a.pack && { pack: a.pack }) })), actions: Object.keys(ACTIONS), faces: FACES, props: [...PROPS], effects: ["none", ...Object.keys(EFFECTS)], cameras: CAMERAS, enters: ENTERS, sizes: SIZES, places: PLACES, transitions: TRANSITIONS, captions: STYLES, shapes: Object.keys(FORMATS), voices: VOICES.map(({ id, name, sex, sound, accent, from, hz }) => ({ id, name, hz, sex: sex === "f" ? "woman" : "man", sound, accent, language: from })), languages: LANGUAGES.map(({ code, label, quality }) => ({ id: code, label, quality })), music: ["none", ...Object.keys(SONGS)], songs: Object.entries(SONGS).map(([id, s]) => ({ id, about: s.about })), sounds: Object.entries(SOUNDS).map(([id, about]) => ({ id, about })), closed: Object.entries(CLOSED).map(([id, s]) => ({ id, label: s.label, about: s.about })), fonts: FONTS, hooks: HOOKS, stories: STORIES, feelings: Object.entries(FEELINGS).map(([id, f]) => ({ id, label: f.label, about: f.about })), openers: Object.entries(OPENERS).map(([id, o]) => ({ id, label: o.label, about: o.about, seconds: o.seconds })), styles: Object.entries(TELLING).map(([id, s]) => ({ id, label: s.label, about: s.about })), looks: Object.entries(LOOKS).map(([id, v]) => ({ id, ...(SUITS[id] && { suits: SUITS[id] }), label: v.label, about: v.about, tags: v.tags })), framings: FRAMINGS, pairs: PAIRS, elements: Object.entries(ELEMENTS).map(([id, v]) => ({ id, label: v.label, about: v.about, fields: v.fields })), corners: CORNERS, design: DESIGN, scenes: Object.entries(SCENES).map(([id, v]) => ({ id, label: v.label || id, about: v.about || "", ...(v.fields && { fields: v.fields }), ...(v.tags && { tags: v.tags }), ...(v.sample && { sample: v.sample }), ...(v.pack && { pack: v.pack }) })), packs: Object.values(PACKS), structure: STRUCTURE, playbooks: PLAYBOOKS, layouts: Object.entries(LAYOUTS).map(([id, l]) => ({ id, label: l.label, about: l.about, tags: l.tags, slots: l.slots })), designs: Object.values(DESIGNS).map(({ id, label, about, tags, font, dark, accent, second, top, low }) => ({ id, label, about, tags, font, dark, colours: [top, low, accent, second] })), formats: REELS, adverts: ADS, deliveries: DELIVERIES, presenters: PRESENTERS, propInfo: PROP_INFO, release: RELEASE, recipe: RECIPE });

/** Scenes that show words on a plain background. A picture can lie under them. */
export const WORDY = { ...EXPLAINERS, ...WORDS, ...LAUNCH };
/** The mark of a part that is left out. */
const GONE = "\u0001";
/** captions takes a style of either list. The styles of spoken words belong in closed, and a name that both lists have means the box. */
export const captionKey = (id) => (!STYLES.includes(id) && CLOSED[id] ? "closed" : "captions");
/**
 * "style" is the word for the art style everywhere outside a recipe. Inside a recipe the field is `look`, because `style` there says how the story is told.
 * This gives a change or a series with `style` as the recipe needs it. `look` is the older name in both, and always works. The name of a way of telling is no art style, so it is left as it is.
 */
export const styled = (v) => { if (!v || typeof v !== "object" || typeof v.style !== "string" || TELLING[v.style]) return v; const { style, ...rest } = v; return style ? { ...rest, look: style } : rest; };
/**
 * Put the user's words into a template: every {{name}} is replaced.
 * {{sip(monthly, rate, years)}} and the other sums of money.js are worked out. The value "-" leaves out every shot, step and row that uses that input.
 * change can also swap parts of any template: { hero, characters, place, style, format, music, voice, voices, language, accent, closed }. hero and place replace the character and the world that are there most. characters gives any role to somebody else: { owl: "panda" }. The words stay the same.
 * coverage films the talks like a crew: "auto", "cinema", "reel" or "action". See shoot() in coverage.js. create() asks for "auto".
 * And it can bring a person's own things: { own: { asha: design }, host, pictures, logo }. Then asha is a name like any other in hero, characters and host. What could not be used is in the notes of the film, which are not part of the recipe.
 */
export const fill = (template, values = {}, change = {}) => {
  change = styled(change);
  const all = Object.fromEntries((template.inputs || []).map((i) => [i.key, i.key === "big" && Object.keys(values).some((k) => k !== "big") && ["", "-"].includes(String(values.big ?? "").trim()) ? "" : String(values[i.key] ?? "").trim() || i.value])), number = (v) => { const text = all[v] ?? v, n = parseFloat(String(text).replace(/,/g, "")); return Number.isFinite(n) ? n : 0; }, sum = (_, name, list) => (SUMS[name] ? (name === "show" ? short : spoken)(SUMS[name](...list.split(",").map((v) => number(v.trim()))), all.unit || "₹", template.language) : ""), put = (v) => v.replace(/\{\{(\w+)\(([^)]*)\)\}\}/g, sum).replace(/\{\{(\w+)\}\}/g, (_, k) => (all[k] === "-" ? GONE : all[k] ?? "")), left = (v) => !(typeof v === "string" ? v.includes(GONE) : v && typeof v === "object" && !Array.isArray(v) && Object.values(v).some((q) => typeof q === "string" && q.includes(GONE))), walk = (v) => (typeof v === "string" ? put(v) : Array.isArray(v) ? v.map(walk).filter(left) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, walk(q)])) : v), film = walk(template.film);
  const notes = []; if (change.own) { change = { ...change, own: ownOf(change.own) }; film.characters = { ...film.characters, ...change.own }; }
  if (change.hero) { const old = leadOf(film); if (film.host === old) film.host = change.hero; for (const s of film.shots) for (const a of s.cast || []) if (a.who === old) a.who = change.hero; else if (a.who === change.hero) a.who = old; } if (change.characters) recast(film, change.characters); if (change.place) { const old = homeOf(film); for (const s of film.shots) if (s.world === old) s.world = change.place; } if (change.host) notes.push(...placeHost(film, change.host));
  const design = DESIGNS[change.design] ? change.design : DESIGNS[change.look] ? change.look : ""; if (design) { change = { ...change, look: "", design: "" }; for (const s of film.shots) if (s.scene && WORDY[s.scene.draw]) s.scene.options = { ...s.scene.options, design }; }
  for (const k of ["look", "format", "music", "accent", "language", "captions", "closed", "font"]) if (change[k]) film[k === "captions" ? captionKey(change[k]) : k] = change[k]; if (change.format) keepWhole(film); if (change.accent) placeAccent(film, change.accent); if (change.pictures) notes.push(...placePictures(film, change.pictures, WORDY)); if (change.logo) notes.push(...placeLogo(film, change.logo)); if (change.voice) film.narrator = change.voice; if (change.voices) { const { narrator, ...own } = change.voices; if (narrator) film.narrator = narrator; film.voices = { ...film.voices, ...own }; } if (change.coverage) Object.assign(film, shoot(film, change.coverage)); const variant = Object.entries({ ...brief(change), ...(design && { design }) }).filter(([, v]) => v).map(([k, v]) => `${k}=${k === "characters" ? Object.entries(v).map((q) => q.join(">")).join("+") : v}`).join(","); film.made = { template: template.id || "", variant, ...film.made }; if (notes.length) Object.defineProperty(film, "notes", { value: notes, enumerable: false }); return film; };
/** A template of a person: see saved.js. */
export const checkTemplate = makeCheckTemplate(fill), withTemplates = makeWithTemplates(fill), proposeTemplate = makeProposal(fill);
export const open = makeOpen(fill), linesOf = makeLinesOf(fill), needsOf = makeNeedsOf(fill);
/**
 * A narrated film made of layouts alone, from a script that says for each scene what is spoken and what is shown:
 *   layoutFilm({ title, design, format, language, music, scenes: [{ say, layout: "points", title: "...", points: ["...", "..."] }] })
 * lint() tells which text is too long for its slot.
 */
export const layoutFilm = ({ title = "", design = "mint-code", format = "vertical", language = "auto", music = "lofi", closed = "pop", font, narrator, scenes = [] }) => ({ title, format, language, music, closed, narrator: narrator || "auto", font: font || DESIGNS[design]?.font || "poppins", style: "narrator", captions: "none", hook: "none", open: { event: "none" }, transition: "cut", accent: DESIGNS[design]?.accent || "#ffb03b", shots: scenes.map(({ say = "", seconds = 4, feel, power, design: own, scene, ...options }) => ({ seconds, caption: say, ...(feel && { feel }), ...(power && { power }), scene: scene || { draw: "layout", options: { design: own || design, ...options } } })) });
/** Turn a finished film back into a template. Names of the inputs are proposed from the words that come back, or given: { inputs: [{ key, label, value }] }. */
export const toTemplate = (recipe, { id = "my-template", title, inputs, kind, language } = {}) => {
  const film = structuredClone(recipe), texts = film.shots.flatMap((s) => [s.caption, ...(s.cast || []).map((a) => a.say), ...(s.talk || []).map((l) => l.say), ...(s.elements || []).flatMap((v) => [v.text, v.note, ...(v.items || [])])]).concat(film.title, film.open?.words).filter(Boolean).map(String), found = inputs || propose(texts), used = [];
  const walk = (v, key) => (typeof v === "string" && ["caption", "say", "text", "note", "title", "words", "items", "right", "sign", "name", "handle", "end"].includes(key) ? found.reduce((t, i) => { const m = new RegExp(`(?<![\\p{L}\\p{N}{])${i.value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}}])`, "gu"); if (m.test(t)) used.push(i.key); return t.replace(m, `{{${i.key}}}`); }, v) : Array.isArray(v) ? v.map((q) => walk(q, key)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, ["meta", "made"].includes(k) ? q : walk(q, k)])) : v), out = walk(film); delete out.meta; delete out.made;
  const kept = found.filter((i) => used.includes(i.key)).map((i) => ({ type: "text", ...i })), who = [...new Set(film.shots.flatMap((s) => (s.cast || []).map((a) => a.who)))], where = [...new Set(film.shots.map((s) => s.world))]; const code = language || (film.language && film.language !== "auto" ? film.language : languageOf(texts.join(" "), "auto")).slice(0, 2); return { id, title: title || film.title || "My template", language: code, ...(kind && { kind }), release: RELEASE, tags: [...new Set([film.style, film.music, ...where].filter(Boolean))].slice(0, 6), idea: `${film.shots.length} shots with ${who.slice(0, 3).join(", ") || "no characters"} in ${where.slice(0, 2).join(" and ")}`, prompt: `Make a film with this structure about a new subject: ${film.shots.length} shots, told in the style "${film.style || "story"}", with the same turn and the same kind of ending.`, inputs: kept, film: out };
};
const propose = (texts) => { const joined = texts.join(" \n "), count = {}; for (const m of joined.matchAll(/(?<=[\p{Ll}\p{M},] )(\p{Lu}[\p{L}\p{M}\p{N}'’-]{2,}(?: \p{Lu}[\p{L}\p{M}\p{N}'’-]+){0,2})|(?<![\p{L}\d])(\d[\d.,]*\d|\d)(?![\p{L}\d])/gu)) { const v = m[0]; count[v] = (count[v] || 0) + 1; } return Object.entries(count).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).slice(0, 6).map(([value], i) => ({ key: /^\d/.test(value) ? `number${i + 1}` : `name${i + 1}`, label: /^\d/.test(value) ? `Number ${i + 1}` : `Name ${i + 1}`, value })); };

/** Play a recipe on a canvas. Returns play, pause, seek, show (one still) and stop. */
export const player = (canvas, recipe, { loop = true, sound = false, quality = 1, speech = null, sounds = null, onTime } = {}) => {
  const film = createFilm(recipe, { quality, speech, sounds }), { width, height, seconds } = film.settings, c = canvas.getContext("2d"); canvas.width = width; canvas.height = height; let at = 0, from = 0, frame = 0, audio, node, dead = false; Promise.all([loadFonts(fontsFor(film.film)), loadPictures(film.film)]).then(() => { if (!dead && !frame) film.draw(c, at); });
  const quiet = () => { try { node?.stop(); } catch { /* already stopped */ } node = null; }, show = (t) => { at = t; film.draw(c, t); onTime?.(t, seconds); };
  const tick = (now) => { const t = (now - from) / 1000; if (t >= seconds) { if (!loop) { frame = 0; quiet(); return show(seconds - 0.4); } from = now; quiet(); start(0); return (frame = requestAnimationFrame(tick)); } show(t); frame = requestAnimationFrame(tick); };
  const start = async (t) => { if (!sound) return; audio ||= new AudioContext(); const buffer = await (film.audio ||= soundtrack(film, audio.sampleRate)); if (dead || !frame) return; quiet(); node = audio.createBufferSource(); node.buffer = buffer; node.connect(audio.destination); node.start(0, (performance.now() - from) / 1000 % seconds); };
  return { ...film, play() { if (frame) return; from = performance.now() - at * 1000; frame = requestAnimationFrame(tick); start(at); }, pause() { cancelAnimationFrame(frame); frame = 0; quiet(); }, seek(t) { from = performance.now() - t * 1000; show(t); if (frame) start(t); }, show, get playing() { return !!frame; }, stop() { dead = true; cancelAnimationFrame(frame); frame = 0; quiet(); audio?.close(); } };
};

/** Record a recipe as a video file in the browser, in real time. Returns { blob, extension }. */
export const record = async (recipe, { onProgress, sound = true, speech = null, sounds = null } = {}) => {
  const film = createFilm(recipe, { speech, sounds }), { width, height, seconds, fps } = film.settings, canvas = Object.assign(document.createElement("canvas"), { width, height }), c = canvas.getContext("2d"), stream = canvas.captureStream(fps); await Promise.all([loadFonts(fontsFor(film.film)), loadPictures(film.film)]); film.draw(c, 0);
  let audio, node; if (sound) { audio = new AudioContext(); node = audio.createBufferSource(); node.buffer = await soundtrack(film, audio.sampleRate); const out = audio.createMediaStreamDestination(); node.connect(out); stream.addTrack(out.stream.getAudioTracks()[0]); }
  const type = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1.640028,opus", "video/webm;codecs=vp9,opus", "video/webm"].find((v) => MediaRecorder.isTypeSupported(v)), recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 9e6 }), bits = []; recorder.ondataavailable = (q) => q.data.size && bits.push(q.data);
  const ended = new Promise((d) => (recorder.onstop = d)); recorder.start(500); node?.start(); const from = performance.now(); await new Promise((d) => { const tick = () => { const t = (performance.now() - from) / 1000; if (t >= seconds) return d(); film.draw(c, t); onProgress?.(t / seconds); requestAnimationFrame(tick); }; tick(); }); recorder.stop(); await ended; audio?.close(); stream.getTracks().forEach((q) => q.stop()); return { blob: new Blob(bits, { type }), extension: type.startsWith("video/mp4") ? "mp4" : "webm" };
};
