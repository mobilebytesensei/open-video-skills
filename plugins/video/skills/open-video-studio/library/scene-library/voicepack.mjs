#!/usr/bin/env node
// Downloads the free voices once, about 160 MB, and checks every file against the sizes and hashes written here.
//   node voicepack.mjs [folder]        the default folder is ~/.cache/open-video-voices
// On a website, put the folder beside index.html and call it "voice".
// Speech model and voices: Kokoro-82M (Apache-2.0). Runs with ONNX Runtime Web (MIT). Pronunciation: eSpeak NG (GPL-3.0), used as a separate program.
import { createHash } from "node:crypto"; import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs"; import { homedir } from "node:os"; import { join, resolve } from "node:path"; import { pathToFileURL } from "node:url"; import { gunzipSync, inflateRawSync } from "node:zlib";
import { VOICES } from "./engine/voices.js";
export const HOME = process.env.OPEN_VIDEO_VOICES || join(homedir(), ".cache", "open-video-voices"), PACK = 1, PART = 31e6;
const KOKORO = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/", NPM = "https://registry.npmjs.org/";
const SOURCES = {
  model: [`${KOKORO}kokoro-v1.0.int8.onnx`, "sha256", "6e742170d309016e5891a994e1ce1559c702a2ccd0075e67ef7157974f6406cb", "hex"],
  voices: [`${KOKORO}voices-v1.0.bin`, "sha256", "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d", "hex"],
  runtime: [`${NPM}onnxruntime-web/-/onnxruntime-web-1.31.1.tgz`, "sha512", "5GeH+bWQ+HxM10z7erGlsWqryrwMbSvm/1tkIsKTT48g0fI19VXVVC435t4t7VsPdSQeS7NmuZPXrQ73k82URw==", "base64"],
  speech: [`${NPM}espeak-ng/-/espeak-ng-1.0.2.tgz`, "sha512", "Xe4YC7d/+O06zYpsqrJ3LpbETdL/IO8JrnAmWcQEMoRFmMLWU+2y2HnpEkOCnqZfb40MBDVyP4ppfusKdWbPcQ==", "base64"],
};
const get = async (name) => { const [url, kind, wanted, form] = SOURCES[name]; console.log(`Downloading ${url.split("/").pop()}`); const answer = await fetch(url); if (!answer.ok) throw new Error(`${url}: ${answer.status}`); const data = Buffer.from(await answer.arrayBuffer()); if (createHash(kind).update(data).digest(form) !== wanted) throw new Error(`${url} is not the expected file, so it was not used`); return data; };
const untar = (data, wanted) => { const tar = gunzipSync(data), found = {}; for (let at = 0; at + 512 <= tar.length && tar[at]; ) { const text = (from, size) => tar.toString("latin1", at + from, at + from + size).replace(/\0.*$/s, ""), size = parseInt(text(124, 12), 8) || 0, name = text(0, 100); if (wanted.includes(name)) found[name] = tar.subarray(at + 512, at + 512 + size); at += 512 + Math.ceil(size / 512) * 512; } for (const n of wanted) if (!found[n]) throw new Error(`${n} is missing from the download`); return found; };
const unzip = (zip) => { const files = {}; let end = zip.length - 22; while (zip.readUInt32LE(end) !== 0x06054b50) end--; for (let n = zip.readUInt16LE(end + 10), at = zip.readUInt32LE(end + 16); n--; ) { const how = zip.readUInt16LE(at + 10), size = zip.readUInt32LE(at + 20), length = zip.readUInt16LE(at + 28), name = zip.toString("utf8", at + 46, at + 46 + length), local = zip.readUInt32LE(at + 42), from = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28), raw = zip.subarray(from, from + size); files[name] = how ? inflateRawSync(raw) : raw; at += 46 + length + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32); } return files; };
const half = (v) => { const f = new Float32Array([v]), u = new Uint32Array(f.buffer)[0], s = (u >> 16) & 0x8000; let e = ((u >> 23) & 255) - 112, m = u & 0x7fffff; if (e <= 0) { if (e < -10) return s; m = (m | 0x800000) >> (1 - e); return s | ((m + 0x1000) >> 13); } return e >= 31 ? s | 0x7c00 : s + (e << 10) + ((m + 0x1000) >> 13); };

export const install = async (folder = HOME) => {
  const done = join(folder, "pack.json"); if (existsSync(done) && JSON.parse(readFileSync(done, "utf8")).pack === PACK) return folder; mkdirSync(folder, { recursive: true });
  const files = {}, put = (name, data) => { const path = join(folder, name); writeFileSync(`${path}.part`, data); renameSync(`${path}.part`, path); files[name] = data.length; };
  const model = await get("model"); for (let i = 0; i * PART < model.length; i++) put(`model-${i}.bin`, model.subarray(i * PART, (i + 1) * PART));
  const voices = unzip(await get("voices")); // one file for each language, in 16-bit numbers
  for (const group of new Set(VOICES.map((v) => v.from))) { const list = VOICES.filter((v) => v.from === group), out = new Uint16Array(list.length * 510 * 256); list.forEach((v, i) => { const npy = voices[`${v.id}.npy`], start = npy.length - 510 * 256 * 4; for (let n = 0; n < 510 * 256; n++) out[i * 510 * 256 + n] = half(npy.readFloatLE(start + n * 4)); }); put(`voices-${group}.bin`, Buffer.from(out.buffer)); }
  const o = "package/dist/", runtime = untar(await get("runtime"), [`${o}ort.wasm.bundle.min.mjs`, `${o}ort-wasm-simd-threaded.wasm`]); put("ort.js", runtime[`${o}ort.wasm.bundle.min.mjs`]); put("ort.wasm", runtime[`${o}ort-wasm-simd-threaded.wasm`]);
  const speech = untar(await get("speech"), [`${o}espeak-ng.js`, `${o}espeak-ng.wasm`, "package/LICENSE"]); put("espeak-ng.js", speech[`${o}espeak-ng.js`]); put("espeak-ng.wasm", speech[`${o}espeak-ng.wasm`]); put("espeak-ng-LICENSE.txt", speech["package/LICENSE"]);
  put("NOTICE.txt", `Free voices for films, collected by voicepack.mjs.\n\nmodel-*.bin, voices-*.bin: Kokoro-82M by hexgrad, Apache-2.0. https://huggingface.co/hexgrad/Kokoro-82M\n  Files from https://github.com/thewh1teagle/kokoro-onnx\nort.js, ort.wasm: ONNX Runtime Web 1.31.1 by Microsoft, MIT. https://github.com/microsoft/onnxruntime\nespeak-ng.js, espeak-ng.wasm: eSpeak NG, GPL-3.0-or-later; licence in espeak-ng-LICENSE.txt.\n  Source: https://github.com/espeak-ng/espeak-ng and https://github.com/ianmarmour/espeak-ng.js\n`);
  writeFileSync(done, `${JSON.stringify({ pack: PACK, files }, null, 1)}\n`); return folder;
};
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) { const folder = resolve(process.argv[2] || HOME); await install(folder); console.log(`The voices are in ${folder}`); }
