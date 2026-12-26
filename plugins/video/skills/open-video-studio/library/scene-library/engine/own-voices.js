// The voices that an application brings itself: its own list for the voice step, and the ones that suit each speaker best.
import { cleanCharacters, mannerOf } from "./design.js"; import { castById } from "./people.js"; import { MANNERS } from "./voices.js";
export const CHILD = ["girl", "boy", "schoolgirl", "toddler"], OLD = ["grandma", "grandpa"];
const SEX = { woman: "woman", female: "woman", f: "woman", man: "man", male: "man", m: "man" }, AGE = { child: "child", kid: "child", young: "adult", adult: "adult", old: "old", elder: "old", senior: "old" }, plain = (v) => String(v || "").trim().toLowerCase();
const short = (code) => plain(code).split(/[-_]/)[0];
/** The list of an application, cleaned: [{ id, label, sex, age, languages, … }]. A row without an id, or with one that was there before, is left out. Every other field of a row stays. */
export const voiceRows = (list) => { const seen = new Set(); return (Array.isArray(list) ? list : []).filter((v) => v && typeof v.id === "string" && v.id && !seen.has(v.id) && seen.add(v.id)).map((v) => ({ ...v, label: typeof v.label === "string" ? { en: v.label } : v.label?.en ? v.label : { ...v.label, en: Object.values(v.label || {})[0] || v.name || v.id } })); };
/** The rows that speak a language. A row without languages speaks all of them. When nobody speaks it, everybody is offered. */
export const speaking = (rows, code) => { const fits = rows.filter((v) => { const all = [].concat(v.languages || []); return !code || !all.length || all.some((l) => short(l) === short(code)); }); return fits.length ? fits : rows; };
/** Woman or man, and child, adult or old: what is known about a character. An empty word means that both fit. known is what the catalogue says about the speaker. */
export const personOf = (who, design, known = {}) => {
  if (design?.builder === "copy" && design.of && design.of !== who && (design.sounds || "auto") === "auto") return personOf(design.of, undefined, known); // a copy is who its original is
  if (who === "narrator") return { sex: known.sex || "", age: "adult" }; const person = castById(who), d = cleanCharacters({ one: design || person?.design }).characters.one, m = mannerOf(d) || MANNERS[who], age = (CHILD.includes(d?.sounds) && "child") || (OLD.includes(d?.sounds) && "old") || AGE[plain(d?.age)] || (CHILD.includes(who) ? "child" : OLD.includes(who) ? "old" : known.age || "adult");
  const boy = who === "boy" || (age === "child" && d && m?.pace === MANNERS.boy.pace); return { sex: boy ? "man" : person ? SEX[person.sex] : m ? SEX[m.sex] : known.sex || "", age }; // the library speaks a boy with a woman's voice
};
/** How well a voice suits somebody. Without a child's voice, a woman's voice is the nearest one for a child. */
const score = (voice, want) => {
  const sex = SEX[plain(voice.sex)], age = AGE[plain(voice.age)], same = !sex || !want.sex ? 0 : sex === want.sex ? 1 : -1; if (want.age === "child" && age === "child") return 8 + same;
  if (want.age === "child") return (sex === "woman" ? 2 : sex ? -2 : 0) - (age === "old" ? 1 : 0); return same * 4 + (!age ? 0 : age === want.age ? 2 : age === "child" ? -6 : -1);
};
/** The voices that suit somebody, the best ones first, and best: how many of them are equally good. Empty when the list says nothing that helps to choose. */
export const suiting = (rows, want) => { const all = rows.map((v) => [v.id, score(v, want)]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]); return { ids: all.map(([id]) => id), best: all.filter(([, n]) => n === all[0][1]).length }; };
/** One voice for each speaker: the picked one, one of the best that nobody else has, another free one that suits, or the best one again. people is [{ picked, suits }]. */
export const shareVoices = (people) => {
  const taken = new Set(people.map((p) => p.picked).filter(Boolean)), out = people.map((p) => p.picked), give = (list) => people.forEach((p, i) => { const id = !out[i] && list(p).find((v) => !taken.has(v)); if (id) { out[i] = id; taken.add(id); } });
  give((p) => p.suits.ids.slice(0, p.suits.best)); give((p) => p.suits.ids); return out.map((id, i) => id || people[i].suits.ids[0] || "");
};
