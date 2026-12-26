// Is a verse of the Bhagavad Gita quoted correctly, and is its number right? All of it is code: it needs no model and no network, and works in a browser and on a server.
// The text itself is in verses-gita.js. It is loaded only when a film names the Gita or has Sanskrit in it.
import { normalise, plain } from "./engine/draw.js";
import { linesIn } from "./mend.js";

const NAGARI = "०१२३४५६७८९", digits = (s) => s.replace(/[०-९]/g, (d) => NAGARI.indexOf(d)), show = (id, like) => (/[०-९]/.test(like) ? id.replace(/\d/g, (d) => NAGARI[d]) : id);
/** The letters that are left when a verse is written in another usual way: "सङ्ग" and "संग", "कर्म्म" and "कर्म", with or without spaces, strokes and avagraha. */
const bare = (s) => String(s).normalize("NFC").replace(/[\u200b-\u200d]/g, "").replace(/ँ/g, "ं").replace(/़/g, "").replace(/ॐ/g, "ओं").replace(/ॄ/g, "ृ").replace(/([\u0905-\u0939\u093e-\u094c]):/g, "$1ः").replace(/[^\u0901-\u0939\u093e-\u094d]/g, "").replace(/[ङञणनम]्(?=[क-ह])/g, "ं").replace(/[नम]्(?=[अ-औ]|$)/g, "ं").replace(/श्रृ/g, "शृ").replace(/च्छ/g, "छ").replace(/ं[शछ]/g, "ंश").replace(/([क-ह])्\1/g, "$1");
/** The same for a verse in Latin letters, with or without accents: "karmanye vadhikaraste" and "karmaṇyevādhikāraste". Only its consonants and long sounds are left. */
const LATIN = { क: "k", ख: "k", ग: "g", घ: "g", ङ: "n", च: "c", छ: "c", ज: "j", झ: "j", ञ: "n", ट: "t", ठ: "t", ड: "d", ढ: "d", ण: "n", त: "t", थ: "t", द: "d", ध: "d", न: "n", प: "p", फ: "p", ब: "b", भ: "b", म: "n", य: "y", र: "r", ल: "l", व: "v", श: "s", ष: "s", स: "s", ह: "", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "ृ": "ri", "ॄ": "ri", "े": "e", "ै": "e", "ो": "o", "ौ": "o", "ं": "n", "ँ": "n", इ: "i", ई: "i", उ: "u", ऊ: "u", ऋ: "ri", ए: "e", ऐ: "e", ओ: "o", औ: "o" };
const once = (s) => s.replace(/(.)\1+/g, "$1"), sounds = (s) => once([...String(s).replace(/ज्ञ/g, "ज")].map((c) => LATIN[c] || "").join(""));
const latin = (s) => once(String(s).toLowerCase().replace(/[ṛṝ]/g, "ri").normalize("NFD").replace(/[^a-z]/g, "").replace(/jn|gy/g, "j").replace(/x/g, "ks").replace(/ee/g, "i").replace(/oo/g, "u").replace(/ai/g, "e").replace(/au/g, "o").replace(/w/g, "v").replace(/m/g, "n").replace(/[ah]/g, ""));

/** Words that only Hindi, Marathi or Nepali has. A line with one of them is a translation, not the verse. */
const HINDI = /(?<!\p{L}|\p{M})(?:है|हैं|हूँ|हूं|हो|था|थी|थे|का|की|के|को|में|से|ने|पर|और|नहीं|यह|वह|जो|तो|भी|ही|कर|करो|मैं|तुम|तू|आप|हम|मेरा|मेरे|तेरा|अपना|अपने|आहे|नाही|आणि|छ|हुन्छ|लाई|एक|जब|तब|क्या|कोई|बिना|गया|गई|लिए)(?!\p{L}|\p{M})/u;
const sanskrit = (s) => /[\u0905-\u0939]/.test(s) && !HINDI.test(s) && /(?:ः|्|ऽ|स्य|न्ति|न्ते)(?=[\s।॥,.!?]|$)|ऽ/u.test(s);
const OTHERS = /(?<!\p{L}|\p{M})(?:[\p{L}\p{M}]*upani[sṣ]h?ad|[\p{L}\p{M}]*[उोौ]पनिषद|[\p{L}\p{M}]*purana|[\p{L}\p{M}]*पुराण(?!\p{L}|\p{M})|r[aā]m[aā]ya[nṇ]a?|रामायण|रामचरितमानस|ramcharitmanas|(?:rig|yajur|sama|atharva)?[\s-]*veda(?!\p{L})|(?:ऋग्|यजुर्|साम|अथर्व)?वेद(?!\p{L}|\p{M})|[\p{L}\p{M}]*s[uū]tra|[\p{L}\p{M}]*सूत्र|सुभाषित|hitopade[sś]h?a|हितोपदेश|panchatantra|पंचतंत्र|चाणक्य|chanakya|stotra|स्तोत्र|चालीसा|chalisa)/iu;
/** The Bhagavad Gita, and none of the other Gitas. */
const NAME = "(?<!(?:ashtavakra|avadhuta|uddhava|anu|guru|ganesha?|shiva|rama|devi|vyadha|अष्टावक्र|अवधूत|उद्धव|अनु|गुरु|गणेश|शिव|राम|देवी|व्याध)[\\s-]*)(?:g[iīî][tṭ][aāâ]|geeta|गीता)", named = new RegExp(NAME, "iu");
const CHAPTER = "(?:chapters?|chap\\.?|ch\\.?|adhy[aā]ya?|अध्याय|cap[ií]tulo|chapitre)", VERSE = "(?:verses?|vers\\.?|v\\.|shlokas?|slokas?|śloka|श्लोक|versos?|versets?)", FILL = "(?:\\s|,|।|\\(|का|के|की|में)*";
const TAIL = "(?:\\s*(?:-|–|to|से|bis|a|à)\\s*(?:(\\d{1,2})[.:])?(\\d{1,3})(?!\\d|[.:]\\d))?";
const WAYS = [new RegExp(`${NAME}[\\s,:()|।·—–-]*${CHAPTER}?\\s*(\\d{1,3})\\s*[.:]\\s*(\\d{1,3})(?!\\d)${TAIL}`, "giu"), new RegExp(`${CHAPTER}\\s*(\\d{1,3})${FILL}${VERSE}\\s*(\\d{1,3})(?!\\d)${TAIL}`, "giu"), new RegExp(`${NAME}[\\s,:()-]*(\\d{1,3})${FILL}${VERSE}\\s*(\\d{1,3})(?!\\d)${TAIL}`, "giu")], ALONE = /^[\s([]*(\d{1,2})[.:](\d{1,2})[\s)\]]*$/, LONE = new RegExp(`${NAME}[\\s,:()-]*${CHAPTER}\\s*(\\d{1,3})(?!\\d|\\s*[.:]\\s*\\d)`, "giu");

/** The two numbers at the end of a place. */
const NUMBER = /([\d०-९]+)([^\d०-९]+)([\d०-९]+)$/u;

let held;
/** The whole text, ready to be searched. */
const load = () => (held ||= import("./verses-gita.js").then(({ GITA, READINGS }) => {
  const list = GITA.flatMap((c, i) => c.map((raw, j) => { const lines = raw.split("/"), says = /वाच$/.test(lines[0]) ? lines.shift() : "", text = lines.join("/").replace(/-\//g, ""); return { chapter: i + 1, verse: j + 1, id: `${i + 1}.${j + 1}`, says, lines, words: text.split(/[\s/]+/).filter(Boolean) }; })); let at = 0, at2 = 0;
  for (const v of list) { v.bare = bare(v.words.join(" ")); v.at = at; at += v.bare.length; v.sounds = sounds(v.words.join("")); v.at2 = at2; at2 += v.sounds.length; }
  const grams = new Map(); for (const [i, v] of list.entries()) for (const g of new Set(cut3(v.bare))) (grams.get(g) || grams.set(g, []).get(g)).push(i);
  /** Each run of lines by itself, because the end of one can melt into the next, and the other readings. */
  const single = list.flatMap((v) => { const [from, to] = READINGS[v.id] || [], line = v.lines.join("/").replace(/-\//g, ""); return [line, ...(from ? [line.replace(from, to)] : [])].flatMap((l) => { const all = l.split("/"); return all.flatMap((_, i) => all.slice(i).map((_, j) => bare(all.slice(i, i + j + 1).join(" ")))); }).map((text) => ({ v, text })); });
  return { GITA, list, single, whole: list.map((v) => v.bare).join(""), heard: list.map((v) => v.sounds).join(""), grams };
}));
const cut3 = (s) => Array.from({ length: Math.max(0, s.length - 2) }, (_, i) => s.slice(i, i + 3));
/** How many letters differ. */
const apart = (a, b) => { let row = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; } return row[b.length]; };

/** Every verse that some words touch, when they are in the Gita letter by letter. */
const exact = (book, text, least = 13) => { const nagari = /[\u0905-\u0939]/.test(text), q = nagari ? bare(text) : latin(text), whole = nagari ? book.whole : book.heard, from = nagari ? "at" : "at2", long = nagari ? "bare" : "sounds", out = []; if (q.length < (nagari ? 9 : least)) return out; for (let i = whole.indexOf(q); i >= 0 && out.length < 40; i = whole.indexOf(q, i + 1)) out.push(book.list.filter((v) => v[from] < i + q.length && v[from] + v[long].length > i)); return out.length || !nagari ? out : book.single.filter((l) => l.text.includes(q)).map((l) => [l.v]); };
/** The words of the Gita that are most like these: { verse, text, like }. like is 1 for the same. */
const nearest = (book, text, only) => {
  const q = bare(text), votes = new Map(); for (const g of new Set(cut3(q))) for (const i of book.grams.get(g) || []) votes.set(i, (votes.get(i) || 0) + 1);
  const tries = only ? book.list.map((_, i) => i).filter((i) => only(book.list[i])) : [...votes].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([i]) => i); let best = null;
  for (const i of tries) { const v = book.list[i], w = v.words; for (let a = 0; a < w.length; a++) for (let b = a + 1; b <= w.length; b++) { const s = bare(w.slice(a, b).join(" ")); if (s.length < q.length * 0.7) continue; if (s.length > q.length * 1.4) break; const like = 1 - apart(q, s) / Math.max(q.length, s.length); if (!best || like > best.like) best = { verse: v, text: w.slice(a, b).join(" "), like }; }
    for (const raw of v.lines) { const line = raw.replace(/-$/, ""), s = bare(line), like = 1 - apart(q, s) / Math.max(q.length, s.length); if (!best || like > best.like) best = { verse: v, text: line, like }; } }
  // Somebody who gets a word at the edge wrong meant the whole line, and not the rest of it.
  if (best && best.like < 1) { const all = best.verse.lines.join("/").replace(/-\//g, "").split("/"); let whole = null; for (let a = 0; a < all.length; a++) for (let b = a + 1; b <= all.length; b++) { const line = all.slice(a, b).join(" "), s = bare(line), like = 1 - apart(q, s) / Math.max(q.length, s.length); if (like >= best.like - 0.2 && like > (whole?.like || 0)) whole = { ...best, text: line, like }; } if (whole && bare(whole.text).length > bare(best.text).length) best = { ...whole, like: best.like }; }
  return best;
};
const SPEAKER = /^\s*(?:(?:धृतराष्ट्र|सञ्जय|संजय|अर्जुन|श्री\s*भगवान्?)\s*उवाच|(?:श्री\s*)?भगवानुवाच)[\s।|:,—-]*/u;
/** The parts of a text that can be a quote: between strokes, quotation marks and full stops. */
const pieces = (s) => plain(String(s)).split(/[।॥|\n"“”„«»‘;!?…—–]+|\.{2,}|:\s|[.,](?=\s|$)/u).map((v) => v.replace(SPEAKER, "").replace(/^[\s,'’()[\]-]+|[\s,'’()[\]-]+$/g, "")).filter(Boolean);

/** Every place that a text names in the Gita: [{ chapter, verse, to: { chapter, verse }, text, at }]. alone: "2.47" with nothing else counts too. */
export const versesNamed = (text, { alone = false, near = false } = {}) => {
  const s = digits(String(text ?? "")), out = [], put = (m) => { const at = m.index, end = at + m[0].length; if (out.some((v) => at < v.end && end > v.at)) return; const chapter = +m[1], verse = +m[2]; out.push({ chapter, verse, to: { chapter: +(m[3] || chapter), verse: +(m[4] || verse) }, text: String(text).slice(at, end).trim(), at, end }); };
  for (const [i, w] of WAYS.entries()) if (i !== 1 || near || named.test(s)) for (const m of s.matchAll(w)) put(m); if (alone && !out.length) { const m = ALONE.exec(s); if (m) { m.index = 0; put(m); } } return out.sort((a, b) => a.at - b.at).map(({ end, ...v }) => v);
};
const rank = (c, v) => c * 1000 + v;
/** In chapter 13 both ways to count are right. */
const inside = (r, v) => [0, ...(v.chapter === 13 ? [-1] : [])].some((d) => rank(v.chapter, v.verse + d) >= rank(r.chapter, r.verse) && rank(v.chapter, v.verse + d) <= rank(r.to.chapter, r.to.verse));
const written = (v) => v.lines.map((l) => l.replace(/-$/, "")).join(" / ");

/** The verse itself: { id, chapter, verse, says, lines }, or null. verse("2.47") or verse(2, 47). */
export const verse = async (chapter, n) => { const [c, v] = n === undefined ? digits(String(chapter)).split(/[.:]/) : [chapter, n], hit = (await load()).list.find((q) => q.chapter === +c && q.verse === +v); return hit ? { id: hit.id, chapter: hit.chapter, verse: hit.verse, says: hit.says, lines: [...hit.lines] } : null; };
/** Where some words of the Gita stand: { id, text, like, exact }, or null when they are not from there. Devanagari, or Latin letters. */
export const findVerse = async (text) => { const book = await load(), t = String(text).replace(SPEAKER, ""), hit = exact(book, t, 9)[0]; if (hit) return { id: hit[0].id, text: written(hit[0]), like: 1, exact: true }; if (!/[\u0905-\u0939]/.test(t) || bare(t).length < 9) return null; const near = nearest(book, t); return near && near.like >= 0.72 ? { id: near.verse.id, text: near.text, like: +near.like.toFixed(2), exact: false } : null; };

/** Every text of a film that a viewer sees or hears, by shot: { shot, key, text }. */
const textsOf = (film) => {
  const out = [], walk = (v, shot, key) => { if (typeof v === "string") { if (/[\p{L}\p{N}]/u.test(v)) out.push({ shot, key, text: v }); } else if (v && typeof v === "object") for (const q of Object.values(v)) walk(q, shot, key); };
  walk(film.title, -1, "title"); walk(film.open?.words, 0, "open"); for (const l of linesIn(film)) walk(l.say, l.shot, l.key); film.shots.forEach((s, i) => { walk(s.scene?.options, i, `shot ${i + 1}`); walk(s.elements, i, `shot ${i + 1}`); }); walk(film.end, film.shots.length - 1, "film"); return out;
};

/**
 * Compare a film with the Gita: [{ key, shot, text, from, to }]. key is "line 7", "title", "open", "shot 3" or "film". from and to are there when code alone can put it right.
 * It finds words that are not those of the verse, a number that belongs to another verse, and a number that does not exist. A translation cannot be checked in this way.
 */
export const verseFaults = async (recipe) => {
  const film = normalise(recipe).film, texts = textsOf(film), every = texts.map((v) => v.text).join("\n"), gita = named.test(every); if (!gita && !texts.some((v) => pieces(v.text).some(sanskrit))) return [];
  const book = await load(), out = [], quotes = [], refs = [], add = (v, text, from, to) => { if (!out.some((q) => q.key === v.key && q.text === text)) out.push({ key: v.key, shot: Math.max(0, v.shot) + 1, text, ...(from && { from, to }) }); }, foreign = (q) => texts.some((v) => v.shot === q.shot && v.text !== q.text && OTHERS.test(v.text)) || OTHERS.test(q.text.replace(q.part, ""));
  for (const v of texts) for (const part of pieces(v.text)) { if (!/[\u0905-\u0939]/.test(part) && !(gita && /[a-z]/i.test(part))) continue; const hits = exact(book, part); if (hits.length) { quotes.push({ ...v, part, hits }); continue; } if (/[\u0905-\u0939]/.test(part) && bare(part).length >= 9) quotes.push({ ...v, part, hits: [] }); }
  const known = new Set(quotes.filter((q) => q.hits.length || sanskrit(q.part)).map((q) => q.shot));
  for (const v of texts) { for (const r of versesNamed(v.text, { alone: gita && known.has(v.shot), near: gita })) { const last = book.GITA[r.chapter - 1]?.length, end = book.GITA[r.to.chapter - 1]?.length, near = quotes.filter((q) => q.shot === v.shot && q.hits.length === 1 && q.hits[0].length === 1), is = near[0]?.hits[0][0], fix = near.length === 1 && NUMBER.test(r.text) && r.to.verse === r.verse ? [r.text, r.text.replace(NUMBER, (_, a, mid) => `${show(String(is.chapter), a)}${mid}${show(String(is.verse), a)}`)] : []; if (!last) add(v, `"${r.text}" does not exist. The Gita has 18 chapters.`, ...fix); else if (!r.verse || r.verse > last) add(v, `"${r.text}" does not exist. Chapter ${r.chapter} has ${last} verses.`, ...fix); else if (!end || !r.to.verse || r.to.verse > end || rank(r.to.chapter, r.to.verse) < rank(r.chapter, r.verse)) add(v, `"${r.text}" does not exist: its end is wrong.`); else refs.push({ ...v, ...r }); } for (const m of digits(v.text).matchAll(LONE)) if (+m[1] < 1 || +m[1] > 18) add(v, `"${m[0].trim()}" does not exist. The Gita has 18 chapters.`); }
  const ids = new Set(refs.map((r) => `${r.chapter}.${r.verse}`)), found = new Set(quotes.filter((q) => q.hits.length).map((q) => q.hits[0][0].id)); /* A film with one verse may show its number in another shot. */ const one = ids.size === 1 && found.size === 1 ? refs[0] : null;
  for (const q of quotes) {
    const here = refs.filter((r) => r.shot === q.shot), mine = here.length ? here : one ? [one] : [];
    if (q.hits.length) { if (!mine.length || q.hits.some((run) => mine.some((r) => run.some((v) => inside(r, v))))) continue; const v = q.hits[0][0], r = mine[0], range = r.to.verse !== r.verse || r.to.chapter !== r.chapter; add(r, `"${q.part}" is verse ${v.id} of the Gita, not ${r.chapter}.${r.verse}.`, ...(mine.length === 1 && !range && q.hits.length === 1 && q.hits[0].length === 1 ? [r.text, r.text.replace(NUMBER, (_, a, mid) => `${show(String(v.chapter), a)}${mid}${show(String(v.verse), a)}`)] : [])); continue; }
    if (!here[0] && foreign(q)) continue; const near = nearest(book, q.part), like = near?.like || 0, hindi = HINDI.test(q.part), right = here[0] && !hindi && nearest(book, q.part, (v) => here.some((r) => inside(r, v)));
    // The verse that is named wins over one that is only a little closer.
    const best = right && right.like >= Math.max(0.6, like - 0.12) ? right : like >= 0.75 ? near : null, weak = !best && right?.like >= 0.45 ? right : null;
    if (best && (gita || sanskrit(q.part))) add(q, `"${q.part}" is not how verse ${best.verse.id} of the Gita is written. It says: "${best.text}".`, q.part, best.text);
    else if (weak) add(q, `"${q.part}" is not how verse ${weak.verse.id} of the Gita is written. The verse says: "${written(weak.verse)}".`);
    else if (here[0] && sanskrit(q.part)) { const v = book.list.find((w) => inside(here[0], w)); add(q, `"${q.part}" is not in the Gita. Verse ${v.id} says: "${written(v)}".`); }
  }
  return out;
};

/** Put right what code can put right: { film, notes, changes, faults }. film is the same object when nothing changed. A quote gets its true words, and a true quote gets its true number. Nothing else is touched. */
export const mendVerses = async (recipe) => {
  let film = recipe; const notes = [], changes = []; for (let n = 0; n < 3; n++) {
    const wrong = (await verseFaults(film)).filter((v) => v.from && v.from !== v.to && !changes.some((c) => c.from === v.from)); if (!wrong.length) break; if (film === recipe) film = structuredClone(recipe);
    for (const { from, to, shot, key } of wrong) { const put = (v) => (typeof v === "string" ? v.split(from).join(to) : Array.isArray(v) ? v.map(put) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, put(q)])) : v), s = film.shots[shot - 1], was = JSON.stringify(film); if (key === "title") film.title = put(film.title); else { if (key === "open") film.open = put(film.open); if (s) film.shots[shot - 1] = put(s); if (film.end) film.end = put(film.end); } if (JSON.stringify(film) !== was) { changes.push({ from, to }); notes.push(`Gita: "${from}" is now "${to}"`); } }
  }
  return { film, notes, changes, faults: await verseFaults(film) };
};

/** The true words of every verse that a request names, for the question to the model. "" when it names none. */
export const verseText = async (text) => { const near = named.test(text), refs = versesNamed(text, { near }); if (!refs.length) return ""; const { list } = await load(), hits = refs.flatMap((r) => list.filter((v) => inside({ ...r, ...(v.chapter === 13 && { to: r.to }) }, v))).slice(0, 12); return hits.length ? `THE VERSE. These are the true words. Copy them letter by letter when you show or say the verse, whole or in part, and give its number. Never write a verse from memory.\n${[...new Set(hits)].map((v) => `Bhagavad Gita ${v.id}: ${v.says ? `${v.says} / ` : ""}${written(v)}`).join("\n")}` : ""; };
