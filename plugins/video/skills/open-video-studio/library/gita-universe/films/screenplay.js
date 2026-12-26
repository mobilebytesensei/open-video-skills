// Makes a 3D film from a screenplay of this folder, with the people and the places of the Gita. The drawn films use the same screenplays.
//   import { filmOf } from "./screenplay.js"; export const film = filmOf(text);   people and voices come from render.mjs
import { ANIMALS, castOf } from "../cast.js"; import { placeOf } from "../places.js"; import { DECK } from "../things.js"; import { direct, read } from "/studio/kit/director.js";
const ROOMS = { "hastinapura-court": "hall", "royal-chamber": "hall", "dice-hall": "hall", indraprastha: "hall", "indra-heaven": "hall", "mathura-prison": "cave", "sage-cave": "cave", "war-camp": "night", "gita-cosmos": "cave" };
/** A drawn card (a verse, a family tree, the two sides) has no picture here. Its words stay: the one who says them on the card says them in the scene, or the narrator does. */
const ABSENT = ["ganesha"]; // he has no 3D figure yet: his scene plays without him
export const plain = (text) => {
  let here = new Set(); return text.split("\n").map((l) => {
    const s = l.trim(); if (s.startsWith("==")) here = new Set(); if (s.startsWith("@")) for (const q of s.slice(1).split(",")) { const id = q.trim().split(/\s+/)[0]; if (id.startsWith("-")) here.delete(id.slice(1)); else here.add(id); }
    if (s.startsWith("@") && ABSENT.some((id) => s.includes(id))) return `@ ${s.slice(1).split(",").filter((q) => !ABSENT.includes(q.trim().split(/\s+/)[0])).join(",")}`; if (!s.startsWith("*")) return l; const card = JSON.parse(s.slice(s.indexOf("{"))), words = card.caption; if (!words) return ""; return card.by && here.has(card.by) ? `${card.by} (tender): ${words}` : `~ ${words}`;
  }).join("\n");
};
/** Lamps, fires and thrones belong to the room. */
const asPlace = (list) => { const o = { fires: [], things: [] }; for (const q of list) { const x = (q.x - 50) / 50 * 2, z = q.how.includes("front") ? 0.9 : q.how.includes("back") ? -2.4 : -0.7; if (["campfire", "fire-altar"].includes(q.is)) o.fires.push([x, 0.05, z - 0.6, 3]); else if (q.is === "diya") o.fires.push([x, 0.02, z, 1.6]); else if (q.is === "throne") o.things.push(["throne", x, 0, z - 0.6]); } return o; };
/** On the chariot everybody stands on its floor and close together. The chariot looks to the left: Krishna in front, Arjuna behind him. */
const ride = (scene) => {
  const near = (p) => [Math.max(-0.62, Math.min(0.62, p[0] * 0.72 + 0.02)), Math.max(-0.2, Math.min(0.2, p[1]))]; for (const a of Object.values(scene.actors)) { for (const m of a.moves) { if (m.place) m.place = near(m.place); if (m.go) m.go = near(m.go); } a.moves[0].lift = DECK; }
  scene.things.push({ is: "gita-chariot", place: [0.05, 0, 0], turn: [0, -Math.PI / 2, 0], at: 0 }); for (const s of scene.shots) for (const k of ["from", "to", "look"]) if (s[k]) s[k] = [s[k][0], s[k][1] + DECK, s[k][2]];
};
/** The chariot is seen whole in turn from low beside the horses, from high above the field, and from the side. */
const VIEWS = (tall) => [{ from: [-7.4, 1.0, 5.4], to: [-6.9, 1.25, 5.1], look: [-1.6, tall ? 2.5 : 2.2, 0], lens: tall ? 60 : 40 }, { from: [11.6, 4.7, 7.2], to: [10.2, 4.1, 6.4], look: [-3.2, 1.4, -1.8], lens: tall ? 40 : 34 }, null];
let seen = 0; const whole = (scene, tall) => { scene.shots = scene.shots.map((s) => { if (!["wide", "full"].includes(s.size)) return s; const v = VIEWS(tall)[seen++ % 3]; return v ? { at: s.at, ...v } : s; }); };
/** Whoever sinks down lets go of the bow. On the chariot the camera sees it fall. */
const LOW = ["knees", "fall", "lie", "ground"], drop = (scene, deck) => {
  for (const q of scene.things.filter((o) => o.is === "bow" && o.of)) {
    const a = scene.actors[q.of], m = a?.moves.find((o) => LOW.includes(o.stand) && o.at > q.at + 0.3), p = a?.moves.find((o) => o.place)?.place; if (!m || !p) continue;
    const at = m.at + 0.1, floor = deck ? DECK : 0, x = p[0] - (deck ? 0.62 : -0.1), z = p[1] + (deck ? 0.22 : 0.4); q.until = at; scene.things.push({ is: "falling-bow", place: [x, floor, z], at, high: 1.05 }); if (!deck) continue;
    const view = { from: [x + 0.5, floor + 2.0, 1.5], to: [x + 0.42, floor + 1.75, 1.3], look: [x + 0.02, floor + 0.1, z - 0.1], lens: 38 }, i = scene.shots.findLastIndex((o) => o.at <= at), old = scene.shots[i], next = scene.shots[i + 1]?.at ?? scene.seconds, back = at + 1.5, late = old.at < at - 0.7;
    scene.shots.splice(late ? i + 1 : i, late ? 0 : 1, { at: late ? +(at - 0.05).toFixed(3) : old.at, ...view }, ...(next - back > 1 ? [{ ...old, at: +back.toFixed(3) }] : []));
  }
};
export const filmOf = (text, more = {}) => ({ people, voices }) => {
  seen = 0; const play = read(plain(text)), cast = castOf(people), all = {}, places = {}; for (const id of play.people) all[id] = cast(id);
  const film = direct(play, { voices, large: (id) => ({ elephant: 2, horse: 0.6 })[ANIMALS[id]?.beast] || 0, room: ROOMS, place: (s, n, things) => { const own = asPlace(things), key = [s.place, s.time, s.air, JSON.stringify(own)].join(); void n; places[key] ||= placeOf(s.place, { time: s.time, ...(["fireflies", "petals", "leaves", "dust"].includes(s.air) && { air: s.air }), fires: own.fires, ...(own.things.length && { things: own.things }) }); return key; }, ...more });
  film.scenes.forEach((s, i) => { const deck = play.scenes[i].place === "gita-chariot-deck"; if (deck) { ride(s); whole(s, film.size[1] > film.size[0]); } drop(s, deck); }); return { ...film, cast: all, places, sa: 138.59, weights: { krishna: 0.6, bhishma: 0.75 } };
};
