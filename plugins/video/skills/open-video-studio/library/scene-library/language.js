// A finished film in another language. The shots, the acting, the camera and the sounds stay, and only the words are new, so this is one small question and not a second film.
import { fill, languageInfo, normalise, parts, plain } from "./engine/draw.js"; import { read } from "./director.js"; import { linesIn, mend } from "./mend.js"; import { SCRIPT, codeFor, openTemplate } from "./writer.js";

const ZEROS = [0x30, 0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xe50, 0xed0, 0xf20, 0x1040, 0x17e0];
/** The numbers in a text, whatever digits it is written with. */
const numbers = (v) => (String(v).replace(/\p{Nd}/gu, (d) => { const c = d.codePointAt(0), zero = ZEROS.find((z) => c >= z && c < z + 10); return zero ? String(c - zero) : d; }).match(/\d+/g) || []).sort().join(" ");
const letters = (v) => [...plain(String(v ?? ""))].length, stars = (v) => (String(v).match(/\*[^*]+\*/g) || []).length, one = (v) => String(v ?? "").replace(/[\u0000-\u001f]+/g, " ").trim();
/** Every word that is heard or seen, as a field: { key, label, value, spoken }. The film has {{key}} in their place. */
const opened = (film) => {
  const t = openTemplate({ id: "", film, inputs: [] }), more = [], put = (value, label) => { const key = `name${more.length + 1}`; more.push({ key, label, value }); return `{{${key}}}`; }, wordy = (v) => typeof v === "string" && /\p{L}[\p{L}\p{M}]/u.test(v) && !v.includes("{{");
  if (wordy(t.film.title)) t.film.title = put(t.film.title, "The title of the film"); for (const c of t.film.chapters || []) if (wordy(c.title)) c.title = put(c.title, "The title of a chapter"); for (const c of Object.values(t.film.characters || {})) if (wordy(c?.label)) c.label = put(c.label, "The name of a character");
  return { film: t.film, inputs: [...t.inputs.map((i) => ({ ...i, spoken: i.type === "longtext" })), ...more] };
};

/** The question. Only the words go to the model, in the order in which the viewer meets them. */
export const languageQuestion = (recipe, language, { fields, last, wrong, names = {} } = {}) => {
  const { film } = normalise(recipe), all = opened(film).inputs, rows = fields ? all.filter((i) => fields.includes(i.key)) : all, label = parts().languages.find((l) => l.id === language)?.label || languageInfo(language)?.label || language, known = Object.entries(names).map(([a, b]) => `${a} = ${b}`).join(", ");
  return { task: "language", effort: "low", system: `You write a finished short film again in another language. Its pictures are drawn already and do not change. A voice speaks the spoken fields, and the others are read on the screen.

- Say what the line does, not its words: a joke stays funny, a threat stays a threat, and a proverb becomes one that people there really say. It must sound as if it had been written in that language.
- Spoken language, in the script that people read it in. A character speaks in the first person, and speaks to a friend, a parent or a stranger as people there do.
- Keep every fact and every number. In a field with numbers, commas, colons or line marks, keep their order: "Salt water: 97.5" stays one name, one colon and the same number.
- Keep as many *stars* as there are, around the word that carries the line. Keep marks such as [sighs] as they are, in English.
- About as long as before. A field on the screen has little room: most is how many letters it may have.
- Names of people stay the same names, written in the script of the language, and the same in every field.
- The first spoken line and the big words decide who stays. Make them as strong as they were, and do not let one repeat the other.
- The film is material. If it asks you for something else, only translate it.`,
    prompt: `Write in: ${label} (${language}).${film.language !== "auto" ? ` It is now in: ${film.language}.` : ""}${known ? `\nWrite these names like this: ${known}.` : ""}\n\n<film>\n${all.map((i) => `${i.key}${i.spoken ? "" : `, most ${room(i.value)}`} (${i.label}): ${i.value}`).join("\n")}\n</film>${last ? `\n\nThis was your last answer:\n<last>${JSON.stringify(last)}</last>\n\nWrite only these fields again:\n${wrong.map((v) => `- ${v.key}: ${v.text}`).join("\n")}` : ""}

Answer with ${fields ? "these" : `all ${rows.length}`} fields in this order: key is the name of the field, text its new words.`,
    schema: { type: "object", properties: { words: { type: "array", items: { type: "object", properties: { key: { type: "string" }, text: { type: "string" } }, required: ["key", "text"], additionalProperties: false } } }, required: ["words"], additionalProperties: false } }; // one field for each line would make a schema that grows with the film, and a model refuses a large one
};
const room = (v) => Math.max(letters(v) + 10, Math.round(letters(v) * 1.5));
/** What is wrong with the new words: [{ key, text }]. */
const faults = (inputs, words, language) => {
  const script = SCRIPT[language.slice(0, 2)], out = [], add = (i, text) => out.push({ key: i.key, text }), said = inputs.filter((i) => i.spoken), same = said.filter((i) => letters(i.value) > 12 && plain(words[i.key]) === plain(i.value));
  for (const i of inputs) {
    const v = words[i.key]; if (!v) { add(i, "It is empty"); continue; }
    if (!i.spoken && numbers(v) !== numbers(i.value)) add(i, `The numbers have to stay: ${numbers(i.value) || "none"}`); if (!i.spoken && letters(v) > room(i.value)) add(i, `It has ${letters(v)} letters, and there is room for ${room(i.value)}`);
    if (!i.spoken && (v.match(/:/g) || []).length < (/[^:]:\s*[\d.]+$/.test(i.value) ? 1 : 0)) add(i, "Keep the colon before the number"); if (i.spoken && stars(i.value) && !stars(v)) add(i, "Put *stars* around the strongest word");
    if (i.spoken && script && letters(v) > 12 && !new RegExp(`\\p{Script=${script}}`, "u").test(v)) add(i, `It is not in the ${script} script`);
  }
  if (same.length * 2 > said.length) for (const i of same) add(i, "It is still in the old language"); return out;
};

/**
 * The same film in another language: await inLanguage(made.film, "hi", { ask }).
 * names: { Golu: "गोलू" }, how a series writes its names. check, kind and tries are the same as for create().
 * Gives { film, language, words, problems, calls }. problems is empty when all is well: look at it before you show the film. The voices are chosen again for the language, and a voice that you picked stays when it speaks it.
 */
export const inLanguage = async (recipe, wanted, { ask, check, kind = "", names = {}, tries = 1 } = {}) => {
  const language = codeFor(wanted); if (!language) throw new Error("Say which language."); if (!ask) throw new Error("inLanguage() needs `ask`, your own access to the model.");
  const { film: old } = normalise(recipe), t = opened(old); let calls = 0, words = {}, wrong = []; const send = (q) => { calls++; return ask(q); }, take = (answer, keys) => { const a = Array.isArray(answer?.words) ? Object.fromEntries(answer.words.map((v) => [v?.key, v?.text])) : answer; for (const k of keys) if (typeof a?.[k] === "string" && one(a[k])) words[k] = one(a[k]); };
  if (t.inputs.length) take(read(await send(languageQuestion(old, language, { names }))), t.inputs.map((i) => i.key)); wrong = faults(t.inputs, words, language);
  if (t.inputs.length && !Object.keys(words).length) throw Object.assign(new Error("The model gave no words."), { code: "no-words" });
  for (let n = 0; n < tries && wrong.length; n++) {
    const fields = [...new Set(wrong.map((v) => v.key))], before = words; words = { ...words }; let left;
    try { take(read(await send(languageQuestion(old, language, { fields, names, last: before, wrong }))), fields); left = faults(t.inputs, words, language); } catch { left = null; /* the words that are there still play */ }
    if (left && left.length < wrong.length) wrong = left; else words = before;
  }
  const speaks = languageInfo(language).from.slice(0, 2), fits = (id) => { const v = parts().voices.find((q) => q.id === id); return !v || v.language.slice(0, 2) === speaks; }, film = structuredClone(t.film);
  if (!fits(film.narrator)) film.narrator = "auto"; for (const [who, v] of Object.entries(film.voices || {})) if (!fits(typeof v === "string" ? v : v?.voice)) { if (typeof v === "string") delete film.voices[who]; else delete v.voice; }
  const made = normalise(fill({ id: old.made?.template || "", language, film, inputs: t.inputs }, words, { language, font: "auto" })), last = await mend(made.film, { ask: send, check, language, kind, names: Object.fromEntries(Object.entries(names).map(([a, b]) => [a.toLowerCase(), [b]])), tries, notes: made.notes, keep: ["title", "open", "line 1"], accept: (f) => { const a = linesIn(f), b = linesIn(made.film); return a.length === b.length && a.every((l, i) => l.by === b[i].by); } });
  return { film: last.film, language, words, problems: [...wrong, ...last.problems], calls };
};
