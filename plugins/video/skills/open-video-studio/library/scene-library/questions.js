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
export const LIMITS = { choose: 46000, words: 20500, film: 82000, shot: 17500, script: 51000, story: 26500, viewers: 4000, change: 9000, language: 14000, series: 52000, hooks: 9500, look: 8000 };
