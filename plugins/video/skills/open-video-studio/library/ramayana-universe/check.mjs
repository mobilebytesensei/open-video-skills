#!/usr/bin/env node
// Checks the world without drawing: every person can be dressed, every place is there, and every screenplay becomes a whole film.
//   node check.mjs
import { readdirSync, readFileSync } from "node:fs"; import { dirname, join } from "node:path"; import { fileURLToPath } from "node:url";
import { ANIMALS, castOf, MORE } from "./cast.js"; import { direct, read } from "../cinema-studio/kit/director.js";
const here = dirname(fileURLToPath(import.meta.url)), json = (f) => JSON.parse(readFileSync(join(here, "references", f), "utf8")), people = json("characters.json"), places = json("places.json").places, bad = [], say = (m) => bad.push(m), cast = castOf(people);
// People: each has a body and is dressed; no name twice
const named = [...people.characters, ...MORE], ids = new Set(); for (const c of named) { if (ids.has(c.id)) say(`${c.id} is there twice`); ids.add(c.id); if (ANIMALS[c.id]) continue; for (const form of [undefined, ...Object.keys(c.forms || {})]) try { const f = cast(c.id, form); if (!f.beast && !f.wear?.low) say(`${c.id} ${form || ""} has no lower cloth`); if (!f.beast && f.body.male < 0.5 && !f.wear?.blouse) say(`${c.id} ${form || ""} has no blouse`); } catch (e) { say(`${c.id} ${form || ""}: ${e.message}`); } }
// Places: the text of places.js names every id
const text = readFileSync(join(here, "places.js"), "utf8"); for (const p of places) if (!text.includes(`${p.id}: {`) && !text.includes(`"${p.id}": `) && !text.includes(`${p.id}: palace`) && !new RegExp(`[{,] ${p.id} `).test(text)) say(`${p.id} is not built in places.js`);
const found = (id) => ids.has(id) || ANIMALS[id] || (id.startsWith("epic-") && found(id.slice(5))) || ids.has(id.replace(/-[a-z]+$/, "")) || ["queen-tara", "southern-ocean"].includes(id);
let films = 0, total = 0; for (const f of readdirSync(join(here, "films")).filter((q) => q.endsWith(".txt"))) {
  films++; try {
    const play = read(readFileSync(join(here, "films", f), "utf8")), film = direct(play), again = direct(read(readFileSync(join(here, "films", f), "utf8"))); for (const id of play.people) if (!found(id)) say(`${f}: nobody is called ${id}`); for (const s of play.scenes) if (!places.some((p) => p.id === s.place)) say(`${f}: there is no place ${s.place}`);
    if (JSON.stringify(film) !== JSON.stringify(again)) say(`${f}: two readings give two films`); for (const s of film.scenes) { total += s.seconds; s.shots.forEach((q, i) => { const end = s.shots[i + 1]?.at ?? s.seconds; if (!(end - q.at > 0.3)) say(`${f} ${s.name}: shot ${i} lasts ${(end - q.at).toFixed(2)} s`); if (q.of && !s.actors[q.of]) say(`${f} ${s.name}: shot ${i} looks at ${q.of}, who is not there`); }); for (const l of s.lines) if (l.at + l.seconds > s.seconds + 0.01) say(`${f} ${s.name}: ${l.id} is cut off`); }
  } catch (e) { say(`${f}: ${e.message}`); }
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); } console.log(`OK: ${ids.size} people, ${Object.keys(ANIMALS).length} animals and beings, ${places.length} places, ${films} screenplays of ${Math.round(total / 60)} minutes`);
