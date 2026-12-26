// The voice library: who can speak, in which languages and accents, and which voice suits each character. Only data and choices; speak.js makes the sound.
import { mannerOf } from "./design.js";
import { feelLines, readMarks } from "./feelings.js";

// id, name, woman or man, how it sounds, and how high it is in hertz. `from` is the language the voice learned, and so the accent it keeps in other languages.
const group = (from, accent, list) => list.trim().split(/\n/).map((line) => { const [id, name, sex, sound, hz] = line.trim().split("|"); return { id, name, sex, sound, from, accent, hz: +hz }; });
export const VOICES = [
  ...group("en-us", "American", `af_heart|Heart|f|warm and close|203
    af_bella|Bella|f|bright and lively|207
    af_nicole|Nicole|f|soft whisper|147
    af_aoede|Aoede|f|calm and clear|190
    af_kore|Kore|f|firm and neat|164
    af_sarah|Sarah|f|friendly and even|203
    af_nova|Nova|f|confident|164
    af_sky|Sky|f|light and young|160
    af_alloy|Alloy|f|plain and steady|154
    af_jessica|Jessica|f|cheerful|207
    af_river|River|f|relaxed|179
    am_michael|Michael|m|warm storyteller|127
    am_fenrir|Fenrir|m|deep and strong|146
    am_puck|Puck|m|playful|123
    am_echo|Echo|m|calm|112
    am_eric|Eric|m|clear and direct|161
    am_liam|Liam|m|young|130
    am_onyx|Onyx|m|low and serious|88
    am_adam|Adam|m|plain|120
    am_santa|Santa|m|old and jolly|173`),
  ...group("en-gb", "British", `bf_emma|Emma|f|gentle storyteller|183
    bf_isabella|Isabella|f|polished|209
    bf_alice|Alice|f|crisp|214
    bf_lily|Lily|f|soft and young|205
    bm_george|George|m|classic narrator|150
    bm_fable|Fable|m|fairy-tale teller|136
    bm_lewis|Lewis|m|deep|104
    bm_daniel|Daniel|m|newsreader|129`),
  ...group("hi", "Indian", `hf_alpha|Asha|f|clear and warm|200
    hf_beta|Bela|f|soft|185
    hm_omega|Om|m|steady|130
    hm_psi|Pratap|m|deeper|138`),
  ...group("es", "Spanish", `ef_dora|Dora|f|bright|205
    em_alex|Alex|m|clear|140
    em_santa|Santo|m|old and warm|147`),
  ...group("fr", "French", `ff_siwis|Siwis|f|clear and gentle|212`),
  ...group("it", "Italian", `if_sara|Sara|f|lively|220
    im_nicola|Nicola|m|warm|85`),
  ...group("pt-br", "Brazilian", `pf_dora|Dorinha|f|bright|198
    pm_alex|Alexandre|m|clear|140
    pm_santa|Bento|m|old and warm|144`),
];

// code | name | pronunciation | voices that suit it | quality.
// natural: the voices were made for it. close: real voices, but with an accent or small slips. basic: understandable, but sounds like a robot.
export const LANGUAGES = `
en-us|English, American|en-us|en-us|natural
en-gb|English, British|en-gb|en-gb|natural
en-in|English, Indian|en-gb|hi|natural
hi|Hindi|hi|hi|natural
es|Spanish, Spain|es|es|natural
es-419|Spanish, Latin America|es-419|es|natural
fr|French|fr-fr|fr|natural
fr-ch|French, Swiss|fr-ch|fr|natural
fr-be|French, Belgian|fr-be|fr|natural
it|Italian|it|it|natural
pt-br|Portuguese, Brazil|pt-br|pt-br|natural
pt|Portuguese, Portugal|pt|pt-br|close
en-gb-scotland|English, Scottish|en-gb-scotland|en-gb|close
en-gb-x-rp|English, formal British|en-gb-x-rp|en-gb|close
en-gb-x-gbclan|English, Lancashire|en-gb-x-gbclan|en-gb|close
en-gb-x-gbcwmd|English, West Midlands|en-gb-x-gbcwmd|en-gb|close
en-us-nyc|English, New York|en-us-nyc|en-us|close
en-029|English, Caribbean|en-029|en-us|close
en-es|English, Spanish accent|en-us|es|close
en-fr|English, French accent|en-us|fr|close
en-it|English, Italian accent|en-us|it|close
mr|Marathi|mr|hi|close
bn|Bengali|bn|hi|close
ta|Tamil|ta|hi|close
te|Telugu|te|hi|close
kn|Kannada|kn|hi|close
ml|Malayalam|ml|hi|close
gu|Gujarati|gu|hi|close
pa|Punjabi|pa|hi|close
ur|Urdu|ur|hi|close
ne|Nepali|ne|hi|close
or|Odia|or|hi|close
as|Assamese|as|hi|close
kok|Konkani|kok|hi|close
sd|Sindhi|sd|hi|close
si|Sinhala|si|hi|close
ca|Catalan|ca|es|close
an|Aragonese|an|es|close
la|Latin|la|es|close
eo|Esperanto|eo|es|close
ro|Romanian|ro|it|close
id|Indonesian|id|en-us|close
ms|Malay|ms|en-us|close
sw|Swahili|sw|en-us|close
ru|Russian|ru|en-us|close
uk|Ukrainian|uk|en-us|close
be|Belarusian|be|en-us|close
bg|Bulgarian|bg|en-us|close
sr|Serbian|sr|en-us|close
hr|Croatian|hr|en-us|close
bs|Bosnian|bs|en-us|close
mk|Macedonian|mk|en-us|close
sl|Slovenian|sl|en-us|close
sk|Slovak|sk|en-us|close
cs|Czech|cs|en-us|close
hu|Hungarian|hu|en-us|close
fi|Finnish|fi|en-us|close
et|Estonian|et|en-us|close
el|Greek|el|en-us|close
sv|Swedish|sv|en-us|close
nb|Norwegian|nb|en-us|close
fa|Persian|fa|en-us|close
ar|Arabic|ar|en-us|close
de|German|de||basic
nl|Dutch|nl||basic
pl|Polish|pl||basic
tr|Turkish|tr||basic
da|Danish|da||basic
vi|Vietnamese, Northern|vi||basic
vi-vn-x-central|Vietnamese, Central|vi-vn-x-central||basic
vi-vn-x-south|Vietnamese, Southern|vi-vn-x-south||basic
ko|Korean|ko||basic
th|Thai|th||basic
he|Hebrew|he||basic
cmn|Chinese, Mandarin|cmn||basic
yue|Chinese, Cantonese|yue||basic
hak|Chinese, Hakka|hak||basic
ja|Japanese, kana only|ja||basic
af|Afrikaans|af||basic
am|Amharic|am||basic
az|Azerbaijani|az||basic
ba|Bashkir|ba||basic
bpy|Bishnupriya Manipuri|bpy||basic
cv|Chuvash|cv||basic
cy|Welsh|cy||basic
eu|Basque|eu||basic
ga|Irish|ga||basic
gd|Scottish Gaelic|gd||basic
gn|Guarani|gn||basic
haw|Hawaiian|haw||basic
ht|Haitian Creole|ht||basic
hy|Armenian, Eastern|hy||basic
hyw|Armenian, Western|hyw||basic
is|Icelandic|is||basic
ka|Georgian|ka||basic
kk|Kazakh|kk||basic
kl|Greenlandic|kl||basic
ku|Kurdish|ku||basic
ky|Kyrgyz|ky||basic
lb|Luxembourgish|lb||basic
lt|Lithuanian|lt||basic
ltg|Latgalian|ltg||basic
lv|Latvian|lv||basic
mi|Maori|mi||basic
mt|Maltese|mt||basic
my|Burmese|my||basic
nog|Nogai|nog||basic
om|Oromo|om||basic
pap|Papiamento|pap||basic
qu|Quechua|qu||basic
quc|K'iche'|quc||basic
shn|Shan|shn||basic
smj|Lule Sami|smj||basic
sq|Albanian|sq||basic
tk|Turkmen|tk||basic
tn|Setswana|tn||basic
tt|Tatar|tt||basic
ug|Uyghur|ug||basic
uz|Uzbek|uz||basic
`.trim().split("\n").map((line) => { const [code, label, say, from, quality] = line.split("|"); return { code, label, say, from, quality }; });
const known = new Map(LANGUAGES.map((l) => [l.code, l]));

const SCRIPTS = [[/[\u0900-\u097f]/g, "hi"], [/[\u0980-\u09ff]/g, "bn"], [/[\u0a00-\u0a7f]/g, "pa"], [/[\u0a80-\u0aff]/g, "gu"], [/[\u0b00-\u0b7f]/g, "or"], [/[\u0b80-\u0bff]/g, "ta"], [/[\u0c00-\u0c7f]/g, "te"], [/[\u0c80-\u0cff]/g, "kn"], [/[\u0d00-\u0d7f]/g, "ml"], [/[\u0d80-\u0dff]/g, "si"], [/[\u0e00-\u0e7f]/g, "th"], [/[\u1000-\u109f]/g, "my"], [/[\u10a0-\u10ff]/g, "ka"], [/[\u1200-\u137f]/g, "am"], [/[\u0530-\u058f]/g, "hy"], [/[\u0590-\u05ff]/g, "he"], [/[\u0600-\u06ff]/g, "ar"], [/[\u0400-\u04ff]/g, "ru"], [/[\u0370-\u03ff]/g, "el"], [/[\uac00-\ud7af]/g, "ko"], [/[\u3040-\u30ff]/g, "ja"], [/[\u4e00-\u9fff]/g, "cmn"]];
const SAME = { hi: ["mr", "ne", "kok"], ar: ["ur", "fa", "sd", "ku", "ug"], ru: ["uk", "bg", "be", "sr", "mk", "kk", "ky", "tt", "ba", "cv"], bn: ["as"] };
const COMMON = { es: "el la los las que y en un una es por con para no está muy de del mi tu", fr: "le la les des et est une un dans pour pas je vous il elle que ne du au avec", it: "il lo la gli che e di un una è per non sono con del della mi", "pt-br": "o a os as que e em um uma é não com para do da você meu minha", de: "der die das und ist ein eine nicht ich du zu mit den von wir auf", id: "yang dan di itu ini tidak dengan untuk ada saya kamu dari ke", nl: "de het een en is niet van ik je dat op met voor zijn", tr: "bir ve bu çok için ne ama değil ben sen", sw: "na ya wa ni kwa hii yake moja", pl: "i w na nie to się jest z do że", vi: "và là của một không có người trong", en: "the a an and is it to of in you i that for was with my your we are" };

/** The language of a line: the film's own language, unless the line is clearly in another script. */
export const languageOf = (text, wanted = "auto") => {
  let best = "", most = 0; for (const [test, code] of SCRIPTS) { const n = (text.match(test) || []).length; if (n > most) [best, most] = [code, n]; } const latin = (text.match(/[a-zà-ɏ]/gi) || []).length;
  if (most * 2 > latin && best) { if (best === "ar" && !SAME.ar.includes(wanted) && /[ٹڈڑےںھ]/.test(text)) return "ur"; return wanted === best || SAME[best]?.includes(wanted) || (best === "cmn" && ["ja", "yue"].includes(wanted)) ? wanted : best; }
  const own = known.get(wanted); if (own && !SCRIPTS.some(([, code]) => code === wanted || SAME[code]?.includes(wanted))) return wanted;
  if (own?.from === "hi") return "en-in"; // English words, or Hindi in English letters, in an Indian film
  const words = text.toLowerCase().match(/[\p{L}]+/gu) || [], score = Object.entries(COMMON).map(([code, list]) => [words.filter((w) => list.split(" ").includes(w)).length, code]).sort((a, b) => b[0] - a[0] || (b[1] === "en") - (a[1] === "en")); return score[0][0] > 0 && score[0][1] !== "en" ? score[0][1] : "en-us";
};
// Ways to tell a film. who speaks: the narrator reads captions, characters say their lines, the host says the captions to the viewer.
export const TELLING = { characters: { label: "Talking characters", about: "Characters talk to each other, and nobody reads the captions", mode: "characters" }, story: { label: "Story with a narrator", about: "A narrator tells it, and characters join in", mode: "all" }, narrator: { label: "Narrator only", about: "One voice tells everything", mode: "narrator" }, explainer: { label: "Explainer", about: "One character explains step by step, on and off the screen", mode: "host" }, host: { label: "Talking host", about: "One character looks at the viewer and presents", mode: "host" },
  storyteller: { label: "Storyteller", about: "One character tells the story with feeling and acts it out, while the story plays above", mode: "host" }, hostexplainer: { label: "Host and explainer", about: "A host talks to the viewer, then stays in a corner while things are shown", mode: "host" }, hostcast: { label: "Host and characters", about: "A host presents, and characters answer, argue and act", mode: "host" } };
/** Voices made by the user: a mix of two library voices, or the nearest one to a recording. { id: "my-...", name, base, mix?, part?, pitch, pace } */
const OWN = new Map(); export const addVoice = (v) => { OWN.set(v.id, v); return v; }, dropVoice = (id) => OWN.delete(id), ownVoices = () => [...OWN.values()], voiceInfo = (id) => { const own = OWN.get(id), v = VOICES.find((q) => q.id === (own ? own.base : id)) || VOICES[0]; return { ...v, own }; };
export const languageInfo = (code) => known.get(code) || known.get("en-us");

// Character: woman, man or either; pitch (1 is the voice's own); pace; effect. Objects and animals sound smaller or bigger than people.
const MANNER = Object.fromEntries(`girl f 1.2 1|boy f 1.12 1.02|schoolgirl f 1.16 1|toddler f 1.34 .94|woman f 1 1|man m 1 1|mother f .98 .97|father m .97 .97|grandma f .9 .86|grandpa m .92 .85|farmer m .97 .96|villager m .95 .94|doctor f 1 1|teacher f 1 .97|chef m 1.03 1.04|coder m 1.05 1|businesswoman f 1 1.03|businessman m 1 1.03|courier m 1.07 1.08|artist f 1.05 1|astronaut f 1 1|hero m 1.02 1.04|king m .88 .9|queen f .95 .92|student f 1.05 1
cat f 1.22 1|dog m 1.14 1.06|rabbit f 1.32 1.06|bear m .82 .92|panda m .96 .9|fox f 1.12 1.04|lion m .82 .94|tiger m .86 1|elephant m .78 .88|monkey m 1.22 1.1|owl m .92 .88|penguin m 1.2 1.02|parrot f 1.38 1.1|deer f 1.1 .98|crow m 1.14 1.04|tortoise m .84 .82|hunter m .9 .96|mouse f 1.46 1.08|fish f 1.24 1|bluefish m 1.18 1|bee f 1.42 1.12
battery m 1.1 1|bulb f 1.18 1.04|key f 1.22 1.04|lock m .86 .94|phone f 1.1 1.06|laptop m 1.08 1|robot m 1 1 robot|coin f 1.26 1.06|piggybank f 1.18 1|book m .93 .92|pencil f 1.24 1.06|cup f 1.12 .98|drop f 1.32 1.04|sprout f 1.36 1|cloud f .98 .9|sun m .94 .96|moon f .95 .84|star f 1.3 1|earth f .94 .94|heart f 1.14 .98|brain m 1.12 1.06|tooth f 1.22 1.04|apple f 1.2 1.04|clock m 1.08 1.1|gift f 1.26 1.06|rocket m 1.1 1.12|ghost m .9 .86 ghost|leafling f 1.3 1.02`.split(/[|\n]/).map((v) => { const [who, sex, pitch, pace, effect] = v.split(" "); return [who, { sex, pitch: +pitch, pace: +pace, effect: effect || "" }]; }));
/** How somebody sounds: pitch, pace and sex, from their own design or from the library. A copy sounds like its original, unless `sounds` says something else. */
export const mannerFor = (who, design) => (design?.builder === "copy" && (design.sounds || "auto") === "auto" && MANNER[design.of]) || mannerOf(design) || MANNER[who];
const NARRATORS = { "en-us": "af_heart", "en-gb": "bm_george", hi: "hf_alpha", es: "ef_dora", fr: "ff_siwis", it: "if_sara", "pt-br": "pf_dora" };
const clean = (text) => text.replace(/\p{Extended_Pictographic}|\ufe0f|[_#"“”«»<>|]/gu, " ").replace(/\.{3,}/g, "…").replace(/\s+/g, " ").trim();

/** Words that a voice says wrongly, written as they sound: { "Xiaomi": "Shao-mee" }. The captions keep the real spelling. One word stays one word, so that the caption times still fit. */
export const pronounce = (text, say) => { let out = text; for (const [word, as] of Object.entries(say || {})) out = out.replace(new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{M}\\p{N}])`, "giu"), as.trim().replace(/\s+/g, "-")); return out; };
/** The character who presents or tells the film: the one named in host, or the one who is there most. */
export const hostOf = (film) => { if (film.host !== "auto") return film.host; const count = {}; film.shots.forEach((s) => s.cast.forEach((a) => (count[a.who] = (count[a.who] || 0) + 1))); return Object.keys(count).sort((a, b) => count[b] - count[a])[0] || "star"; };
/** Everything that will be said, in order, with the voice for each line. `mode`: "auto" (as the film is told), "all" (narrator and characters), "characters", "narrator", "host" or "off". */
export const castVoices = (film, mode = "auto") => {
  if (mode === "auto") mode = TELLING[film.style]?.mode || "all"; if (mode === "off") return [];
  const chosen = new Map(), taken = new Set(), fits = (code) => { const l = languageInfo(code), list = VOICES.filter((v) => v.from === (l.from || "en-us")); return list.length ? list : VOICES; };
  const main = languageOf(film.shots.map((s) => `${s.caption} ${s.cast.map((a) => a.say).join(" ")} ${s.talk.map((l) => l.say).join(" ")}`).join(" "), film.language), host = mode === "host" ? hostOf(film) : null, narrator = ["all", "narrator"].includes(mode) && film.narrator !== "none" ? (film.narrator !== "auto" ? film.narrator : NARRATORS[languageInfo(main).from] || "af_heart") : null;
  if (narrator) taken.add(narrator);
  const manner = (who) => mannerFor(who, film.characters?.[who]), given = (a) => (a.voice && a.voice !== "auto" ? a.voice : film.voices?.[a.who] && film.voices[a.who] !== "auto" ? film.voices[a.who] : film.characters?.[a.who]?.voice || "auto"), voiceFor = (a) => { const own = given(a); if (own !== "auto") return own; if (!chosen.has(a.who)) { const list = fits(main), sex = manner(a.who)?.sex || "f", always = manner(a.who)?.always, pick = list.find((v) => v.id === always) || list.find((v) => v.sex === sex && !taken.has(v.id)) || list.find((v) => v.sex === sex) || list.find((v) => !taken.has(v.id)) || list[0]; taken.add(pick.id); chosen.set(a.who, pick.id); } return chosen.get(a.who); };
  return feelLines(film.shots.flatMap((s, shot) => {
    const lines = [], first = s.cast.find((a) => a.who === host); const teller = s.teller || s.scene?.options?.speaks > 0 && [].concat(s.scene.options.who || [])[s.scene.options.speaks - 1]; /* a person who tells the caption over the picture, or a character of a drawn scene who says it */ if (narrator && s.caption && manner(teller)) { const a = { who: teller, voice: "auto" }, m = manner(teller); lines.push({ who: -1, by: teller, name: teller[0].toUpperCase() + teller.slice(1), source: "caption", text: s.caption, feel: s.feel, power: s.power, voice: voiceFor(a), pitch: m.pitch, pace: m.pace, effect: m.effect || "" }); } else if (narrator && s.caption) lines.push({ who: -1, name: "Narrator", source: "caption", text: s.caption, feel: s.feel, power: s.power, voice: narrator, pitch: 1, pace: 0.98, effect: "" });
    const add = (who, text, feel, source, n = 0, power = 0, more = {}) => { const a = who < 0 ? { ...(film.shots.flatMap((q) => q.cast).find((q) => q.who === host) || { who: host || "star", action: "idle" }), face: "normal" } : s.cast[who]; if (!a || !text) return; const m = manner(a.who) || { pitch: 1, pace: 1, effect: "" }, voice = voiceFor(a), own = voice.startsWith("my-"), sex = voiceInfo(voice).sex, swap = given(a) !== "auto" ? 1 : sex === m.sex ? 1 : m.sex === "m" ? 0.8 : 1.22; lines.push({ who, by: a.who, name: film.characters?.[a.who]?.label || a.who[0].toUpperCase() + a.who.slice(1), source, n, feel, power, face: a.face, action: a.then || a.action, text, voice, pitch: own ? 1 : Math.min(1.6, m.pitch * swap), pace: own ? 1 : m.pace, effect: own ? "" : m.effect, ...(more.thought && { thought: true, pace: (own ? 1 : m.pace) * 0.93, effect: "thought" }), ...(more.wait && { wait: more.wait }) }); };
    if (host && s.caption) add(first ? s.cast.indexOf(first) : -1, s.caption, s.feel, "caption", 0, s.power); if (mode !== "narrator") { if (s.talk.length) s.talk.forEach((l, n) => add(l.by - 1, l.say, l.feel, "talk", n, l.power, l)); else s.cast.forEach((a, who) => add(who, a.say, "auto", "say", who)); }
    return lines.map((l) => { const { text, ...marks } = readMarks(clean(l.text)), language = languageOf(text, main), say = pronounce(text, film.say); const slow = film.paces?.[l.by || "narrator"]; return { shot, ...l, ...(slow && { pace: +(l.pace * slow).toFixed(3) }), text, ...marks, language, ...(say !== text && { spell: say }) }; }).filter((l) => /[\p{L}\p{N}]/u.test(l.text));
  }), film);
};
export const MANNERS = MANNER;
