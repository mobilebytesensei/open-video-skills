#!/usr/bin/env node
// The list of open questions of a channel, a series or a universe: check it, ask what an episode has to do, or draw it. Needs only Node.
import { readFileSync, writeFileSync } from "node:fs";
import { LEVELS, KIND_HOOKS, hookFaults, kindRules } from "../../scene-library/hook-rules.js";
import { chapterPlan, chapterText, kindFaults, watchCheck } from "../../scene-library/watch.js";
import { carried, checkHooks, levelRules, normaliseHooks, openHooks } from "../../scene-library/hook-engine.js";

const HELP = `node hooks.mjs check hooks.json            what is broken
node hooks.mjs carry hooks.json [episode]  what an episode answers, opens and keeps open
node hooks.mjs map hooks.json map.html     every question as a picture. --secret leaves the answers out
node hooks.mjs rules [level ...]           the rules: ${LEVELS.map((l) => l.id).join(", ")}
node hooks.mjs open launch                 ways to open a kind of film: ${KIND_HOOKS.flatMap((m) => m.kinds).join(", ")}
node hooks.mjs line "First line" --kind launch   what is clearly wrong with a first line
node hooks.mjs plan 900                    the chapters of a film of so many seconds
node hooks.mjs watch film.json [--kind launch]   where nothing new happens, and what this kind of film must not say`;
const [command, ...rest] = process.argv.slice(2), secret = rest.includes("--secret"), at = rest.indexOf("--kind"), kind = at < 0 ? "" : rest[at + 1] || "", args = rest.filter((v, i) => v !== "--secret" && (at < 0 || (i !== at && i !== at + 1)));
const stop = (why) => { console.error(why); process.exit(1); };
const load = (file) => { if (!file) stop(HELP); try { return JSON.parse(readFileSync(file, "utf8")); } catch (e) { return stop(`${file} cannot be read: ${e.message}`); } };
const safe = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const COLOURS = { universe: "#6d4bd1", channel: "#0f8a83", series: "#c2410c", character: "#b83280", episode: "#2563a8" };

/** One row for each question, one column for each episode. */
export const map = (hooks, { answers = true } = {}) => {
  const h = normaliseHooks(hooks), last = Math.max(h.total, h.episode, ...h.items.flatMap((v) => [v.from, +v.due || 0]), 1), order = Object.keys(COLOURS), items = [...h.items].sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level) || a.from - b.from);
  const name = (v) => LEVELS.find((l) => l.id === v.level).label, end = (v) => Math.min(last, v.closed || +v.due || last);
  const rows = items.map((v) => `<tr><th scope="row"><b style="color:${COLOURS[v.level]}">${name(v)}${v.who ? `, ${safe(v.who)}` : ""}</b><span>${safe(v.asks)}</span></th>${Array.from({ length: v.from - 1 }, () => "<td></td>").join("")}<td class="bar" colspan="${end(v) - v.from + 1}"><div style="background:${COLOURS[v.level]}" class="${v.due === "every" ? "every" : ""}"><span>${safe(v.hook)}</span>${answers && v.answer ? `<small>${v.closed ? "Answered: " : "Answer: "}${safe(v.answer)}</small>` : ""}</div></td>${Array.from({ length: last - end(v) }, () => "<td></td>").join("")}</tr>`).join("\n");
  return `<!DOCTYPE html>
<html lang="${safe(h.language || "en")}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Open questions</title>
<style>:root{color-scheme:light}body{margin:0;padding:32px;background:#fbf8f2;color:#2a2622;font:15px/1.45 system-ui,"Noto Sans Devanagari",sans-serif}h1{font-size:24px;margin:0 0 4px}p{margin:0 0 20px;color:#6b635a;max-width:70ch}div.wide{overflow-x:auto}table{border-collapse:collapse;table-layout:fixed;width:100%;min-width:${300 + last * 110}px}col.first{width:300px}thead th{font-weight:600;color:#6b635a;padding:6px;text-align:center;border-bottom:1px solid #ddd3c5}th[scope=row]{text-align:left;font-weight:400;padding:8px 14px 8px 0;vertical-align:middle}th b,th span{display:block}td{border-left:1px solid #ece4d8;padding:5px 3px;vertical-align:middle}.bar div{color:#fff;border-radius:8px;padding:8px 10px;overflow-wrap:anywhere}.bar span,.bar small{display:block}.bar small{margin-top:3px;font-size:13px}.every{border:2px dashed #fff}tr+tr{border-top:1px solid #ece4d8}</style>
<h1>${safe(h.premise || "Open questions")}</h1><p>Each bar is a question that the viewer carries. It begins in the episode that opens it, and ends in the one that answers it.</p>
<div class="wide"><table><colgroup><col class="first">${"<col>".repeat(last)}</colgroup><thead><tr><th></th>${Array.from({ length: last }, (_, i) => `<th scope="col">${i + 1}</th>`).join("")}</tr></thead><tbody>
${rows}
</tbody></table></div></html>
`;
};

if (command === "check") {
  const hooks = load(args[0]), wrong = checkHooks(hooks); for (const v of wrong) console.log(`- ${v.text}`);
  console.log(wrong.length ? `${wrong.length} to repair.` : `Nothing is broken in ${hooks.items?.length || 0} hooks. Whether they are good, you have to judge.`); process.exitCode = wrong.length ? 1 : 0;
} else if (command === "carry") {
  const hooks = load(args[0]), n = args[1] === undefined ? undefined : +args[1]; if (n !== undefined && !(Number.isInteger(n) && n > 0)) stop("The episode is a number from 1 up.");
  console.log(carried(hooks, n) || `No question is open in episode ${openHooks(hooks, n).episode}.`);
} else if (command === "map") {
  const page = map(load(args[0]), { answers: !secret }), out = args[1] || "hooks.html"; writeFileSync(out, page); console.log(`Saved ${out}${secret ? "" : ". It holds the answers, so keep it private"}`);
} else if (command === "rules") {
  const wrong = args.filter((v) => !LEVELS.some((l) => l.id === v)); if (wrong.length) stop(`No level "${wrong[0]}". Levels: ${LEVELS.map((l) => l.id).join(", ")}`); console.log(levelRules(args.length ? args : undefined));
} else if (command === "open") { console.log(kindRules(args[0] || "") || `No rules of its own for "${args[0] || ""}". The general rules hold: references/first-three-seconds.md`);
} else if (command === "line") { const wrong = hookFaults(args[0] || "", { kind, language: /[\u0900-\u097f]/.test(args[0] || "") ? "hi" : "en" }); console.log(wrong.length ? wrong.map((v) => `- ${v}`).join("\n") : "Nothing is clearly wrong. Whether it is good, you have to judge."); process.exitCode = wrong.length ? 1 : 0;
} else if (command === "plan") { if (!(+args[0] > 0)) stop("Say how many seconds: node hooks.mjs plan 900"); console.log(chapterText(chapterPlan(+args[0])) || "A film this short is one chapter: one question, and its answer.");
} else if (command === "watch") {
  const film = load(args[0]), seen = watchCheck(film.film || film), wrong = [...seen.faults, ...kindFaults(film.film || film, { kind })]; for (const v of wrong) console.log(`- ${v.key}: ${v.text}`);
  console.log(`${Math.round(seen.seconds)} seconds, ${seen.chapters.length} chapters, ${seen.news.length} new things. The longest wait is ${seen.still.seconds} seconds, from ${seen.still.from} to ${seen.still.to}.${wrong.length ? "" : " Nothing is clearly wrong."}`); process.exitCode = wrong.length ? 1 : 0;
} else console.log(HELP);
