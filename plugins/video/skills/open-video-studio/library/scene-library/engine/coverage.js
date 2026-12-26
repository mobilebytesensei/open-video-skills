// Coverage: how a film crew films a scene. It takes a recipe whose shots say only who is where and what they say, and gives every shot its framings, cuts, camera moves and listening faces.
// A film asks for it with coverage: "cinema" (slow and wide, for long films), "reel" (quick and close, for the phone) or "action" (fights and chases). Without it nothing changes.
// It works on plain data before the film is drawn, always gives the same answer, and never changes what a shot already has: a framing, cuts, a reaction or beats of your own stay.
export const COVERAGES = ["none", "cinema", "reel", "action"];
/** Seconds a line takes when nobody has spoken it yet. */
const time = (l) => Math.max(0.9, String(l.say || "").length / 14 + 0.25);
const STRONG = new Set(["angry", "crying", "desperate", "shocked", "scared", "menace", "excited"]), SOFT = new Set(["sad", "tender", "secret", "tired", "suspense", "worried"]);
/** What a listener does while a line is said. Only for people who stand free. */
const ANSWER = { angry: "think", menace: "scared", crying: "sad", sad: "sad", desperate: "sad", shocked: "surprised", surprised: "surprised", laughing: "laugh", happy: "nod", tender: "nod", proud: "nod", hopeful: "nod", calm: "nod", secret: "think", suspense: "think", worried: "think", curious: "think" };
const FREE = new Set(["idle", "talk", "listen", "nod", "think", "teach", ""]), FIGHT = /bow|sword|mace|discus|spear|fight|run|chase|kick|throw|jump|stomp/;
const TIGHT = ["wide", "full", "two", "over", "medium", "close", "extreme"], rank = (f) => TIGHT.indexOf(f), has = (v) => v !== undefined && v !== null && v !== "";

/** The cuts of one shot with people in it. `first` is true when the place is new to the viewer. */
const cover = (s, i, first, last, kind) => {
  const cast = s.cast || [], talk = (s.talk || []).filter((l) => l?.say && (l.by || 1) <= cast.length), quick = kind !== "cinema", many = cast.length > 1, cuts = [], out = { framing: "", focus: "1", camera: "" };
  let now = { framing: "", focus: "" }, since = 0, wideAt = 0; // what is on, and how many cuts ago everyone was seen
  const cut = (framing, focus, camera, when) => { focus = String(focus); if (framing === now.framing && focus === now.focus) framing = { wide: "full", full: "medium", two: many ? "medium" : "full", over: "medium", medium: "close", close: "medium", extreme: "close" }[framing]; now = { framing, focus }; since++; if (["wide", "two", "full"].includes(framing)) wideAt = since; if (!out.framing) Object.assign(out, now, { camera }); else cuts.push({ ...when, framing, focus, camera }); };
  if (!talk.length) { const busy = cast.findIndex((a) => FIGHT.test(a.action || "")), who = busy < 0 ? 1 : busy + 1, long = s.seconds || 4, step = quick ? 1.5 : 3; if (first) cut("wide", 1, i % 2 ? "pan-right" : "crane-down"); else cut(busy < 0 ? ["medium", "full", "close"][i % 3] : "full", who, busy < 0 ? "push-in" : "hold");
    const plan = busy < 0 ? [["medium", who, "push-in"], ["close", many ? (who % cast.length) + 1 : who, "push-in"], [many ? "two" : "full", 1, "pull-back"], ["close", who, "push-in"]] : [["close", who, "push-in"], ["full", who, "shake"], ["extreme", who, "hold"], ["medium", many ? (who % cast.length) + 1 : who, "push-in"]]; for (let at = first ? step * 1.3 : step, n = 0; at < long - 1 && n < 8; at += step, n++) cut(...plan[n % plan.length], { at: +at.toFixed(2) }); return { ...out, cuts }; }
  const peak = talk.reduce((b, l, n) => { const p = (+l.power || 0) / (l.power > 1.2 ? 100 : 1) + (STRONG.has(l.feel) ? 0.6 : SOFT.has(l.feel) ? 0.35 : 0) + (/[!?]$/.test(l.say) ? 0.12 : 0) + n / talk.length * 0.3; return p > b.p ? { p, n } : b; }, { p: 0.45, n: -1 }).n;
  if (first) cut("wide", 1, "push-in"); else if (many && i % 3 === 0) cut("two", talk[0].by || 1, "push-in");
  talk.forEach((l, n) => { const by = l.by || 1, before = talk[n - 1], other = before && (before.by || 1) !== by ? before.by || 1 : cast.findIndex((_, q) => q + 1 !== by) + 1, long = time(l), strong = STRONG.has(l.feel), soft = SOFT.has(l.feel), same = before && (before.by || 1) === by, when = { line: n + 1 };
    const framing = l.thought ? (n === peak ? "extreme" : "close") : n === peak ? (quick ? "close" : "extreme") : strong ? "close" : soft ? "close" : same ? (rank(now.framing) >= rank("medium") ? "close" : "medium") : many && !quick && n % 2 ? "over" : "medium", camera = l.thought || n === peak || soft ? "push-in" : strong && kind === "action" ? "shake" : n % 3 === 2 ? "hold" : "push-in";
    const opening = !n && out.framing; if (opening) when.after = +Math.min(quick ? 0.7 : 1.7, long * 0.5).toFixed(2); else if (many && since - wideAt >= (quick ? 8 : 6) && !strong && !l.thought && n !== peak) { cut("two", by, "hold", when); if (long > 3) cut("medium", by, "push-in", { line: n + 1, after: 1.6 }); return; }
    if (!(same && long < 1.4 && now.focus === String(by))) cut(framing, by, camera, when); if (many && other && !l.thought && long > (quick ? 3.4 : 4.6) && !opening) { const at = long * 0.56; cut("close", other, "hold", { line: n + 1, after: +at.toFixed(2) }); if (long - at > 2.7) cut(framing === "over" ? "medium" : framing, by, "push-in", { line: n + 1, after: +(at + (quick ? 1.1 : 1.5)).toFixed(2) }); } });
  if (last && !quick) { const n = talk.length, by = talk[n - 1].by || 1; if (time(talk[n - 1]) > 2.6) cut(many ? "two" : "full", by, "pull-back", { line: n, after: +(time(talk[n - 1]) * 0.8).toFixed(2) }); }
  return { ...out, cuts };
};
/** People listen, think and answer with the face and the hands, where the recipe leaves it open. */
const listening = (s) => { const cast = s.cast || [], talk = (s.talk || []).map((l) => { if (!l || has(l.react) || l.thought || !ANSWER[l.feel]) return l; const others = cast.filter((_, q) => q + 1 !== (l.by || 1)); return others.length && others.every((a) => FREE.has(a?.action || "") && !a?.beats?.length) ? { ...l, react: ANSWER[l.feel] } : l; });
  return { ...s, ...(s.talk && { talk }), cast: cast.map((a, q) => { if (!a || a.beats?.length || has(a.look)) return a; const own = talk.map((l, n) => ({ l, n })).filter(({ l }) => l?.thought && (l.by || 1) === q + 1); return own.length ? { ...a, beats: own.slice(0, 5).flatMap(({ n }) => [{ line: n + 1, look: "down" }, ...(talk[n + 1] ? [{ line: n + 2, look: (talk[n + 1].by || 1) === q + 1 ? "viewer" : String(talk[n + 1].by || 1) }] : [])]) } : a; }) }; };

/** The recipe with every shot covered. film.coverage says how. A shot with its own framing or cuts keeps them, and so does a shot whose camera is "speaker" or "scene". */
export const covered = (film) => {
  const kind = COVERAGES.includes(film?.coverage) ? film.coverage : "none"; if (kind === "none" || !Array.isArray(film.shots)) return film; const place = (s) => `${s?.world}|${s?.light}`;
  return { ...film, shots: film.shots.map((v, i, all) => { if (!v || typeof v !== "object" || v.scene?.draw) return v; const s = listening(v), first = !i || place(all[i - 1]) !== place(v) || !!all[i - 1]?.scene?.draw, last = i === all.length - 1 || place(all[i + 1]) !== place(v); if ((has(v.framing) && v.framing !== "auto") || v.cuts?.length || ["speaker", "scene"].includes(v.camera)) return s;
    if (!v.cast?.length) return { ...s, framing: "wide", camera: has(v.camera) && v.camera !== "push-in" ? v.camera : ["pan-right", "push-in", "crane-down", "pull-back"][i % 4] }; const c = cover(s, i, first, last, kind); return { ...s, framing: c.framing, focus: has(v.focus) ? v.focus : c.focus, camera: has(v.camera) && v.camera !== "push-in" ? v.camera : c.camera, cuts: c.cuts }; }) };
};
/** Is the change into shot i a new place? Inside one place a covered film cuts hard, like a real one. */
export const newPlace = (film, i) => !film.coverage || film.coverage === "none" || film.shots[i].world !== film.shots[i - 1].world || film.shots[i].light !== film.shots[i - 1].light || !!film.shots[i].scene || !!film.shots[i - 1].scene;
const QUIET = new Set(["calm", "lullaby", "sad", "romantic", "devotional", "suspense", "horror", "spooky", "detective", "desert", "raga-dawn", "raga-peace", "raga-grief", "raga-court", "raga-wonder"]), CHASE = new Set(["run", "throw", "jump", "fight", "chase"]);
/** The coverage that suits a film: "action" when most of it is a chase, "cinema" for a wide or a quiet one, and "reel" for the rest. */
export const coverageFor = (film) => {
  const shots = (film?.shots || []).filter((s) => s?.cast?.length), fast = shots.filter((s) => s.cast.some((a) => CHASE.has(a?.action)) || (s.pairs || []).some((q) => CHASE.has(q?.kind)));
  return shots.length && fast.length * 2 > shots.length ? "action" : film?.format === "wide" || QUIET.has(film?.music) ? "cinema" : "reel";
};
/**
 * The same film, filmed by the crew above, with the framings and cuts written into its shots. For new films, so that nobody has to ask for it.
 * Only shots that leave it open are filmed, and only where a close picture hides nothing: a talk, or one person alone, who gets one step closer. A shot with something to read, with two people who do something together, or with silent people whom the narrator speaks about stays as it is.
 * An upright film keeps its first picture of each shot, because a wide one makes people small on a phone. wanted is "auto" or one of COVERAGES. A film that has its own coverage stays as it is.
 */
export const shoot = (film, wanted = "auto") => {
  const kind = wanted === "auto" ? coverageFor(film) : wanted; if (!Array.isArray(film?.shots) || has(film.coverage) || !COVERAGES.includes(kind) || kind === "none") return film; const made = covered({ ...film, coverage: kind }), hosted = has(film.host) && !["auto", "none"].includes(film.host);
  return { ...film, shots: film.shots.map((s, i) => {
    const m = made.shots[i], talks = (s?.talk || []).some((l) => has(l?.say)), alone = s?.cast?.length === 1 && !s.props?.length && !has(s.cast[0]?.say) && !hosted; if (!s?.cast?.length || s.elements?.length || s.pairs?.length || !(talks || alone) || (has(s.framing) && s.framing !== "auto") || s.cuts?.length || ["speaker", "scene"].includes(s.camera)) return s;
    const open = film.format !== "wide" && m.framing === "wide" ? { framing: "auto", focus: s.focus || "", camera: s.camera || m.camera } : {}; return { ...m, ...open, cuts: talks ? m.cuts : m.cuts.slice(0, 1) };
  }) };
};
