// The craft of a film has one home: the questions to the model and the skills say the same.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { join } from "node:path";
import { root } from "../browser.mjs"; import { system } from "../director.js"; import { CRAFT, MOMENTS, craftPage, craftRules, say } from "../film-craft.js";

test("every rule of the page is in the question to the director too, word for word", () => {
  const page = readFileSync(join(root, "../film-craft/references/craft.md"), "utf8"); assert.equal(page, craftPage());
  for (const full of [false, true]) for (const c of CRAFT) for (const id of Object.keys(c.says)) assert.ok(system({ full }).includes(`\n${say(c.id, id, { full })}\n`), `${c.id}.${id}`); assert.ok(!page.includes("{held}") && !system().includes("{held}"));
});
test("the director has no second copy of a rule", () => { const code = readFileSync(join(root, "director.js"), "utf8"); for (const c of CRAFT) for (const v of Object.values(c.says)) assert.ok(!code.includes(v.slice(0, 40)), v.slice(0, 40)); });
test("each craft is complete, and can be asked for alone", () => {
  for (const c of CRAFT) { for (const k of ["label", "asks", "weak", "strong", "test", "never"]) assert.ok(c[k]?.length > 3, `${c.id} ${k}`); assert.ok(c.does.length >= 3 && c.does.every((d) => !/[.]$/.test(d)), c.id); } assert.ok(MOMENTS.every((m) => Object.values(m).every(Boolean)));
  const two = craftRules(["camera", "light"]); assert.match(two, /^CAMERA: /); assert.match(two, /\n\nLIGHT AND COLOUR: /); assert.ok(!two.includes("STORY") && two.length < 3000); assert.throws(() => say("camera", "nothing"), /no rule camera.nothing/);
});
