// Any voice program on this computer as the voice of a film. The program gets one line of text and writes one sound file.
//   VOICE="espeak-ng -v {language} -s {speed} -w {out} {text}" node render.mjs film.json --provider host/voice.mjs
//   VOICE="python3 my_voice.py --voice {voice} --feeling {feel} --out {out} --text {text}" ...
// {text} {language} {voice} {character} {feel} {power} {pace} {speed} and {out} are filled in. {speed} is words a minute. No shell is used, so the text cannot run anything.
import { spawnSync } from "node:child_process"; import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
const parts = (process.env.VOICE || "").match(/"[^"]*"|\S+/g)?.map((v) => v.replace(/^"|"$/g, "")) || [];
export default async (line) => {
  if (!parts.length) throw new Error("set VOICE to the command of your voice program, see host/voice.mjs");
  const dir = mkdtempSync(join(tmpdir(), "voice-")), out = join(dir, "line.wav"), values = { ...line, out, speed: Math.round(165 * (line.pace || 1)) };
  try { const [cmd, ...args] = parts.map((p) => p.replace(/\{(\w+)\}/g, (all, k) => (values[k] === undefined ? all : String(values[k])))), r = spawnSync(cmd, args, { encoding: "utf8" }); if (r.error || r.status || !existsSync(out)) throw new Error(`${cmd} did not make a sound: ${(r.error?.message || r.stderr || "").trim().split("\n").at(-1)}`); return { audio: readFileSync(out) }; } finally { rmSync(dir, { recursive: true, force: true }); }
};
