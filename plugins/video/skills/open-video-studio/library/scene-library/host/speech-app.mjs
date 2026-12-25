// A voice app on this computer as the voice of a film. It works with any app that has the /v1/audio/speech address, such as Voicebox, Mirli (Soundbox) and VoiceStudio.
//   SPEECH_VOICES="grandma=Nani,boy=Chintu,default=Asha" node render.mjs film.json --provider speech-app
// SPEECH_VOICES   the app's own voice for each character. narrator and default are names too.
// SPEECH_MODEL    the model in the app. Its licence decides whether the film may be sold, not the licence of the app.
// SPEECH_URL      the address of the app, if it is not one of the three below. SPEECH_KEY: a key, if the app asks for one.
import { FEELINGS } from "../engine/feelings.js";
export const APPS = { Voicebox: "http://127.0.0.1:17493", Mirli: "http://127.0.0.1:17494", VoiceStudio: "http://127.0.0.1:3900" };
const NOT_FOR_SALE = /omnivoice|fish|f5-?tts|xtts|indextts/i; let found;
const voices = Object.fromEntries((process.env.SPEECH_VOICES || "").split(",").map((v) => { const i = v.indexOf("="); return i > 0 ? [v.slice(0, i).trim(), v.slice(i + 1).trim()] : []; }).filter((v) => v[1])), key = process.env.SPEECH_KEY, headers = { "content-type": "application/json", ...(key && { authorization: `Bearer ${key}` }) };
const find = async () => { if (process.env.SPEECH_URL) return process.env.SPEECH_URL.replace(/\/(v1\/?)?$/, ""); for (const [name, url] of Object.entries(APPS)) try { const r = await fetch(`${url}/v1/models`, { headers, signal: AbortSignal.timeout(1500) }); if (r.ok || r.status === 401) { console.log(`Using ${name}`); return url; } } catch { /* not running */ } throw new Error("no voice app is running. Open Voicebox, Mirli or VoiceStudio first, or set SPEECH_URL"); };
/** What the voice should do, in words. Models that cannot follow it leave it out. */
export const instructions = (line) => { const f = FEELINGS[line.feel]; return f && line.feel !== "plain" ? `Say it ${line.power > 0.9 ? "very " : line.power < 0.5 ? "slightly " : ""}${f.label.toLowerCase()}: ${f.about}.` : ""; };
export default async (line) => {
  found ||= find(); const url = await found, model = process.env.SPEECH_MODEL || "tts-1", say = instructions(line), voice = voices[line.character] || voices.default; if (line.index === 0 && (NOT_FOR_SALE.test(model) || (!process.env.SPEECH_MODEL && url === APPS.VoiceStudio))) console.log(`Note: the weights of ${process.env.SPEECH_MODEL || "OmniVoice, the first choice of this app,"} may not allow commercial use. Read their licence before the film is sold.`);
  const r = await fetch(`${url}/v1/audio/speech`, { method: "POST", headers, signal: AbortSignal.timeout(600000), body: JSON.stringify({ model, input: line.text, ...(voice && { voice }), response_format: "wav", speed: Math.min(4, Math.max(0.25, line.pace || 1)), ...(say && { instructions: say }) }) });
  if (!r.ok) { const text = await r.text(); let why = text; try { const j = JSON.parse(text); why = j.error?.message || j.detail?.message || j.detail || text; } catch { /* plain text */ } throw new Error(`the voice app said ${r.status}: ${String(typeof why === "string" ? why : JSON.stringify(why)).slice(0, 300)}`); }
  return { audio: Buffer.from(await r.arrayBuffer()) };
};
