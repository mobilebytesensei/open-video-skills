// A person's own things in any film: characters, a presenter, pictures and a logo. fill() and applyChange() use it, so a template, a story and a script take the same choices.
import { idOf } from "./design.js"; import { leadOf, recast } from "./choose.js"; import { TELLING } from "./voices.js"; import { LAUNCH } from "./launch.js";
/** An address that a picture may have. */
export const SRC = /^(https?:|data:image\/|blob:|\.{0,2}\/)/;
/** The most pictures that one film takes. */
export const MOST_PICTURES = 12;
const list = (v) => (Array.isArray(v) ? v : v ? [v] : []), src = (v) => { const s = typeof v === "string" ? v : v?.src; return typeof s === "string" && SRC.test(s) ? s : ""; };
/** The photo cards of a documentary board. */
const cardsOf = (s) => (s.scene?.draw === "board" && Array.isArray(s.scene.options?.cards) ? s.scene.options.cards.filter((v) => v?.kind === "photo") : []);
/** The place that a launch scene has for a picture: "good" (the product), "screen" (a screenshot) or "" (none, or it is filled). */
const slotOf = (s) => { const slot = LAUNCH[s.scene?.draw]?.slot; return slot && slot !== "logo" && !src(s.scene.options?.src) ? slot : ""; };
const putSlot = (s, picture, near) => { s.scene = { ...s.scene, options: { ...s.scene.options, src: picture, ...(near !== undefined && LAUNCH[s.scene.draw]?.slot === "screen" && { near }) } }; };
/** scenes, below, is the list of drawn scenes with a plain background, where a picture can lie under the words. */
/** Whether a film has somebody who presents it, so that a presenter can be chosen. */
export const presents = (film) => TELLING[film.style]?.mode === "host";
/**
 * How a shot can show a picture: "slot" (a frame that is there already), "item" (beside the people) or "backdrop" (behind them, or under the words). "" when it cannot.
 * An item needs a quiet shot: no other information, no caption box at the top, no speech bubbles and no big words.
 */
const roomIn = (film, s, i, scenes) => {
  if ((s.elements || []).some((v) => v.kind === "picture" && !src(v)) || cardsOf(s).some((v) => !src(v)) || slotOf(s)) return "slot"; if (s.scene?.draw) return scenes[s.scene.draw] && !src(s.set?.picture) ? "backdrop" : "";
  if (src(s.set?.picture)) return ""; const spoken = film.closed && film.closed !== "none", boxed = !spoken && s.caption && film.captions !== "none", bubbles = !spoken && ((s.talk || []).length || (s.cast || []).some((a) => a.say)), big = !i && film.open?.words; return (s.cast || []).length && !(s.elements || []).length && !boxed && !bubbles && !big ? "item" : "backdrop";
};
/** How many pictures of their own a person can put into a film. */
export const picturesIn = (film, scenes) => Math.min(MOST_PICTURES, film.shots.filter((s, i) => roomIn(film, s, i, scenes)).length);
const put = (s, use, picture, near) => {
  if (use === "slot" && slotOf(s)) { putSlot(s, picture, near); return; }
  if (use === "slot") { const card = cardsOf(s).find((v) => !src(v)), frame = (s.elements || []).find((v) => v.kind === "picture" && !src(v)); (frame || card).src = picture; return; }
  if (use === "backdrop") { s.set = { ...s.set, picture }; return; } s.elements = [...(s.elements || []), { kind: "picture", src: picture, style: "own-free", place: "clear", at: 0.3 }];
};
/** Put pictures into the shots where they fit, in their order and spread over the film. A picture is an address, or { src, use: "backdrop" | "item", shot, near }. near is for a screenshot in a launch: 0 goes close to its top, 1 to its bottom. It changes the film, and gives notes about pictures that found no place. */
export const placePictures = (film, pictures, scenes) => {
  const kinds = film.shots.map(slotOf), notes = [], given = list(pictures), good = given.filter((v, i) => src(v) || (notes.push(`change: picture ${i + 1} has no address that can be opened, so it was not used`), false)).slice(0, MOST_PICTURES), used = new Set(), free = []; if (given.length > MOST_PICTURES) notes.push(`change: only the first ${MOST_PICTURES} pictures are used`);
  for (const v of good) { const n = Math.round(+v.shot) - 1; if (!film.shots[n] || used.has(n)) { if (v.shot) notes.push(`change: shot ${v.shot} ${film.shots[n] ? "has a picture already" : "is not there"}, so its picture was put into another one`); free.push(v); continue; } const s = film.shots[n], room = roomIn(film, s, n, scenes); if (!room) { notes.push(`change: shot ${n + 1} has no room for a picture, so it was put into another one`); free.push(v); continue; } used.add(n); put(s, room === "slot" || s.scene?.draw ? room : ["item", "backdrop"].includes(v.use) ? v.use : room, src(v), v.near); }
  const rooms = film.shots.map((s, i) => ({ i, room: used.has(i) ? "" : roomIn(film, s, i, scenes) })).filter((v) => v.room), first = (v) => kinds.indexOf(kinds[v.i]) === v.i || !kinds[v.i] ? 0 : 1, slots = rooms.filter((v) => v.room === "slot").sort((a, b) => first(a) - first(b) || a.i - b.i), rest = rooms.filter((v) => v.room !== "slot"), later = rest.filter((v) => v.i), pool = later.length >= free.length - slots.length ? later : rest, need = Math.max(0, free.length - slots.length), spread = need >= pool.length ? pool : Array.from({ length: need }, (_, n) => pool[Math.floor(((n + 0.5) * pool.length) / need)]), spots = [...slots.slice(0, free.length), ...spread].sort((a, b) => a.i - b.i);
  free.forEach((v, n) => { const spot = spots[n]; if (!spot) return; const s = film.shots[spot.i]; put(s, spot.room === "slot" || s.scene?.draw ? spot.room : ["item", "backdrop"].includes(v.use) ? v.use : spot.room, src(v), v.near); }); if (free.length > spots.length) notes.push(`change: ${free.length - spots.length} of ${good.length} pictures found no shot with room`);
  film.shots.forEach((s, i) => { if (!slotOf(s)) return; const same = film.shots.filter((v, n) => kinds[n] === kinds[i] && src(v.scene.options?.src)), before = film.shots.slice(0, i).filter((v) => same.includes(v)).pop() || same[0]; if (before) putSlot(s, before.scene.options.src); }); // One photo of a product is the product in every shot.
  return notes;
};
/** Put a logo into a corner of every shot, and into a launch scene that shows the name, inside the part that no app covers. logo is an address, or { src, corner }. */
export const placeLogo = (film, logo) => { const picture = src(logo); if (!picture) return ["change: the logo has no address that can be opened, so it was not used"]; const corner = logo.corner || (film.brand?.corner && film.brand.corner !== "none" ? film.brand.corner : "top-right"); film.brand = { ...film.brand, logo: picture, corner, clear: true }; for (const s of film.shots) if (LAUNCH[s.scene?.draw]?.slot === "logo" && !src(s.scene.options?.src)) putSlot(s, picture); else if (s.scene?.draw === "action" && !s.scene.options?.kind && !src(s.scene.options?.src)) s.scene = { ...s.scene, options: { ...s.scene.options, logo: picture } }; return []; };
/** The colour of a brand in every scene of a launch film: buttons, lights, prices and numbers. Other films keep the colours of their design. */
export const placeAccent = (film, colour) => { if (!/^#[0-9a-f]{6}$/i.test(colour || "") || !film.shots.some((s) => LAUNCH[s.scene?.draw])) return; for (const s of film.shots) if (s.scene?.options?.design) s.scene = { ...s.scene, options: { ...s.scene.options, accent: colour } }; };
/** Give a film to another presenter. Whoever presented it leaves, and the words stay the same. */
export const placeHost = (film, who) => { if (!presents(film)) return [`change: the presenter "${who}" was not used, because nobody presents this film`]; const old = leadOf(film) || "star"; if (old !== who) { recast(film, { [old]: who }); film.host = who; } return []; };
/** A person's own characters, with names that a recipe can use: { asha: design }. */
export const ownOf = (own) => Object.fromEntries(Object.entries(own && typeof own === "object" ? own : {}).map(([k, v]) => [idOf(k), v]).filter(([k, v]) => k && v && typeof v === "object"));
/** The choices without the pictures themselves, for the short note about where a film came from. */
export const brief = (change) => Object.fromEntries(Object.entries(change).filter(([k, v]) => k !== "coverage" || v !== "auto").map(([k, v]) => [k, k === "own" ? Object.keys(v || {}).join("+") : k === "pictures" ? list(v).length : k === "logo" ? "own" : v]));
