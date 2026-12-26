// Ask less often, and pay less for what can wait. Works with any `ask`, in a browser and on a server.
//   keyOf(question)          one short name for a question, the same whenever the question is the same
//   keepAnswers(ask, store)     an `ask` that keeps answers
//   together(jobs, sendAll)  many films at once, with their questions in batches

const same = (v) => (Array.isArray(v) ? v.map(same) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => [k, same(v[k])])) : v);
/** A name for a question, from everything that can change its answer. more is what only you know, such as the name of the model: keyOf(question, "claude-sonnet-5-6"). A new release of the library changes its questions, and so their names. */
export const keyOf = async ({ system, prompt, schema, effort, images }, more = "") => { const bytes = new TextEncoder().encode(JSON.stringify(same({ system, prompt, schema, effort, images, more }))), hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)); return [...hash].slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join(""); };

/** The questions whose answer may be used again for somebody else: simple choices, which do not make two films alike. */
const CHOICES = ["choose", "templates", "job"];
/**
 * An `ask` that keeps answers: const ask = keepAnswers(mine, new Map()). store needs get(key) and set(key, answer), and both may be async, so a database fits too.
 * tasks: which questions it keeps. Only the choices when left out: a kept film would give two people the same film. Add "language" and "story" when a key belongs to one person or one film.
 * more goes into every key: the name of the model, or of the person. An answer that is not whole JSON is never kept. The same question twice at the same moment is sent once.
 */
export const keepAnswers = (ask, store, { tasks = CHOICES, more = "" } = {}) => {
  const running = new Map(), whole = (a) => { if (a && typeof a === "object") return true; try { return typeof JSON.parse(a) === "object"; } catch { return false; } }, copy = (a) => (a && typeof a === "object" ? structuredClone(a) : a);
  return async (question) => {
    if (!tasks.includes(question.task)) return ask(question); const key = await keyOf(question, more);
    if (!running.has(key)) running.set(key, (async () => { const old = await store.get(key); if (old !== undefined && old !== null) return old; const a = await ask(question); if (whole(a)) await store.set(key, copy(a)); return a; })().finally(() => running.delete(key)));
    return copy(await running.get(key));
  };
};

/**
 * Many films at once, for work that can wait: a season of episodes, or one film in ten languages. Providers sell such batches for less.
 * jobs: functions that get an `ask`: episodes.map((e) => (ask) => create(e, { ask, ...files })). They all run until each waits for an answer, and then sendAll(questions) gets all these questions in one list.
 * sendAll gives a list of answers in the same order. An Error in the list, or none, goes to that film alone. most is how many questions go in one batch.
 * Gives a list in the order of jobs: { value } or { error }. onRound({ round, questions }) tells you how far it is. One film needs two to five rounds.
 */
export const together = async (jobs, sendAll, { most = 1000, onRound } = {}) => {
  let waiting = [], open = jobs.length, wake = () => {}, round = 0; const changed = () => { if (waiting.length >= open) wake(); };
  const ask = (question) => new Promise((done, fail) => { waiting.push({ question, done, fail }); changed(); });
  const all = jobs.map(async (job) => { try { return { value: await job(ask) }; } catch (error) { return { error }; } finally { open--; changed(); } });
  while (open > 0) {
    if (waiting.length < open) await new Promise((r) => { wake = r; }); if (!waiting.length) continue;
    const now = waiting.splice(0, most); let answers; onRound?.({ round: ++round, questions: now.length }); try { answers = await sendAll(now.map((w) => w.question)); } catch (e) { answers = now.map(() => e); }
    now.forEach((w, i) => { const a = answers?.[i]; if (a === undefined || a === null || a instanceof Error) w.fail(a || new Error("This question got no answer.")); else w.done(a); });
    await new Promise((r) => setTimeout(r));
  }
  return Promise.all(all);
};
