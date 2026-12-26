// A person's own story as the episodes of a channel: cut in its own words, so that nothing is lost or told twice. No model is asked here.

/** Letters of a story that one question reads. The rest follows in the next one. */
export const WINDOW = 12000;
/** Shorter than this, a piece joins the next one. An empty line always ends a piece. Longer than MOST, the part of one episode is more than a film can tell. */
const LEAST = 60, MOST = 3500;
const letters = (v) => [...v].length;

/** The story as pieces of one or a few sentences. Joined again, they are the whole story, letter by letter. */
export const piecesOf = (story) => {
  const rows = String(story || "").match(/[^.!?।॥…。！？\n]*(?:[.!?।॥…。！？]+["'”’»)\]]*\s*|\n\s*|$)/gu)?.filter(Boolean) || [], out = [];
  for (const row of rows) if (out.length && (!row.trim() || (letters(out[out.length - 1].trim()) < LEAST && !/\S[^\S\n]*\n\s*\n\s*$/u.test(out[out.length - 1])))) out[out.length - 1] += row; else out.push(row);
  if (out.length > 1 && letters(out[out.length - 1].trim()) < LEAST / 2) out.push(out.splice(-2).join(""));
  return out;
};

/** The pieces that a question shows, from the first one that is not told yet: { text, last }. last is the number of the last one shown. */
export const windowOf = (pieces, told = 0) => { let room = WINDOW, last = told; const rows = []; for (const [i, piece] of pieces.entries()) { if (i < told) continue; if (rows.length && (room -= letters(piece) + 8) < 0) break; rows.push(`[${i + 1}] ${piece.trim()}`); last = i + 1; } return { text: rows.join("\n"), last }; };

/** Which pieces an episode tells: { from, to }. null when it tells something new, and false when its part was told before. What was left out in between is told too. */
export const partOf = (episode, told, last) => { const to = Math.min(last, Math.round(+episode?.to) || 0); return to < 1 ? null : to <= told ? false : { from: told + 1, to }; };

export const partText = (pieces, { from, to }) => pieces.slice(from - 1, to).join("").trim();
export const tooLong = (part) => letters(part) > MOST;
