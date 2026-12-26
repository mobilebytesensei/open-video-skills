// What keeps people watching between the opening and the end: a plan of chapters for a film of any length, and a check that finds the stretches where nothing new happens.
// All of it is code. It needs no model and no network, and works in a browser and on a server. The limits are judgements of editors, not measured laws: no code knows who will watch.
import { castVoices, createFilm, normalise, plain, scoreLine } from "./engine/draw.js";
import { KIND_HOOKS, kindLineFaults, kindHooksOf } from "./hook-rules.js";

/** What a chapter is for. asks: the question that it leaves. */
export const JOBS = {
  open: { label: "Opening", how: "Opens the question of the whole film with its strangest second. Gives a first small answer within half a minute", asks: "a bigger question than the first line" },
  try: { label: "First try", how: "Somebody does the obvious thing. It works a little, and costs something", asks: "whether the price is too high" },
  clue: { label: "Clue", how: "Answers a small question. The answer does not fit what everybody believed", asks: "who is wrong" },
  person: { label: "A person", how: "Slower. What somebody hides shows its first crack, in something that they do", asks: "what they are afraid of" },
  turn: { label: "Turn", how: "The middle. What the film seemed to be about was only half of it", asks: "the first question again, with a new meaning" },
  against: { label: "Against", how: "The other side gets its best argument or its strongest moment", asks: "whether the viewer still believes the same" },
  rest: { label: "Rest", how: "One quiet place and few words. Something small from the first chapter comes back, changed", asks: "why it came back" },
  price: { label: "Price", how: "The lowest moment. Something is lost, or somebody has to choose", asks: "whether it was worth it" },
  answer: { label: "Answer", how: "Answers the first line, better than the viewer's guess. Then it stops soon", asks: "" },
};
const MIDDLE = ["clue", "person", "against", "try", "rest"];
/** A film gets chapters from here on, in seconds. */
export const CHAPTERS_FROM = 150;
/** The longest time without anything new, in seconds: in a short film, in the first minute of a long one, and after it. */
export const STILL = { short: 16, start: 20, long: 45 };

/**
 * The plan of a film of some length: { seconds, chapters: [{ number, job, label, how, asks, from, to, shots, still }] }. Up to an hour, always the same for the same length.
 * number of chapters: by itself about 5 for five minutes, 8 for fifteen and 12 for thirty, or as many as you say. still: something new comes at least this often.
 */
export const chapterPlan = (seconds, { chapters } = {}) => {
  const all = Math.max(20, Math.min(3600, Math.round(+seconds) || 0)), n = all < CHAPTERS_FROM && !chapters ? 1 : Math.max(1, Math.min(24, Math.floor(all / 10), Math.round(+chapters || Math.max(3, Math.sqrt(all) / 3.6))));
  const jobs = n === 1 ? ["answer"] : n === 2 ? ["open", "answer"] : n === 3 ? ["open", "turn", "answer"] : Array.from({ length: n }, (_, i) => (i === 0 ? "open" : i === n - 1 ? "answer" : i === n - 2 ? "price" : i === Math.floor((n - 1) / 2) ? "turn" : ""));
  let k = 0; for (const [i, j] of jobs.entries()) if (!j) jobs[i] = i === 1 ? "try" : MIDDLE[k++ % MIDDLE.length];
  const weight = (j) => (n === 1 ? 1 : { open: 0.7, answer: 0.8, rest: 0.8 }[j] || 1), whole = jobs.reduce((t, j) => t + weight(j), 0); let at = 0;
  return { seconds: all, chapters: jobs.map((job, i) => { const from = Math.round(at); at += (all * weight(job)) / whole; const to = i === n - 1 ? all : Math.round(at); return { number: i + 1, job, ...JOBS[job], ...(n === 1 && { how: "The whole film: one question, and its answer" }), from, to, shots: Math.max(2, Math.round((to - from) / 9)), still: n === 1 ? STILL.short : i ? STILL.long : STILL.start }; }) };
};
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
/** The plan as text, for a person or for a question to the model. "" for a short film. */
export const chapterText = (plan) => (plan.chapters.length < 2 ? "" : `CHAPTERS. The film has ${plan.chapters.length}. Each one opens with something strange, not with a summary, and its last line leaves its question open. Something new comes at least every ${STILL.start} seconds in the first one, and every ${STILL.long} later: a place, a person, a fact that turns things, a picture, or silence.\n${plan.chapters.map((c) => `${c.number}. ${clock(c.from)} to ${clock(c.to)}, ${c.label.toLowerCase()}, about ${c.shots} shots. ${c.how}.${c.asks ? ` Leaves open: ${c.asks}.` : ""}`).join("\n")}`);

const SCORED = ["en", "hi", "es", "fr"], pulls = (text) => { const c = scoreLine(text).checks; return c[2].ok || c[3].ok || /[?？؟…]/.test(plain(text)); };
/**
 * Read a finished film and find where people have a reason to leave. film is a recipe, also one from a screenplay.
 * Gives { seconds, news: [{ at, what }], still: { from, to, seconds }, chapters: [{ title, from, to, opens, leaves }], faults: [{ key, at, text }] }.
 * news is everything new: a place, a person, a drawn picture, a card, a sound, a feeling that turns, a line that opens a question. A cut alone is not. key is "line 7" when one line can repair it, and "film" otherwise.
 */
export const watchCheck = (recipe, { language = recipe?.language || "en" } = {}) => {
  const made = createFilm(recipe), { film, starts, settings } = made, lines = made.lines.length ? made.lines : film.shots.flatMap((s, i) => (s.caption ? [{ t: starts[i], text: s.caption }] : [])) /* a film without voices is read */, seconds = settings.seconds, long = seconds > CHAPTERS_FROM, known = SCORED.includes(String(language).slice(0, 2).toLowerCase()), news = [], faults = [], seen = new Set(), add = (at, what) => news.push({ at: +at.toFixed(1), what });
  film.shots.forEach((s, i) => {
    const at = starts[i], was = film.shots[i - 1], place = s.scene?.draw ? `drawn:${s.scene.draw}:${JSON.stringify(s.scene.options || {})}` : `${s.world}:${s.light}`, before = was && (was.scene?.draw ? `drawn:${was.scene.draw}:${JSON.stringify(was.scene.options || {})}` : `${was.world}:${was.light}`);
    if (place !== before) add(at, s.scene?.draw ? "picture" : "place"); for (const a of s.scene?.draw ? [] : s.cast) if (!seen.has(a.who)) { seen.add(a.who); add(at, "person"); }
    if (s.elements?.length) add(at, "card"); if (s.sounds?.length) add(at, "sound"); if (s.effect && s.effect !== "none" && s.effect !== was?.effect) add(at, "effect");
  });
  for (const l of lines) if (known ? pulls(l.text) : /[?？؟…]/.test(plain(l.text))) add(l.t, "question");
  // A speaker whose feeling turns is news too, however long the shot is.
  const mood = {}; for (const l of lines) { const who = l.by || "narrator", f = l.feel; if (!f || f === "plain" || f === "auto") continue; if (mood[who] && mood[who] !== f && l.power >= 0.5) add(l.t, "feeling"); mood[who] = f; }
  news.sort((a, b) => a.at - b.at); let still = { from: 0, to: 0, seconds: 0 }; const gaps = [0, ...news.map((v) => v.at), seconds].flatMap((v, i, all) => (i ? [{ from: all[i - 1], to: v, seconds: +(v - all[i - 1]).toFixed(1) }] : [])); for (const g of gaps) if (g.seconds > still.seconds) still = g;
  const most = (g) => (!long ? STILL.short : g.from < 60 ? STILL.start : STILL.long); for (const g of gaps) if (g.seconds > most(g)) faults.push({ key: "film", at: g.from, text: `Nothing new from ${clock(g.from)} to ${clock(g.to)}. Bring a place, a person, a picture or a question there, or make it shorter.` });
  const marks = [...film.chapters].sort((a, b) => a.shot - b.shot), bounds = long && marks.length ? marks.map((c, i) => ({ title: c.title, from: i ? starts[c.shot - 1] : 0, to: i + 1 < marks.length ? starts[marks[i + 1].shot - 1] : seconds })) : [];
  const chapters = bounds.map((c, i) => {
    const said = lines.map((l, n) => ({ ...l, key: `line ${n + 1}` })).filter((l) => l.t >= c.from - 0.05 && l.t < c.to - 0.05), begin = said.slice(0, 3), end = said.slice(-2), opens = !known || !said.length || begin.some((l) => pulls(l.text)), leaves = i === bounds.length - 1 || !known || !said.length || end.some((l) => pulls(l.text)), name = c.title ? `"${c.title}"` : `${i + 1}`;
    if (!opens) faults.push({ key: begin[0].key, at: c.from, text: `Chapter ${name} opens with nothing strange, missing or at risk. Let this line open its question.` }); if (!leaves) faults.push({ key: end.at(-1).key, at: end.at(-1).t, text: `Chapter ${name} ends when everything is said. Let its last line leave one exact question for the next chapter.` });
    if (c.to - c.from > 240) faults.push({ key: "film", at: c.from, text: `Chapter ${name} is ${clock(c.to - c.from)} long. Split it where something changes.` }); return { title: c.title, from: +c.from.toFixed(1), to: +c.to.toFixed(1), opens, leaves };
  });
  if (long && marks.length < 3) faults.push({ key: "film", at: 0, text: `A film of ${clock(seconds)} has ${marks.length || "no"} chapters. It needs about ${chapterPlan(seconds).chapters.length}, each with a question of its own.` });
  return { seconds: +seconds.toFixed(1), news, still, chapters, faults: faults.sort((a, b) => a.at - b.at) };
};

/** What the lines of a film say that this kind of film must not say: [{ key: "line 7" | "open" | "title", text }]. given: what the maker wrote. */
export const kindFaults = (recipe, { kind = "", given } = {}) => (!kindHooksOf(kind) ? [] : [...castVoices(normalise(recipe).film).flatMap((l, i) => kindLineFaults(l.text, { kind, given, first: !i }).map((text) => ({ key: `line ${i + 1}`, text }))), ...["title", "open"].flatMap((key) => kindLineFaults(key === "title" ? recipe.title : recipe.open?.words, { kind, given }).map((text) => ({ key, text })))]);

/** hook-engine/references/kinds-of-film.md, made by build.mjs. */
export const kindsPage = () => `# Launch films, sacred stories and long films\n\nMade by \`build.mjs\` from \`scene-library/hook-rules.js\` and \`watch.js\`. Do not edit it by hand.\n\n${KIND_HOOKS.map((m) => `## ${m.label}\n\nFor the types ${m.kinds.map((k) => `\`${k}\``).join(", ")}. ${m.about}\n\n| Way in | Weak | Strong | Hindi | On the screen |\n| --- | --- | --- | --- | --- |\n${m.ways.map((w) => `| **${w.how}** (\`${w.id}\`) | ${w.weak} | ${w.strong} | ${w.hi} | \`${w.event}\` |`).join("\n")}\n\n${m.rules.map((r) => `- ${r}`).join("\n")}\n- **Never:** ${m.never}\n\nThe examples show the shape. Use the facts of your own film.`).join("\n\n")}\n\n## Long films\n\nA film over ${CHAPTERS_FROM / 60} minutes has chapters, and each chapter has a question of its own. See the level Chapter in [levels.md](levels.md). What each one can be for:\n\n| Job | What happens | It leaves open |\n| --- | --- | --- |\n${Object.values(JOBS).map((j) => `| ${j.label} | ${j.how} | ${j.asks || "Nothing, or the question of the next film"} |`).join("\n")}\n\n### Example: fifteen minutes\n\n| Chapter | Time | Job |\n| --- | --- | --- |\n${chapterPlan(900).chapters.map((c) => `| ${c.number} | ${clock(c.from)} to ${clock(c.to)} | ${c.label} |`).join("\n")}\n\nSomething new comes at least every ${STILL.start} seconds in the first minute, and every ${STILL.long} later. These numbers are a judgement, not a law. A quiet picture may stay longer when it is meant.\n\n\`\`\`bash\nnode scripts/hooks.mjs plan 1200                    # the chapters of a film of 20 minutes\nnode scripts/hooks.mjs watch film.json --kind launch  # where nothing new happens, and lines that this kind must not say\n\`\`\`\n`;
