// How an application takes a new release by itself: see "Take new releases by itself" in HOST.md. Plain data in, plain data out, so it runs in a page, on a server and in adopt.mjs.
import { newer } from "./version.js";
/** Everything that a template or a choice can ask of an application. An application lists what it can do, and gets only what fits. New entries may be added, and none is taken away. */
export const NEEDS = {
  "play:browser": "Plays with open()", "play:studio": "Made by a program outside the browser, so open() cannot play it", webgl: "Draws with WebGL. A computer without a graphics card needs about a second for each picture", silent: "Nobody speaks in it, so there are no lines to voice",
  "input:text": "A field for a few words", "input:longtext": "A field for a longer text", "input:number": "A field for a number", "input:character": "A picker of characters", "input:world": "A picker of places", "input:prop": "A picker of props", "input:colour": "A colour, as #rrggbb", "input:voice": "A picker of voices", "input:language": "A picker of languages", "input:choice": "One of the options that are given", "input:picture": "A picture of the person's own",
  "control:one": "Pick one of the options", "control:roles": "Pick one of the options for each role", "control:fields": "Fill in fields", "control:text": "Write a text", "control:colour": "Pick a colour", "control:picture": "Upload one picture, such as a logo", "control:pictures": "Upload some pictures, up to the number in `most`",
};
const uniq = (l) => [...new Set(l)], rowsOf = (v) => Array.isArray(v) && v.length > 0 && v.every((r) => r && typeof r === "object" && typeof r.id === "string"), byId = (l) => new Map((l || []).map((r) => [r.id, r]));
/** The lists of a catalogue that hold parts: { list: rows }. */
const lists = (c) => Object.fromEntries(Object.entries(c).filter(([, v]) => rowsOf(v)));
/**
 * The catalogue for one application. can is what it can do: ["play:browser", "input:text", "control:one" ...], ids from `needs` in catalogue.json.
 * It gives { catalogue, hidden }. Use that catalogue for steps() and for every list. hidden is [{ list, id, needs }]: what was left out, and what is missing for it.
 * Something that asks for a thing this application has never heard of is left out too, so a new release is safe before its code knows the new thing.
 */
export const offered = (catalogue, can) => {
  const known = new Set(can), missing = (needs) => (needs || []).filter((n) => !known.has(n)), hidden = [], keep = (list, id, needs) => { const gone = missing(needs); if (gone.length) hidden.push({ list, id, needs: gone }); return !gone.length; };
  // Any other part can ask for something too, such as a style that needs WebGL. It is left out of its list, and of the styles of each template and engine.
  const parts = Object.fromEntries(Object.entries(lists(catalogue)).filter(([list, rows]) => !["templates", "ways", "names"].includes(list) && rows.some((r) => r.needs)).map(([list, rows]) => [list, rows.filter((r) => keep(list, r.id, r.needs))])), styles = parts.styles && new Set(parts.styles.map((s) => s.id)), drawn = (o) => (styles ? { ...o, styles: o.styles.filter((v) => styles.has(v)), ...(o.best && { best: o.best.filter((v) => styles.has(v)) }) } : o);
  // A template that was made in a style asks for what that style needs: its preview shows the style, and a flat film is not what was picked.
  const own = byId(catalogue.styles), left = catalogue.templates.filter((t) => keep("templates", t.id, uniq([...(t.needs || []), ...(own.get(t.defaults?.style)?.needs || [])]))), ids = new Set(left.map((t) => t.id)), only = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, id]) => ids.has(id))), templates = left.map((t) => ({ ...drawn(t), versions: only(t.versions) }));
  const control = new Map(catalogue.names.map((n) => [n.id, n.control])), asks = (s) => (control.get(s.id) ? [`control:${control.get(s.id)}`] : []), ways = catalogue.ways.filter((w) => keep("ways", w.id, w.steps.filter((s) => s.needed).flatMap(asks))).map((w) => ({ ...w, steps: w.steps.filter((s) => keep("steps", s.id, asks(s))) }));
  const kinds = (parts.kinds || catalogue.kinds).map((k) => ({ ...k, templates: templates.filter((t) => t.kind === k.id).length, also: templates.filter((t) => t.also.includes(k.id)).length })).filter((k) => k.templates + k.also > 0), starters = (parts.starters || catalogue.starters || []).map((s) => ({ ...s, templates: only(s.templates), languages: s.languages.filter((v) => ids.has(s.templates[v])) })).filter((s) => s.languages.length);
  return { catalogue: { ...catalogue, ...parts, engines: (parts.engines || catalogue.engines).map(drawn), templates, ways, kinds, starters }, hidden: hidden.filter((h, i) => hidden.findIndex((q) => q.list === h.list && q.id === h.id) === i) };
};
const kindOf = (v) => (v === null ? "null" : Array.isArray(v) ? "list" : typeof v);
/** Fields that rows had and do not have now, or that changed from one kind of value to another. always: the field was in every row before, so it has to be in every row now. */
const lostFields = (before, now, at, out) => {
  const objects = (l) => l.filter((v) => kindOf(v) === "object"), a = objects(before), b = objects(now); if (!a.length || !b.length) return;
  for (const key of uniq(a.flatMap(Object.keys))) { const x = a.filter((v) => key in v).map((v) => v[key]), y = b.filter((v) => key in v).map((v) => v[key]), where = `${at}.${key}`; if (!y.length) { out.push(`${where} is gone`); continue; } if (x.length === a.length && y.length < b.length) out.push(`${where} was always there, and ${b.length - y.length} have none now`); const had = new Set(x.map(kindOf)), odd = uniq(y.map(kindOf)).filter((k) => !had.has(k)); if (odd.length) { out.push(`${where} was a ${[...had].join(" or ")}, and is a ${odd.join(" or ")} now`); continue; } lostFields(x, y, where, out); lostFields(x.filter(Array.isArray).flat(), y.filter(Array.isArray).flat(), `${where}[]`, out); }
};
/** Does everything that was there still say the same? A new field, and a list of names that grew, do not count as a change. */
const same = (a, b) => (kindOf(a) !== kindOf(b) ? false : Array.isArray(a) ? (a.length > 0 && [...a, ...b].every((v) => typeof v === "string") ? a.every((v) => b.includes(v)) : a.length === b.length && a.every((v, i) => same(v, b[i]))) : kindOf(a) === "object" ? Object.keys(a).every((k) => k in b && same(a[k], b[k])) : a === b), COUNTS = ["templates", "also", "since", "versions", "best", "suits"], plain = (r) => Object.fromEntries(Object.entries(r).filter(([k]) => !COUNTS.includes(k)));
/** What an older release promised and the next one does not keep. now and next are the catalogue.json of both. Empty is good. */
export const broken = (now, next) => {
  const out = [], retired = next.retired || {}, old = lists(now), fresh = lists(next); if (now.schema !== next.schema) out.push(`schema was ${now.schema}, and is ${next.schema} now`);
  for (const key of Object.keys(now)) if (!(key in next)) out.push(`${key} is gone`); for (const key of Object.keys(now.files || {})) if (!next.files?.[key]) out.push(`files.${key} is gone`);
  for (const [list, rows] of Object.entries(old)) { if (!fresh[list]) { if (list in next) out.push(`${list} is empty`); continue; } const ids = byId(fresh[list]); for (const r of rows) if (!ids.has(r.id) && !Object.values(retired).some((o) => o[r.id] && ids.has(o[r.id]))) out.push(`${list}: ${r.id} is gone, and nothing takes its place`); lostFields(rows, fresh[list], list, out); }
  const templates = byId(next.templates); for (const t of now.templates) { const n = templates.get(t.id); if (!n) continue; const keys = n.inputs.map((i) => i.key); for (const i of t.inputs) if (!keys.includes(i.key)) out.push(`templates: ${t.id} has no input ${i.key} any more, so saved words are lost`); for (const need of t.needs ? n.needs || [] : []) if (!t.needs.includes(need)) out.push(`templates: ${t.id} needs ${need} now`); }
  const ways = byId(next.ways); for (const w of now.ways || []) for (const s of w.steps) if (ways.has(w.id) && !ways.get(w.id).steps.some((q) => q.id === s.id)) out.push(`ways: ${w.id} has no step ${s.id} any more`); for (const n of Object.keys(now.needs || {})) if (!next.needs?.[n]) out.push(`needs: ${n} is gone`); return out;
};
/**
 * May an application move from release now to release next without a person? now and next are the catalogue.json of both, and can is what the application can do.
 *   ok        true: switch. false: stay, and `reasons` says why
 *   added     { list: [ids] }: new parts, for a "New" mark or a message
 *   changed   { list: [ids] }: parts that were there and look or read differently
 *   hidden    what this application cannot offer yet, from offered()
 */
export const adopt = (now, next, can) => {
  const first = (c) => +c.release.split(".")[0], reasons = [], a = lists(now), b = lists(next), pick = (test) => Object.fromEntries(Object.entries(b).map(([list, rows]) => [list, rows.filter((r) => test(r, byId(a[list]).get(r.id))).map((r) => r.id)]).filter(([, l]) => l.length));
  if (!newer(next.release, now.release)) reasons.push(`${next.release} is not newer than ${now.release}`); if (first(now) !== first(next)) reasons.push(`the first number changed, so a person has to read CHANGELOG.md`); reasons.push(...broken(now, next));
  const mine = can ? offered(next, can) : { catalogue: next, hidden: [] }; if (!mine.catalogue.templates.length || !mine.catalogue.ways.length) reasons.push("nothing in it fits what this application can do");
  return { ok: !reasons.length, from: now.release, to: next.release, reasons, added: pick((r, old) => !old), changed: pick((r, old) => old && !same(plain(old), plain(r))), hidden: mine.hidden, templates: mine.catalogue.templates.length };
};
