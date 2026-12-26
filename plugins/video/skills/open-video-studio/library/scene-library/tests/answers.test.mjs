// Finished results that are used again: a film in another language, kept answers, and many films in batches.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { join } from "node:path";
import { root } from "../browser.mjs"; import { castVoices, createFilm, fill, normalise } from "../engine/index.js"; import { keyOf, keepAnswers, together } from "../answers.js"; import { inLanguage, languageQuestion } from "../language.js"; import { lettersOf } from "../questions.js"; import { openTemplate } from "../writer.js";
const films = JSON.parse(readFileSync(join(root, "templates.json"), "utf8")).filter((t) => t.film?.shots), of = (id) => normalise(fill(films.find((t) => t.id === id))).film;
/** The fields in a question, and an answer in made-up words. */
const again = (q) => (q.prompt.includes("Write only these fields again:") ? [...q.prompt.split("Write only these fields again:")[1].matchAll(/^- (\w+):/gm)].map((r) => r[1]) : null);
const rows = (q) => [...q.prompt.split("<film>")[1].split("</film>")[0].matchAll(/^(\w+)(?:, most \d+)? \([^\n]*?\): (.*)$/gm)].filter((r) => !again(q) || again(q).includes(r[1])).map((r) => [r[1], r[2]]);
const say = (word) => async (q) => Object.fromEntries(rows(q).map(([k, v]) => [k, v.replace(/(?<!\[)[\p{L}\p{M}]+/gu, (w) => word.slice(0, Math.max(2, Math.min(word.length, w.length))))]));
/** Everything of a film but its words. */
const pictures = (film) => film.shots.map((s) => ({ ...s, caption: "", scene: s.scene?.draw, elements: s.elements.map((e) => e.kind), set: "", talk: s.talk.map((l) => ({ ...l, say: "" })), cast: s.cast.map((a) => ({ ...a, say: "" })) }));

test("every template goes into another language with the same pictures, and no word is left behind", async () => {
  for (const t of films) {
    const film = normalise(fill(t)).film, hindi = /[\u0900-\u097f]/.test(JSON.stringify(film.shots)), made = await inLanguage(film, hindi ? "en" : "hi", { ask: async (q) => ({ words: Object.entries(await say(hindi ? "words" : "कखगघच")(q)).map(([key, text]) => ({ key, text })) }), tries: 0 }); assert.deepEqual(pictures(made.film), pictures(film), t.id); assert.equal(made.calls, 1);
    const seen = JSON.stringify(made.film.shots.map((s) => [s.caption, s.talk.map((l) => l.say), s.cast.map((a) => a.say), s.elements.map((e) => [e.text, e.items]), s.scene?.options?.title, s.scene?.options?.headline])); assert.ok(!(hindi ? /[\u0904-\u0963\u0966-\u097f]{2}/ : /[a-z]{4} [a-z]{4}/).test(seen), `${t.id}: ${seen.match(hindi ? /.{0,30}[\u0904-\u0963\u0966-\u097f]{2}.{0,30}/ : /.{0,30}[a-z]{4} [a-z]{4}.{0,30}/)?.[0]}`);
  }
});
test("mistakes are sent back once, and only those fields", async () => {
  const film = of("quiz-odd-one-out-hi"), asked = [], good = say("words"), made = await inLanguage(film, "English", { ask: async (q) => { asked.push(q); const a = await good(q); if (asked.length === 1) { a.fixed2 = ""; a.fixed3 = "x".repeat(90); a.fixed5 += " 7"; } return a; } });
  assert.equal(made.calls, 2); assert.deepEqual([...new Set(again(asked[1]))], ["fixed2", "fixed3", "fixed5"]); assert.deepEqual(made.problems, []); assert.equal(made.language, "en-us"); assert.equal(made.film.language, "en-us"); assert.ok(castVoices(made.film).every((l) => l.language.startsWith("en"))); assert.ok(createFilm(made.film).settings.seconds > 10);
  const bad = await inLanguage(film, "en", { ask: async (q) => ({ ...(await good(q)), fixed2: "" }) }); assert.ok(bad.problems.some((p) => p.key === "fixed2")); await assert.rejects(inLanguage(film, "en", { ask: async () => ({}) }), (e) => e.code === "no-words");
  const lazy = await inLanguage(of("brave-mouse"), "es", { tries: 0, ask: async (q) => Object.fromEntries(rows(q)) }); assert.ok(lazy.problems.some((p) => /still in the old language/.test(p.text)));
});
test("a voice stays only when it speaks the language, and names stay the same", async () => {
  const film = { ...of("sheru-episode-1"), narrator: "hf_beta" }, seen = [], made = await inLanguage(film, "en", { names: { शेरू: "Sheru" }, ask: async (q) => { seen.push(q); return say("words")(q); } }); assert.equal(made.film.narrator, "auto"); assert.match(seen[0].prompt, /शेरू = Sheru/); assert.equal((await inLanguage(film, "mr", { ask: say("कखग") })).film.narrator, "hf_beta");
  assert.ok(lettersOf(languageQuestion(film, "en")).sent < 5000);
});
test("a short word with vowel marks is a field too", () => { const t = openTemplate({ film: { shots: [{ caption: "", elements: [{ kind: "list", items: ["चाँद", "माँ"] }] }] }, inputs: [] }); assert.deepEqual(t.inputs.map((i) => i.value), ["चाँद", "माँ"]); });
test("the same question has the same key, and everything else another one", async () => {
  const q = { system: "a", prompt: "b", schema: { x: 1, y: 2 } }, key = await keyOf(q); assert.match(key, /^[0-9a-f]{32}$/); assert.equal(await keyOf({ schema: { y: 2, x: 1 }, prompt: "b", system: "a", task: "film" }), key); for (const other of [{ ...q, prompt: "c" }, { ...q, effort: "low" }, { ...q, schema: { x: 1 } }]) assert.notEqual(await keyOf(other), key); assert.notEqual(await keyOf(q, "small"), key);
});
test("choices are kept, films are not, and a broken answer is asked again", async () => {
  let n = 0; const store = new Map(), ask = keepAnswers(async (q) => { n++; return q.prompt === "broken" ? "{oh" : { n }; }, store), choose = { task: "choose", system: "", prompt: "a", schema: {} };
  const [a, b] = await Promise.all([ask(choose), ask(choose)]); assert.equal(n, 1); a.n = 99; assert.equal(b.n, 1); assert.equal((await ask(choose)).n, 1); assert.equal(store.size, 1);
  await ask({ ...choose, task: "film" }); await ask({ ...choose, task: "film" }); assert.equal(n, 3); await ask({ ...choose, prompt: "broken" }); await ask({ ...choose, prompt: "broken" }); assert.equal(n, 5); assert.equal(store.size, 1);
});
test("many films share their batches, and one that fails is alone", async () => {
  const film = of("brave-mouse"), rounds = [], sizes = [], made = await together([...["hi", "mr", "ne"].map((l) => (ask) => inLanguage(film, l, { ask })), async (ask) => { await ask({ prompt: "one" }); return ask({ prompt: "two" }); }, async (ask) => ask({ prompt: "bad" }), async () => "nothing to ask"], async (questions) => { sizes.push(questions.length); return Promise.all(questions.map((q) => (q.prompt === "bad" ? new Error("no") : q.task ? say("कखगघच")(q) : { got: q.prompt }))); }, { onRound: (r) => rounds.push(r.round) });
  assert.deepEqual(sizes, [5, 1]); assert.deepEqual(rounds, [1, 2]); assert.deepEqual(made.slice(0, 3).map((m) => m.value.language), ["hi", "mr", "ne"]); assert.deepEqual(made[3].value, { got: "two" }); assert.match(made[4].error.message, /no/); assert.equal(made[5].value, "nothing to ask"); assert.deepEqual(await together([], async () => []), []);
  const down = await together([(ask) => ask({ prompt: "a" })], async () => { throw new Error("offline"); }); assert.match(down[0].error.message, /offline/); const parts = []; await together([1, 2, 3].map((n) => (ask) => ask({ prompt: n })), async (q) => { parts.push(q.length); return q.map(() => ({})); }, { most: 2 }); assert.deepEqual(parts, [2, 1]);
});
