// Everything a website needs. See the guide in ../GUIDE.md.
import { ACTIONS, CAST } from "./cast.js";
import { CAMERAS, ENTERS, FACES, FORMATS, PLACES, SIZES, STYLES, TRANSITIONS, createFilm, normalise } from "./film.js";
import { LANGUAGES, VOICES } from "./voices.js";
import { EFFECTS, MOODS, PROPS, WORLDS } from "./world.js";
import { soundtrack } from "./sound.js";
export { castVoices, languageInfo } from "./voices.js";
export { recorded, sayLine, speak, useVoices } from "./speak.js";
export { createFilm, normalise };

/** Every name that a recipe can use. */
export const parts = () => ({ worlds: Object.entries(WORLDS).map(([id, w]) => ({ id, label: w.label, tags: w.tags })), lights: Object.keys(MOODS), characters: Object.entries(CAST).map(([id, a]) => ({ id, tags: a.tags || [], floats: !!a.floats })), actions: Object.keys(ACTIONS), faces: FACES, props: PROPS, effects: ["none", ...Object.keys(EFFECTS)], cameras: CAMERAS, enters: ENTERS, sizes: SIZES, places: PLACES, transitions: TRANSITIONS, captions: STYLES, formats: Object.keys(FORMATS), voices: VOICES.map(({ id, name, sex, sound, accent, from }) => ({ id, name, sex: sex === "f" ? "woman" : "man", sound, accent, language: from })), languages: LANGUAGES.map(({ code, label, quality }) => ({ id: code, label, quality })), music: ["calm", "happy", "magic", "tense", "none"] });

/** Put the user's words into a template: every {{name}} is replaced. */
export const fill = (template, values = {}) => { const all = Object.fromEntries((template.inputs || []).map((i) => [i.key, String(values[i.key] ?? "").trim() || i.value])); const walk = (v) => (typeof v === "string" ? v.replace(/\{\{(\w+)\}\}/g, (_, k) => all[k] ?? "") : Array.isArray(v) ? v.map(walk) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, walk(q)])) : v); return walk(template.film); };

/** Play a recipe on a canvas. Returns play, pause, seek, show (one still) and stop. */
export const player = (canvas, recipe, { loop = true, sound = false, quality = 1, speech = null, onTime } = {}) => {
  const film = createFilm(recipe, { quality, speech }), { width, height, seconds } = film.settings, c = canvas.getContext("2d"); canvas.width = width; canvas.height = height; let at = 0, from = 0, frame = 0, audio, node, dead = false;
  const quiet = () => { try { node?.stop(); } catch { /* already stopped */ } node = null; }, show = (t) => { at = t; film.draw(c, t); onTime?.(t, seconds); };
  const tick = (now) => { const t = (now - from) / 1000; if (t >= seconds) { if (!loop) { frame = 0; quiet(); return show(seconds - 0.4); } from = now; quiet(); start(0); return (frame = requestAnimationFrame(tick)); } show(t); frame = requestAnimationFrame(tick); };
  const start = async (t) => { if (!sound) return; audio ||= new AudioContext(); const buffer = await (film.audio ||= soundtrack(film, audio.sampleRate)); if (dead || !frame) return; quiet(); node = audio.createBufferSource(); node.buffer = buffer; node.connect(audio.destination); node.start(0, (performance.now() - from) / 1000 % seconds); };
  return { ...film, play() { if (frame) return; from = performance.now() - at * 1000; frame = requestAnimationFrame(tick); start(at); }, pause() { cancelAnimationFrame(frame); frame = 0; quiet(); }, seek(t) { from = performance.now() - t * 1000; show(t); if (frame) start(t); }, show, get playing() { return !!frame; }, stop() { dead = true; cancelAnimationFrame(frame); frame = 0; quiet(); audio?.close(); } };
};

/** Record a recipe as a video file in the browser, in real time. Returns { blob, extension }. */
export const record = async (recipe, { onProgress, sound = true, speech = null } = {}) => {
  const film = createFilm(recipe, { speech }), { width, height, seconds, fps } = film.settings, canvas = Object.assign(document.createElement("canvas"), { width, height }), c = canvas.getContext("2d"), stream = canvas.captureStream(fps); film.draw(c, 0);
  let audio, node; if (sound) { audio = new AudioContext(); node = audio.createBufferSource(); node.buffer = await soundtrack(film, audio.sampleRate); const out = audio.createMediaStreamDestination(); node.connect(out); stream.addTrack(out.stream.getAudioTracks()[0]); }
  const type = ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1.640028,opus", "video/webm;codecs=vp9,opus", "video/webm"].find((v) => MediaRecorder.isTypeSupported(v)), recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 9e6 }), bits = []; recorder.ondataavailable = (q) => q.data.size && bits.push(q.data);
  const ended = new Promise((d) => (recorder.onstop = d)); recorder.start(500); node?.start(); const from = performance.now(); await new Promise((d) => { const tick = () => { const t = (performance.now() - from) / 1000; if (t >= seconds) return d(); film.draw(c, t); onProgress?.(t / seconds); requestAnimationFrame(tick); }; tick(); }); recorder.stop(); await ended; audio?.close(); stream.getTracks().forEach((q) => q.stop()); return { blob: new Blob(bits, { type }), extension: type.startsWith("video/mp4") ? "mp4" : "webm" };
};
