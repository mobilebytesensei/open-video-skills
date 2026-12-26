// The Bhagavad Gita: its text, wrong quotes and wrong numbers: node --test tests/verses.test.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { dirname, join } from "node:path"; import { fileURLToPath } from "node:url";
import { GITA, READINGS } from "../verses-gita.js"; import { findVerse, mendVerses, verse, verseFaults, verseText, versesNamed } from "../verses.js"; import { create } from "../writer.js";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), json = (f) => JSON.parse(readFileSync(join(root, f), "utf8")), films = json("templates.json"), kinds = json("kinds.json");
const KARMA = "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन", film = (line, place, more = {}) => ({ title: "x", language: "hi", shots: [{ seconds: 6, caption: more.caption || "", cast: [], elements: [{ kind: "card", text: line }, { kind: "sign", text: place }] }, ...(more.shots || [])] }), said = async (...a) => (await verseFaults(film(...a))).map((v) => v.text).join("\n");

test("the text has every verse, and only Sanskrit letters", () => {
  assert.deepEqual(GITA.map((c) => c.length), [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78]);
  for (const [i, c] of GITA.entries()) for (const [j, v] of c.entries()) assert.match(v, /^[\u0901-\u0963 /-]+$/u, `${i + 1}.${j + 1}`.replace("ॐ", "")); for (const [id, [from]] of Object.entries(READINGS)) { const [c, v] = id.split("."); assert.ok(GITA[c - 1][v - 1].includes(from), id); }
});
test("a verse is found by its number and by its words", async () => {
  assert.deepEqual((await verse("२.४७")).lines[0], KARMA); assert.equal((await verse(4, 1)).says, "श्रीभगवानुवाच"); assert.equal(await verse(2, 73), null); assert.equal(await verse("x"), null);
  for (const [words, id] of [[KARMA, "2.47"], ["कर्मण्ये वाधिकारस्ते मा फलेषु कदाचन।", "2.47"], ["karmanye vadhikaraste ma phaleshu kadachana", "2.47"], ["yadā yadā hi dharmasya glānir bhavati bhārata", "4.7"], ["अहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः", "18.66"], ["श्रीभगवानुवाच कालोऽस्मि लोकक्षयकृत्प्रवृद्धो", "11.32"]]) { const v = await findVerse(words); assert.deepEqual([v?.id, v?.exact], [id, true], words); }
  const near = await findVerse("कर्मण्येवाधिकारस्ते मा फलेषु कदापि"); assert.deepEqual([near.id, near.exact, near.text], ["2.47", false, KARMA]); assert.equal(await findVerse("रीना ने परीक्षा दी, कॉपी जमा की"), null); assert.equal(await findVerse("a cat sat on the mat and looked at the moon"), null);
});
test("a number is read in the ways that people write it", () => {
  const at = (s, o) => versesNamed(s, o).map((v) => `${v.chapter}.${v.verse}${v.to.verse === v.verse && v.to.chapter === v.chapter ? "" : `-${v.to.chapter}.${v.to.verse}`}`).join(" ");
  for (const [s, id] of [["Bhagavad Gita 2.47", "2.47"], ["भगवद्गीता २.४७", "2.47"], ["Gita 2:47", "2.47"], ["Bhagavad-gītā, chapter 2, verse 47", "2.47"], ["गीता, अध्याय 2, श्लोक 47", "2.47"], ["गीता के अध्याय 2 का श्लोक 47", "2.47"], ["Gita 4.7-8", "4.7-4.8"], ["Gita 1.14 to 1.16", "1.14-1.16"], ["Chapter 2, verse 47 of the Gita", "2.47"]]) assert.equal(at(s), id, s);
  for (const s of ["at 2.47 in the afternoon", "अष्टावक्र गीता 1.2", "Uddhava Gita 3.4", "John, chapter 3, verse 16", "The Gita has 700 verses"]) assert.equal(at(s), "", s);
});
test("right quotes pass, in every usual form", async () => {
  for (const [line, place] of [[KARMA, "Bhagavad Gita 2.47"], [`${KARMA}।`, "भगवद्गीता २.४७"], ["इदं शरीरं कौन्तेय क्षेत्रमित्यभिधीयते", "Gita 13.1"], ["इदं शरीरं कौन्तेय क्षेत्रमित्यभिधीयते", "Gita 13.2"], ["यदा यदा हि धर्मस्य ग्लानिर्भवति भारत। परित्राणाय साधूनां विनाशाय च दुष्कृताम्", "Gita 4.7-8"], ["न जायते म्रियते वा विपश्चिन्", "Katha Upanishad 1.2.18"], ["काम पर तेरा अधिकार है, फल पर कभी नहीं", "गीता 2.47"], ["You have a right to the work, and never to its fruits", "Gita 2.47"]]) assert.equal(await said(line, place), "", `${line} ${place}`);
  for (const t of films) assert.deepEqual(await verseFaults(t.film), [], t.id);
});
test("a wrong quote and a wrong number are found, and put right in code", async () => {
  assert.match(await said(KARMA, "भगवद्गीता २.४८"), /is verse 2\.47 of the Gita, not 2\.48/); assert.match(await said("कर्मण्येवाधिकारस्ते मा फलेषु कदापि", "Gita 2.47"), /not how verse 2\.47/); assert.match(await said("वसुधैव कुटुम्बकम् उदारचरितानाम्", "Gita 2.47"), /is not in the Gita/); assert.match(await said("फल", "Gita 2.73"), /does not exist\. Chapter 2 has 72/); assert.match(await said("कर्म", "गीता अध्याय 19"), /18 chapters/); assert.match(await said("इदं शरीरं कौन्तेय क्षेत्रमित्यभिधीयते", "Gita 13.4"), /13\.2/); assert.match(await said("Karmanye vadhikaraste ma phaleshu kadachana", "Gita 3.41"), /2\.47/);
  assert.match(await said(KARMA, "", { shots: [{ seconds: 4, caption: "यह गीता 2.46 है", cast: [] }] }), /not 2\.46/);
  const both = film("कर्मण्येवाधिकारस्ते मा फलेषु कदापि", "भगवद्गीता २.४८"), was = structuredClone(both), done = await mendVerses(both); assert.deepEqual(both, was); assert.deepEqual(done.film.shots[0].elements.map((e) => e.text), [KARMA, "भगवद्गीता २.४७"]); assert.deepEqual(done.faults, []); assert.equal(done.notes.length, 2); const good = film(KARMA, "Gita 2.47"); assert.equal((await mendVerses(good)).film, good);
});
test("one changed letter is found in every verse, and so is a wrong number", async () => {
  for (const [i, c] of GITA.entries()) for (const [j, v] of c.entries()) if (j % 6 === 0) { const line = v.split("/").find((l) => !/वाच$/.test(l)).replace(/-$/, ""), at = [...line].findIndex((q) => /[ािीुूेो]/.test(q)), bad = [...line].map((q, k) => (k === at ? (q === "े" ? "ा" : "े") : q)).join(""); assert.notEqual(await said(bad, `Gita ${i + 1}.${j + 1}`), "", bad); assert.notEqual(await said(line, `Gita ${i + 1}.${j + 4 > c.length ? j - 2 : j + 4}`), "", line); }
});
test("create() gives the model the true verse, and corrects its slip without another question", async () => {
  assert.match(await verseText("A reel on Gita 2.47"), /Copy them letter by letter[\s\S]*कर्मण्येवाधिकारस्ते/); assert.equal(await verseText("A reel on rain"), "");
  // A film written whole.
  const shot = (caption, more = {}) => ({ seconds: 5, world: "temple", light: "morning", caption, cast: [{ who: "grandpa", x: 50, action: "idle" }], ...more }), asked = [], card = (text) => ({ kind: "card", text });
  const whole = await create({ prompt: "गीता 2.47 पर एक रील", template: "ek-shlok-ek-baat", story: false }, { ask: async (q) => { asked.push(q); return { title: "फल की चिंता", language: "hi", shots: [shot("कॉपी जमा हुई, और मीरा *हँसी* क्यों?"), shot("एक पुरानी पंक्ति याद आई।", { elements: [card("कर्मण्येवाधिकारस्ते मा फलेषु कदापि"), card("गीता 2.48")] }), shot("काम उसका था।"), shot("नतीजा कल आएगा।"), shot("आज उसने अगली किताब खोल ली।")], facts: [] }; }, films, kinds, skills: {}, tries: 0 });
  assert.match(asked[0].system + asked[0].prompt, /THE VERSE\. These are the true words/); const text = JSON.stringify(whole.film); assert.ok(text.includes(KARMA) && text.includes("गीता 2.47") && !text.includes("कदापि") && !text.includes("2.48"), text.slice(0, 900)); assert.equal(whole.notes.filter((n) => /^Gita: /.test(n)).length, 2); assert.ok(!whole.problems.some((v) => /Gita/.test(v.text)));
  // A template with fields. The words of the person stay, and the person is told.
  const t = films.find((q) => q.id === "explain-scam-hi"), write = (more, input) => create({ prompt: "गीता की एक पंक्ति", template: t.id, story: false, ...input }, { ask: async (q) => ({ title: "नया नाम", words: { ...Object.fromEntries(t.inputs.map((i) => [i.key, `दीया ${i.key.length}`])), ...more }, hooks: [], facts: [] }), films, kinds, skills: {}, tries: 0 }), wrong = "कर्मण्येवाधिकारस्ते मा फलेषु कदापि";
  const made = await write({ say1: wrong, sign1: "गीता 2.48" }); assert.deepEqual([made.words.say1, made.words.sign1], [KARMA, "गीता 2.47"]);
  const mine = await write({ sign1: "गीता 2.47" }, { words: { say1: wrong } }); assert.equal(mine.words.say1, wrong); assert.ok(mine.problems.some((v) => /not how verse 2\.47/.test(v.text)));
});
