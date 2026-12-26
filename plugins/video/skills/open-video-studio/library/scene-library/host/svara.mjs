// Natural voices for 17 Indian languages, with feelings: Svara-TTS v1 by Kenpath. Apache-2.0, so commercial films are allowed. Say that the voice is made by a machine.
//   node render.mjs film.json --provider svara
//   SVARA_VOICES="grandma=Maithili (Female),boy=Hindi (Male)" node render.mjs ...     choose the voices yourself, as "Language (Female)" or "Language (Male)"
//   SVARA_PYTHON=/path/to/python    where these are installed: pip install torch transformers snac soundfile faster-whisper "optimum[openvino]", and ffmpeg
// The model is about 2 GB and is downloaded once. A line takes about a minute on an ordinary processor, and a few seconds on a graphics card.
import { spawn } from "node:child_process"; import { join } from "node:path"; import { createInterface } from "node:readline"; import { fileURLToPath } from "node:url";
export const LANGUAGES = "hi bn mr te kn bho mag hne mai as gu ml pa ta ne sa en-in".split(" "), wish = Object.fromEntries((process.env.SVARA_VOICES || "").split(",").map((v) => v.split("=").map((q) => q.trim())).filter((v) => /\((Fe)?male\)$/i.test(v[1] || "")));
let worker, count = 0; const waiting = new Map();
const start = () => (worker ||= new Promise((ready, fail) => {
  const p = spawn(process.env.SVARA_PYTHON || "python3", [process.env.SVARA_PROGRAM || join(fileURLToPath(new URL("..", import.meta.url)), "act", "svara.py"), "--serve", "--takes", process.env.SVARA_TAKES || "3"], { stdio: ["pipe", "pipe", "inherit"] }), stop = (e) => { worker = null; fail(e); waiting.forEach((w) => w.fail(e)); waiting.clear(); };
  p.on("error", (e) => stop(new Error(`Python could not be started: ${e.message}`))); p.on("exit", (code) => stop(new Error(`The Indian voices stopped (${code}). Are the Python packages and ffmpeg installed? See host/svara.mjs.`))); p.stdin.on("error", () => {});
  createInterface({ input: p.stdout }).on("line", (row) => { let v; try { v = JSON.parse(row); } catch { return; } if (v.ready) return ready(p); const w = waiting.get(v.id); waiting.delete(v.id); v.error ? w?.fail(new Error(v.error)) : w?.done(v); if (!waiting.size) { p.unref(); p.stdin.unref?.(); p.stdout.unref?.(); } });
}));
export default async (line) => {
  const code = String(line.language).toLowerCase(), language = LANGUAGES.includes(code) ? code : code.split("-")[0]; if (!LANGUAGES.includes(language)) throw new Error(`Svara does not speak ${line.language}. Use --voices for this film.`);
  const p = await start(), id = ++count; p.ref(); p.stdin.ref?.(); p.stdout.ref?.();
  const made = await new Promise((done, fail) => { waiting.set(id, { done, fail }); p.stdin.write(`${JSON.stringify({ id, text: line.text, language, voice: line.voice, sex: line.sex, feel: line.feel, power: line.power, pitch: line.pitch, pace: line.pace, name: wish[line.character] })}\n`); });
  return { audio: Buffer.from(made.audio, "base64"), words: made.words, ...(made.mouth && { mouth: made.mouth }) };
};
