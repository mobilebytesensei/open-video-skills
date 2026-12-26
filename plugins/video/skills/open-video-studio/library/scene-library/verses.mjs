#!/usr/bin/env node
// The Bhagavad Gita from the command line: show a verse, find where some words stand, or check the quotes of a film. Needs only Node.
import { readFileSync, writeFileSync } from "node:fs";
import { findVerse, mendVerses, verse, verseFaults } from "./verses.js";

const HELP = `node verses.mjs show 2.47                     the verse in Sanskrit
node verses.mjs find "कर्मण्येवाधिकारस्ते"      where some words stand. Latin letters work too
node verses.mjs check film.json               wrong quotes and wrong numbers in a film
node verses.mjs mend film.json better.json    the same film with the true words and numbers`;
const stop = (why) => { console.error(why); process.exit(1); };
const load = (file) => { if (!file) stop(HELP); try { return JSON.parse(readFileSync(file, "utf8")); } catch (e) { return stop(`${file} cannot be read: ${e.message}`); } };
const [command, ...args] = process.argv.slice(2);

if (command === "show") {
  const v = args[0] && (await verse(args[0])); if (!v) stop(`There is no verse ${args[0] || ""} in the Gita. Write chapter and verse: 2.47`);
  console.log(`Bhagavad Gita ${v.id}\n${[v.says, ...v.lines].filter(Boolean).join("\n")}`);
} else if (command === "find") {
  const v = args[0] && (await findVerse(args[0])); if (!v) stop("These words are not in the Gita, or they are too few to say.");
  console.log(`${v.exact ? "Bhagavad Gita" : "Not letter by letter. The nearest is Bhagavad Gita"} ${v.id}\n${v.text}`); process.exitCode = v.exact ? 0 : 1;
} else if (command === "check") {
  const film = load(args[0]), wrong = await verseFaults(film.film || film); for (const v of wrong) console.log(`- ${v.key}: ${v.text}`);
  console.log(wrong.length ? `${wrong.length} to repair.` : "No wrong quote and no wrong number was found. Whether a translation is right, you have to judge."); process.exitCode = wrong.length ? 1 : 0;
} else if (command === "mend") {
  if (!args[1]) stop(HELP); const film = load(args[0]), done = await mendVerses(film.film || film); for (const n of done.notes) console.log(`- ${n}`); for (const v of done.faults) console.log(`- Still wrong, ${v.key}: ${v.text}`);
  writeFileSync(args[1], `${JSON.stringify(film.film ? { ...film, film: done.film } : done.film, null, 2)}\n`); console.log(`Saved ${args[1]}`); process.exitCode = done.faults.length ? 1 : 0;
} else console.log(HELP);
