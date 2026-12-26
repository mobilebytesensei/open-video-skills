// What is true for every question to the model: its name, the part of it that never changes, how large it is, and what it cost.
// A question is { task, system, prompt, schema } and maybe effort, size, shared and images. A host may ignore everything after schema.
//   task    what the question does, for a log: "choose", "words", "film", "shot", "script", "story", "viewers", "openings", "mend", "change", "language", "look", "series", "hooks", "character", "templates"
//   size    "small" for a simple choice. A small, cheap model may answer it, after you have tested that model
//   shared  how system begins, word for word the same in every question of this task. Let the model remember that part (prompt caching), and the rest of system apart from it. Without it, treat system as one piece

const walk = (v, visit) => { if (Array.isArray(v)) v.forEach((q) => walk(q, visit)); else if (v && typeof v === "object") { visit(v); Object.values(v).forEach((q) => walk(q, visit)); } };
/** The same schema, with each long list of names written only once. A list that is used in several places goes to $defs. The answers that fit stay exactly the same. It is not done for you, because not every model access knows $defs and $ref: call it in your own ask, after you tested that. */
export const once = (schema, least = 60) => {
  const count = new Map(), keyOf = (v) => (Array.isArray(v?.enum) ? JSON.stringify(v) : ""), defs = { ...schema.$defs }, names = new Map();
  walk(schema, (v) => { const key = keyOf(v); if (key.length >= least) count.set(key, (count.get(key) || 0) + 1); });
  const put = (v, name) => {
    const key = keyOf(v); if (count.get(key) > 1) { if (!names.has(key)) { let id = name, n = 2; while (defs[id]) id = `${name}${n++}`; defs[id] = v; names.set(key, id); } return { $ref: `#/$defs/${names.get(key)}` }; }
    if (Array.isArray(v)) return v.map((q) => put(q, name)); if (!v || typeof v !== "object") return v;
    return Object.fromEntries(Object.entries(v).map(([k, q]) => [k, put(q, ["items", "properties"].includes(k) ? name : k)]));
  };
  const { $defs, ...rest } = schema, out = put(rest, "names"); void $defs; return Object.keys(defs).length ? { ...out, $defs: defs } : out;
};

/** How hard a schema is for a model that promises to follow it. A model turns the schema into a grammar first, and refuses one that is too large. fields, lists and names count every use, because a grammar repeats them. */
export const sizeOf = (schema) => {
  const defs = schema?.$defs || {}, size = { letters: JSON.stringify(schema).length, fields: 0, lists: 0, names: 0, depth: 0, choices: 0 };
  const look = (v, depth) => {
    if (!v || typeof v !== "object") return; if (v.$ref) return look(defs[v.$ref.split("/").pop()], depth); if (v.enum) { size.lists++; size.names += v.enum.length; } if (Array.isArray(v.type) || v.anyOf) size.choices++; (v.anyOf || []).forEach((q) => look(q, depth));
    if (v.properties) { size.depth = Math.max(size.depth, depth + 1); for (const q of Object.values(v.properties)) { size.fields++; look(q, depth + 1); } } if (v.items) look(v.items, depth);
  };
  look(schema, 0); return size;
};
/** The largest schema that the library sends. Claude refused one with 167 fields and 65 lists as too complex. It publishes no number, so this one stays close to the plan of a story, which has 64 fields and is accepted. */
export const FITS = { letters: 14000, fields: 70, lists: 15, names: 800, depth: 3, choices: 0 };

const EMPTY = new Set(["", "none", "auto"]), nameKey = (v) => v.filter((q) => !EMPTY.has(q)).join("|"), loose = (v) => String(v).trim().toLowerCase().replace(/[\s_]+/g, "-");
/** One value of a line, in the form that the whole schema asks for. undefined when it cannot be read. */
const valueOf = (v, schema) => {
  const type = [schema.type].flat(), t = typeof v === "string" ? v.trim().replace(/^"([^"]*)"$/, "$1") : v;
  if (type.includes("null") && (t === null || /^(null|stay)$/i.test(t))) return null; if (type.includes("number")) { const n = parseFloat(t); return Number.isFinite(n) ? n : undefined; } if (type.includes("boolean")) return t === true || /^(true|yes|1)$/i.test(t);
  if (type.includes("array")) return (Array.isArray(t) ? t : String(t).split(/[;\n]/)).map((q) => valueOf(q, schema.items)).filter((q) => q !== undefined && q !== ""); if (schema.enum) return schema.enum.find((q) => q === t) ?? schema.enum.find((q) => loose(q) === loose(t)) ?? t; return t;
};
/** Read a line such as "at 1.5 | action wave | face happy". What does not begin with a field belongs to the value before it. */
const readLine = (line, schema) => {
  if (line && typeof line === "object") return line; const text = String(line ?? "").trim(); if (text.startsWith("{")) try { return JSON.parse(text); } catch { /* a line of text after all */ }
  const found = []; for (const bit of text.split("|")) { const [, key, rest] = bit.match(/^\s*"?([a-z]\w*)"?(?:[:=]\s*|\s+|$)([^]*)$/i) || [], name = key && Object.keys(schema.properties).find((k) => k.toLowerCase() === key.toLowerCase()); if (name && !found.some(([k]) => k === name)) found.push([name, rest]); else if (found.length) found.at(-1)[1] += `|${bit}`; }
  return Object.fromEntries(found.map(([k, v]) => [k, valueOf(v, schema.properties[k])]).filter(([, v]) => v !== undefined));
};
/**
 * The same question with a much smaller schema, for a model that refuses large ones. Details become lines of text, such as "at 1.5 | action wave", and long lists of names become plain text.
 * Gives { schema, notes, unfold }: put notes in the instructions, and give the answer to unfold, which returns it in the form of the whole schema. An answer that is in that form already stays as it is.
 *   lines  the fields that become lines: "shots.cuts" (one line for each) or "brand" (one line)
 *   more   fields that seldom matter, put together in one line called more: { "shots.cast": ["holds", "wears"] }
 *   how    false leaves out the words that explain a line, when the instructions have them already
 *   lists  names that belong together: { WORLDS: [...] }. A longer list than most becomes text. told are the lists that the instructions have already
 */
export const fold = (schema, { lines = [], more = {}, lists = {}, told = [], most = 12, how = true } = {}) => {
  const known = new Map(Object.entries(lists).map(([k, v]) => [nameKey(v), k])), used = new Set(), from = new Map(), notes = [], plain = { type: "string" };
  const list = (v) => { const id = known.get(nameKey(v)); if (!id) return ""; used.add(id); return [id, ...v.filter((q) => q && EMPTY.has(q) && !lists[id].includes(q))].join(" or "); };
  const kind = (v) => { const about = v.description ? `: ${v.description}` : "", type = [v.type].flat(); if (type.includes("array")) return `several, with ; between them${about}${v.items.enum ? ` ${kind(v.items)}` : ""}`; if (v.enum) { const id = list(v.enum); return `${id ? `from ${id}` : v.enum.filter(Boolean).join("/")}${about}`; } return `${type.includes("number") ? "number" : type.includes("boolean") ? "true/false" : "text"}${about}`; };
  const fields = (v) => Object.entries(v.properties).map(([k, q]) => `${k} (${kind(q)})`).join(", ");
  const small = (v, path) => {
    if (lines.includes(path)) { const each = v.type === "array"; notes.push(`- ${path}: ${each ? "a list with one line for each" : "one line"}${v.description ? `. ${v.description}` : ""}. ${fields(each ? v.items : v)}`); return each ? { type: "array", items: plain } : plain; }
    if (v.enum && v.enum.length > most) { const id = list(v.enum); if (id) from.set(id, [...(from.get(id) || []), path]); else notes.push(`- ${path}: one of ${v.enum.filter(Boolean).join(", ")}`); return plain; }
    if (v.type === "array") return { ...v, items: small(v.items, path) }; if (!v.properties) return v;
    const rest = (more[path] || []).filter((k) => v.properties[k]), late = (k) => (path && lines.includes(`${path}.${k}`) ? 1 : 0); // details come after what they belong to
    const out = Object.fromEntries(Object.entries(v.properties).filter(([k]) => !rest.includes(k)).sort(([a], [b]) => late(a) - late(b)).map(([k, q]) => [k, small(q, path ? `${path}.${k}` : k)]));
    if (rest.length) { out.more = plain; notes.push(`- ${path}.more: one line with what else matters, or "". ${fields({ properties: Object.fromEntries(rest.map((k) => [k, v.properties[k]])) })}`); }
    return { ...v, properties: out, required: Object.keys(out) };
  };
  const open = (a, v, path) => {
    if (a === undefined || a === null) return a; if (lines.includes(path)) { if (v.type !== "array") return readLine(Array.isArray(a) ? a[0] : a, v); if (typeof a === "object" && !Array.isArray(a)) return a; return (Array.isArray(a) ? a : String(a).split("\n")).map((q) => readLine(q, v.items)).filter((q) => q && Object.keys(q).length); }
    if (v.enum) return typeof a === "string" ? valueOf(a, v) : a; if (v.type === "array") return Array.isArray(a) ? a.map((q) => open(q, v.items, path)) : a; if (!v.properties || typeof a !== "object") return a;
    const { more: line, ...own } = a, whole = more[path] ? { ...readLine(line, v), ...own } : a; return Object.fromEntries(Object.entries(whole).map(([k, q]) => [k, v.properties[k] ? open(q, v.properties[k], path ? `${path}.${k}` : k) : q]));
  };
  const out = small(schema, ""), names = [...from].map(([id, paths]) => `- ${paths.join(", ")}: from ${id}`), extra = [...used].filter((k) => !told.includes(k)).map((k) => `${k}: ${lists[k].filter(Boolean).join(", ")}`);
  return { schema: out, unfold: (answer) => open(answer, schema, ""), notes: [how && `Some fields are lines of text. A line has only the fields that matter, each with its name, a space and its value, and " | " between them: "at 1.5 | action wave | face happy". A value that needs a space at its start or end has quotes: after " days". Leave out a field that would be empty. An empty list has no lines.`, ...notes, names.length && "Write these names exactly as they are in the lists:", ...names, ...extra].filter(Boolean).join("\n") };
};
/** The same question for a model access that takes no schema, or that refused this one: the schema is in the text. The library checks every answer again, so this is safe. */
export const plainly = ({ schema, ...q }) => (schema ? { ...q, prompt: `${q.prompt}\n\nAnswer with only JSON that fits this schema:\n${JSON.stringify(once(schema))}` } : q);

/** How many letters a question sends. shared is the part that the model can remember. */
export const lettersOf = (q) => { const system = String(q.system || "").length, shared = q.shared && String(q.system).startsWith(q.shared) ? q.shared.length : 0, prompt = String(q.prompt || "").length, schema = q.schema ? JSON.stringify(q.schema).length : 0; return { system, prompt, schema, shared, sent: system + prompt + schema }; };

/**
 * Your `ask`, with a list of what it did. Use it in place of your own:
 *   const ask = meter(mine); await create(input, { ask, ... }); console.table(ask.rows); ask.total()
 * Each row is { task, size, sent, shared, answered, seconds, failed }, in letters. Letters are not tokens: the real numbers are in the `usage` of the model's answer.
 */
export const meter = (ask) => {
  const rows = [], counted = async (q) => {
    const { sent, shared } = lettersOf(q), from = Date.now(), row = { task: q.task || "other", size: q.size || "", sent, shared, answered: 0, seconds: 0, failed: false }; rows.push(row);
    try { const a = await ask(q); row.answered = (typeof a === "string" ? a : JSON.stringify(a ?? "")).length; return a; } catch (e) { row.failed = true; throw e; } finally { row.seconds = Math.round((Date.now() - from) / 100) / 10; }
  };
  return Object.assign(counted, { rows, total: () => rows.reduce((t, r) => ({ calls: t.calls + 1, sent: t.sent + r.sent, shared: t.shared + r.shared, answered: t.answered + r.answered }), { calls: 0, sent: 0, shared: 0, answered: 0 }) });
};

/** The most letters that a usual question of each task may send. tests/questions.test.mjs holds us to it. Raise a number only when the films become better for it, and say so in the pull request. */
export const LIMITS = { choose: 75000, words: 20500, film: 75000, shot: 17500, script: 51000, story: 26500, viewers: 4000, change: 9000, language: 14000, series: 80000, hooks: 9500, look: 8000, parts: 9000 };
