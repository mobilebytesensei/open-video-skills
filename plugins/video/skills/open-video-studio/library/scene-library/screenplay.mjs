#!/usr/bin/env node
// Make a recipe from a screenplay, and say how long it is and what to fix. How to write one is at the top of screenplay.js.
//   node screenplay.mjs film.txt film.json               then: node render.mjs film.json --voices
//   node screenplay.mjs film.txt film.json --reel        the same film upright, with quicker cuts, for the phone
//   node screenplay.mjs --names bow                      every name with "bow" in it: characters, places, things, actions, scenes, sounds
import { readFileSync, writeFileSync } from "node:fs";
import { ACTIONS, CAST } from "./engine/cast.js"; import { createFilm } from "./engine/film.js"; import { SCENES } from "./engine/packs.js"; import { SONGS, SOUNDS } from "./engine/sound.js"; import { EFFECTS, MOODS, PROPS, WORLDS } from "./engine/world.js"; import { measure, screenplay } from "./screenplay.js";
const [from, to, ...more] = process.argv.slice(2), all = [from, to, ...more];
if (from === "--names") { for (const [what, list] of Object.entries({ characters: Object.keys(CAST), places: Object.keys(WORLDS), lights: Object.keys(MOODS), effects: Object.keys(EFFECTS), things: PROPS, actions: Object.keys(ACTIONS), scenes: Object.keys(SCENES), sounds: Object.keys(SOUNDS), music: Object.keys(SONGS) })) { const found = list.filter((v) => !to || v.includes(to) || [CAST[v]?.tags, WORLDS[v]?.tags].flat().includes(to)); if (found.length) console.log(`${what}: ${found.join(", ")}`); } process.exit(0); }
if (!from || !to || to.startsWith("--")) { console.error("Use: node screenplay.mjs film.txt film.json [--reel]"); process.exit(1); }
const { recipe, notes } = screenplay(readFileSync(from, "utf8"), all.includes("--reel") ? { format: "vertical", coverage: "reel" } : {}), made = createFilm(recipe); writeFileSync(to, `${JSON.stringify(recipe, null, 1)}\n`);
for (const v of [...notes, ...made.notes]) console.log(`Fix: ${v}`); console.log(JSON.stringify(measure(made), null, 1)); if (notes.length) process.exitCode = 1;
