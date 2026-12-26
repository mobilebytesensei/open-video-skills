// The release of the library, and what a recipe needs to move to it. build.mjs checks that package.json says the same.
export const RELEASE = "2.39.0", RECIPE = 2;
/** From this release on, the Sheru family has solid bodies in the 3D styles. A film that was made before it keeps the older ones. */
export const SOLID_SHERU = "2.36.0";
/** From this release on, angry speakers are steady in close shots of the 3D styles. A film that was made before it keeps its shake. */
export const STEADY_3D = "2.39.0";
/** From this release on, a saved film in a 3D material is printed the fast way by itself. Empty: every film is printed the careful way, because the fast way still draws rough edges on faces that are close. */
export const FAST_PRINT = "";
/** From this release on, the sky of a film's own place is dark at night, whatever its colour by day. A film that was made before it keeps the pale one. */
export const DARK_NIGHT = "2.39.0";
/** From this release on, a tall animal of the film's own keeps its head in a close shot of somebody beside it. A film that was made before it keeps its picture. */
export const TALL_HEADS = "2.39.0";
/** Old names that still work. A part that gets a better name keeps its old one here for ever: { kind: { old: "new" } }. */
export const ALIASES = { worlds: {}, characters: {}, props: {}, actions: {}, effects: {}, cameras: {}, looks: {}, music: {}, sounds: {} };
const swap = (kind, v) => ALIASES[kind][v] || v;
const copy = (v) => JSON.parse(JSON.stringify(v));
/** Bring a saved recipe up to this release. It never changes the recipe that you give it. */
export const migrate = (input) => {
  const f = input && typeof input === "object" ? copy(input) : {}; if (Array.isArray(f.shots)) for (const s of f.shots) { if (!s || typeof s !== "object") continue; s.world = swap("worlds", s.world); s.effect = swap("effects", s.effect); s.camera = swap("cameras", s.camera); for (const a of Array.isArray(s.cast) ? s.cast : []) if (a && typeof a === "object") { a.who = swap("characters", a.who); a.action = swap("actions", a.action); if (a.then) a.then = swap("actions", a.then); } for (const p of Array.isArray(s.props) ? s.props : []) if (p && typeof p === "object") p.what = swap("props", p.what); if (Array.isArray(s.sounds)) s.sounds = s.sounds.map((v) => swap("sounds", v)); }
  if (f.look) f.look = swap("looks", f.look); if (f.music) f.music = swap("music", f.music); f.version = RECIPE; return f; // recipes without a version are from before 2.0.0, and every field they use still works
};
/** Is release a newer than release b? */
export const newer = (a, b) => { const [x, y] = [a, b].map((v) => String(v || "0").split(".").map(Number)); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
/** A short code for a recipe. It changes when anything that is drawn or said changes. */
export const codeOf = (recipe) => { const { made, meta, ...rest } = recipe || {}, text = JSON.stringify(rest); void made; void meta; let a = 0x811c9dc5, b = 0x1000193; for (let i = 0; i < text.length; i++) { a = Math.imul(a ^ text.charCodeAt(i), 0x01000193); b = Math.imul(b + text.charCodeAt(i), 0x5bd1e995) ^ (b >>> 13); } return ((a >>> 0).toString(36) + (b >>> 0).toString(36)).slice(0, 12); };
