// The voice library: who can speak, in which languages and accents, and which voice suits each character. Only data and choices; speak.js makes the sound.

// id, name, woman or man, how it sounds. `from` is the language the voice learned, and so the accent it keeps in other languages.
const group = (from, accent, list) => list.trim().split(/\n/).map((line) => { const [id, name, sex, sound] = line.trim().split("|"); return { id, name, sex, sound, from, accent }; });
export const VOICES = [
  ...group("en-us", "American", `af_heart|Heart|f|warm and close
    af_bella|Bella|f|bright and lively
    af_nicole|Nicole|f|soft whisper
    af_aoede|Aoede|f|calm and clear
    af_kore|Kore|f|firm and neat
    af_sarah|Sarah|f|friendly and even
    af_nova|Nova|f|confident
    af_sky|Sky|f|light and young
    af_alloy|Alloy|f|plain and steady
    af_jessica|Jessica|f|cheerful
    af_river|River|f|relaxed
    am_michael|Michael|m|warm storyteller
    am_fenrir|Fenrir|m|deep and strong
    am_puck|Puck|m|playful
    am_echo|Echo|m|calm
    am_eric|Eric|m|clear and direct
    am_liam|Liam|m|young
    am_onyx|Onyx|m|low and serious
    am_adam|Adam|m|plain
    am_santa|Santa|m|old and jolly`),
  ...group("en-gb", "British", `bf_emma|Emma|f|gentle storyteller
    bf_isabella|Isabella|f|polished
    bf_alice|Alice|f|crisp
    bf_lily|Lily|f|soft and young
    bm_george|George|m|classic narrator
    bm_fable|Fable|m|fairy-tale teller
    bm_lewis|Lewis|m|deep
    bm_daniel|Daniel|m|newsreader`),
  ...group("hi", "Indian", `hf_alpha|Asha|f|clear and warm
    hf_beta|Bela|f|soft
    hm_omega|Om|m|steady
    hm_psi|Pratap|m|deeper`),
  ...group("es", "Spanish", `ef_dora|Dora|f|bright
    em_alex|Alex|m|clear
    em_santa|Santo|m|old and warm`),
  ...group("fr", "French", `ff_siwis|Siwis|f|clear and gentle`),
  ...group("it", "Italian", `if_sara|Sara|f|lively
    im_nicola|Nicola|m|warm`),
  ...group("pt-br", "Brazilian", `pf_dora|Dorinha|f|bright
    pm_alex|Alexandre|m|clear
    pm_santa|Bento|m|old and warm`),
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
export const languageInfo = (code) => known.get(code) || known.get("en-us");

// Character: woman, man or either; pitch (1 is the voice's own); pace; effect. Objects and animals sound smaller or bigger than people.
const MANNER = Object.fromEntries(`girl f 1.2 1|boy f 1.12 1.02|schoolgirl f 1.16 1|toddler f 1.34 .94|woman f 1 1|man m 1 1|mother f .98 .97|father m .97 .97|grandma f .9 .86|grandpa m .92 .85|farmer m .97 .96|villager m .95 .94|doctor f 1 1|teacher f 1 .97|chef m 1.03 1.04|coder m 1.05 1|businesswoman f 1 1.03|businessman m 1 1.03|courier m 1.07 1.08|artist f 1.05 1|astronaut f 1 1|hero m 1.02 1.04|king m .88 .9|queen f .95 .92|student f 1.05 1
cat f 1.22 1|dog m 1.14 1.06|rabbit f 1.32 1.06|bear m .82 .92|panda m .96 .9|fox f 1.12 1.04|lion m .82 .94|tiger m .86 1|elephant m .78 .88|monkey m 1.22 1.1|owl m .92 .88|penguin m 1.2 1.02|parrot f 1.38 1.1|mouse f 1.46 1.08|fish f 1.24 1|bluefish m 1.18 1|bee f 1.42 1.12
battery m 1.1 1|bulb f 1.18 1.04|key f 1.22 1.04|lock m .86 .94|phone f 1.1 1.06|laptop m 1.08 1|robot m 1 1 robot|coin f 1.26 1.06|piggybank f 1.18 1|book m .93 .92|pencil f 1.24 1.06|cup f 1.12 .98|drop f 1.32 1.04|sprout f 1.36 1|cloud f .98 .9|sun m .94 .96|moon f .95 .84|star f 1.3 1|earth f .94 .94|heart f 1.14 .98|brain m 1.12 1.06|tooth f 1.22 1.04|apple f 1.2 1.04|clock m 1.08 1.1|gift f 1.26 1.06|rocket m 1.1 1.12|ghost m .9 .86 ghost|leafling f 1.3 1.02`.split(/[|\n]/).map((v) => { const [who, sex, pitch, pace, effect] = v.split(" "); return [who, { sex, pitch: +pitch, pace: +pace, effect: effect || "" }]; }));
const NARRATORS = { "en-us": "af_heart", "en-gb": "bm_george", hi: "hf_alpha", es: "ef_dora", fr: "ff_siwis", it: "if_sara", "pt-br": "pf_dora" };
const FACES = { happy: [1.03, 1.03], sad: [0.96, 0.88], worried: [1.03, 1.04], angry: [0.96, 1.06], sleepy: [0.94, 0.8] }, ACTS = { scared: [1.07, 1.12], cheer: [1.06, 1.06], laugh: [1.05, 1.04], tired: [0.94, 0.84], sad: [0.95, 0.88], sleep: [0.92, 0.8], surprised: [1.08, 1.02], angry: [0.95, 1.06] };

const clean = (text) => text.replace(/\p{Extended_Pictographic}|\ufe0f|[*_#"“”«»<>|]/gu, " ").replace(/\.{3,}/g, "…").replace(/\s+/g, " ").trim();

/** Everything that will be said, in order, with the voice for each line. `mode`: "all" (narrator and characters), "characters" or "off". */
export const castVoices = (film, mode = "all") => {
  if (mode === "off") return [];
  const chosen = new Map(), taken = new Set(), fits = (code) => { const l = languageInfo(code), list = VOICES.filter((v) => v.from === (l.from || "en-us")); return list.length ? list : VOICES; };
  const main = languageOf(film.shots.map((s) => `${s.caption} ${s.cast.map((a) => a.say).join(" ")}`).join(" "), film.language), narrator = mode === "all" && film.narrator !== "none" ? (film.narrator !== "auto" ? film.narrator : NARRATORS[languageInfo(main).from] || "af_heart") : null;
  if (narrator) taken.add(narrator);
  const voiceFor = (a) => { if (a.voice && a.voice !== "auto") return a.voice; if (!chosen.has(a.who)) { const list = fits(main), sex = MANNER[a.who]?.sex || "f", pick = list.find((v) => v.sex === sex && !taken.has(v.id)) || list.find((v) => v.sex === sex) || list.find((v) => !taken.has(v.id)) || list[0]; taken.add(pick.id); chosen.set(a.who, pick.id); } return chosen.get(a.who); };
  return film.shots.flatMap((s, shot) => {
    const lines = []; if (narrator && s.caption) lines.push({ who: -1, text: s.caption, voice: narrator, pitch: 1, pace: 0.96, effect: "" });
    s.cast.forEach((a, who) => { if (!a.say) return; const m = MANNER[a.who] || { pitch: 1, pace: 1, effect: "" }, voice = voiceFor(a), sex = VOICES.find((v) => v.id === voice)?.sex, [p, r] = FACES[a.face] || ACTS[a.then || a.action] || ACTS[a.action] || [1, 1], swap = a.voice && a.voice !== "auto" ? 1 : sex === m.sex ? 1 : m.sex === "m" ? 0.8 : 1.22; lines.push({ who, text: a.say, voice, pitch: Math.min(1.6, m.pitch * p * swap), pace: m.pace * r, effect: m.effect }); });
    return lines.map((l) => { const text = clean(l.text), language = languageOf(text, main); return { shot, ...l, text, language }; }).filter((l) => /[\p{L}\p{N}]/u.test(l.text));
  });
};
export const MANNERS = MANNER;
