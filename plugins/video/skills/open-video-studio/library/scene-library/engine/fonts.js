// The font library. Every font is free to use (Google Fonts, open licences) and is loaded only when a film needs it.
// id | family | weight | feeling | scripts it can write, besides Latin
export const FONTS = `
baloo|Baloo 2|800|friendly and round|hi
fredoka|Fredoka|700|soft and playful|he
nunito|Nunito|900|gentle|ru
bubblegum|Bubblegum Sans|400|sweet, for children|
sniglet|Sniglet|800|chubby and happy|
chewy|Chewy|400|chewy cartoon|
luckiest|Luckiest Guy|400|loud cartoon title|
lilita|Lilita One|400|bold and fun|
titan|Titan One|400|big and bouncy|
bangers|Bangers|400|comic book|
bungee|Bungee|400|street sign|
rowdies|Rowdies|700|cheeky|
poppins|Poppins|800|clean and modern|hi
montserrat|Montserrat|800|popular for Shorts|ru
inter|Inter|800|plain and clear|ru
dmsans|DM Sans|800|neat|
rubik|Rubik|800|strong and soft|ru he
space|Space Grotesk|700|tech start-up|
spartan|League Spartan|800|poster|
anton|Anton|400|tall and loud|
bebas|Bebas Neue|400|film poster|
oswald|Oswald|700|news headline|ru
barlow|Barlow Condensed|800|sport|
archivo|Archivo Black|400|heavy headline|
righteous|Righteous|400|retro sign|
marker|Permanent Marker|400|marker pen|
caveat|Caveat|700|quick handwriting|ru
patrick|Patrick Hand|400|neat handwriting|
gloria|Gloria Hallelujah|400|school notebook|
amatic|Amatic SC|700|thin and quirky|ru
pacifico|Pacifico|400|holiday script|
dancing|Dancing Script|700|wedding|
satisfy|Satisfy|400|soft script|
playfair|Playfair Display|800|elegant|ru
merriweather|Merriweather|900|storybook|ru
lora|Lora|700|warm book|ru
cinzel|Cinzel|800|old and royal|
special|Special Elite|400|typewriter mystery|
courier|Courier Prime|700|screenplay|
creepster|Creepster|400|horror fun|
nosifer|Nosifer|400|dripping horror|
orbitron|Orbitron|800|space|
audiowide|Audiowide|400|robot|
pressstart|Press Start 2P|400|old video game|ru
vt323|VT323|400|old computer|
shrikhand|Shrikhand|400|bold and festive|gu
mukta|Mukta|800|clear Hindi|hi
hind|Hind|700|news in Hindi|hi
khand|Khand|700|tall Hindi headline|hi
teko|Teko|700|sport in Hindi|hi
kalam|Kalam|700|Hindi handwriting|hi
tillana|Tillana|800|festive Hindi|hi
yatra|Yatra One|400|painted Hindi sign|hi
rozha|Rozha One|400|grand Hindi title|hi
modak|Modak|400|very chubby Hindi|hi
laila|Laila|700|soft Hindi story|hi`.trim().split("\n").map((l) => { const [id, family, weight, feeling, scripts] = l.split("|"); return { id, family, weight: +weight, feeling, scripts: scripts ? scripts.split(" ") : [] }; });
const byId = new Map(FONTS.map((f) => [f.id, f]));
// A font with the same feeling for each script that the chosen font cannot write: [test, code, family, weight, name of the part to download, range]
const SCRIPTS = [[/[\u0900-\u097f]/, "hi", "Baloo 2", 800, "devanagari", "U+0900-097F,U+1CD0-1CFF,U+A8E0-A8FF"], [/[\u0980-\u09ff]/, "bn", "Baloo Da 2", 800, "bengali", "U+0980-09FF"], [/[\u0a00-\u0a7f]/, "pa", "Baloo Paaji 2", 800, "gurmukhi", "U+0A00-0A7F"], [/[\u0a80-\u0aff]/, "gu", "Baloo Bhai 2", 800, "gujarati", "U+0A80-0AFF"], [/[\u0b00-\u0b7f]/, "or", "Baloo Bhaina 2", 800, "oriya", "U+0B00-0B7F"], [/[\u0b80-\u0bff]/, "ta", "Baloo Thambi 2", 800, "tamil", "U+0B80-0BFF"], [/[\u0c00-\u0c7f]/, "te", "Baloo Tammudu 2", 800, "telugu", "U+0C00-0C7F"], [/[\u0c80-\u0cff]/, "kn", "Baloo Tamma 2", 800, "kannada", "U+0C80-0CFF"], [/[\u0d00-\u0d7f]/, "ml", "Baloo Chettan 2", 800, "malayalam", "U+0D00-0D7F"], [/[\u0600-\u06ff]/, "ar", "Baloo Bhaijaan 2", 800, "arabic", "U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF"], [/[\u0400-\u04ff]/, "ru", "Rubik", 800, "cyrillic", "U+0400-04FF"], [/[\u0590-\u05ff]/, "he", "Rubik", 800, "hebrew", "U+0590-05FF"], [/[\u0370-\u03ff]/, "el", "Noto Sans", 800, "greek", "U+0370-03FF"], [/[\u0e00-\u0e7f]/, "th", "Kanit", 800, "thai", "U+0E00-0E7F"], [/[\uac00-\ud7af]/, "ko", "Jua", 400, "", ""], [/[\u3040-\u30ff]/, "ja", "M PLUS Rounded 1c", 800, "", ""], [/[\u4e00-\u9fff]/, "cmn", "Noto Sans SC", 800, "", ""]];
const OPEN = { bold: "baloo", clean: "poppins", bubble: "baloo", neon: "righteous", storybook: "baloo" };
/** All the words that a film shows. */
export const wordsOf = (film) => film.shots.flatMap((s) => [s.caption, ...s.cast.flatMap((a) => [a.say]), ...s.talk.map((l) => l.say)]).join(" ");
export const fontOf = (film) => byId.get(film.font) || byId.get(OPEN[film.captions]) || FONTS[0];
/** The fonts a film needs: the chosen one, and one for each other script in its words. `part` and `range` are for downloads. */
export const fontsFor = (film) => { const text = wordsOf(film), main = fontOf(film), need = [{ family: main.family, weight: main.weight, part: "latin", range: "U+0000-02FF,U+2000-206F,U+20A0-20CF,U+2122", text }]; for (const [test, code, family, weight, part, range] of SCRIPTS) if (test.test(text)) need.push(main.scripts.includes(code) ? { family: main.family, weight: main.weight, part, range, text } : { family, weight, part, range, text }); return need; };
const every = (v) => (typeof v === "string" ? `${v} ` : v && typeof v === "object" ? Object.values(v).map(every).join("") : ""), SERIF = { family: "Playfair Display", weight: 700, part: "latin", range: "U+0000-02FF,U+2000-206F,U+20A0-20CF,U+2122", text: "Aa" };
/** The fonts for all words of a film, those on cards and in drawn scenes too. */
export const allFontsFor = (film) => { const words = film.shots.map((s) => every([s.elements, s.scene?.options, s.set?.sign])).concat(film.title, film.open?.words, film.brand?.end, film.brand?.name).join(" "); return [...fontsFor({ ...film, shots: [{ caption: `${wordsOf(film)} ${words}`, cast: [], talk: [] }] }), ...(film.shots.some((s) => s.scene?.draw) ? [SERIF] : [])]; };
/** Where a release keeps the file of a font. */
export const fontFile = (f) => `fonts/${f.family.toLowerCase().replace(/ /g, "-")}-${f.part}-${f.weight}-normal.woff2`;
/** Every font file of a release: each font with each script it can write, and one more font for each other script. */
export const everyFont = () => { const part = (code) => SCRIPTS.find((v) => v[1] === code), list = [...FONTS.flatMap((f) => [{ family: f.family, weight: f.weight, part: "latin", range: SERIF.range }, ...f.scripts.map(part).filter((v) => v?.[4]).map((v) => ({ family: f.family, weight: f.weight, part: v[4], range: v[5] }))]), SERIF, ...SCRIPTS.filter((v) => v[4]).map(([, , family, weight, p, range]) => ({ family, weight, part: p, range }))]; return [...new Map(list.map(({ family, weight, part: p, range }) => [fontFile({ family, weight, part: p }), { family, weight, part: p, range }])).values()]; };
/** The words "family, family" for a canvas, best first. */
export const stackOf = (film) => { const list = [...new Set(["Scene", ...allFontsFor(film).filter((f) => f !== SERIF).map((f) => f.family), "Baloo 2"])]; return `${list.map((f) => `"${f}"`).join(", ")}, "Noto Sans Devanagari", "Kohinoor Devanagari", "Nirmala UI", "Noto Sans", "Hiragino Sans", "Noto Sans CJK SC", system-ui, sans-serif`; };
const asked = new Set();
const kept = new Map();
/** Load fonts from the files of a release. A missing file is an error. */
const loadOwn = (list, assets) => Promise.all(list.map((f) => { if (!f.part) throw new Error(`No font file for the letters of "${f.text.trim().slice(0, 30)}" is in the release: ${f.family}`); const url = `${assets}${fontFile(f)}`; if (!kept.has(url)) kept.set(url, (async () => { const face = new FontFace(f.family, `url("${url}")`, { weight: String(f.weight), unicodeRange: f.range }); try { await face.load(); } catch { kept.delete(url); throw new Error(`This font is missing: ${url}`); } document.fonts.add(face); })()); return kept.get(url); }));
/** Load fonts from Google Fonts into the page. It never fails: without them, the film uses the computer's own fonts. With assets, it loads them from there, and a missing one is an error. */
export const loadFonts = async (list, wait = 4000, { assets } = {}) => {
  if (typeof document === "undefined") return; if (assets !== undefined) return void (await loadOwn(list, assets)); const link = (f) => { const href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.family).replace(/%20/g, "+")}:wght@${f.weight}&display=swap`; if (asked.has(href)) return; asked.add(href); return new Promise((done) => { const e = Object.assign(document.createElement("link"), { rel: "stylesheet", href }); e.onload = e.onerror = done; document.head.append(e); }); };
  await Promise.race([(async () => { await Promise.all(list.map(link)); await Promise.all(list.map((f) => document.fonts.load(`${f.weight} 40px "${f.family}"`, f.text || "Aa"))); })().catch(() => {}), new Promise((done) => setTimeout(done, wait))]);
};
