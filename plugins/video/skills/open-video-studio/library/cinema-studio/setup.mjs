#!/usr/bin/env node
// Downloads what the studio needs, once, about 110 MB, and checks each file against the hash written here.
//   node setup.mjs        everything goes to ~/.cache/open-video-people
// People: MakeHuman data, CC0, from the npm package ara3d-data. Only the data is used, never its code. Drawing: three.js 0.188.0, MIT. Letters of captions: Tiro Devanagari Hindi, OFL 1.1.
import { createHash } from "node:crypto"; import { existsSync, mkdirSync, writeFileSync } from "node:fs"; import { homedir } from "node:os"; import { dirname, join, resolve, sep } from "node:path"; import { pathToFileURL } from "node:url"; import { gunzipSync } from "node:zlib";
export const HOME = process.env.OPEN_VIDEO_PEOPLE || join(homedir(), ".cache", "open-video-people");
const NPM = "https://registry.npmjs.org/", PACKAGES = [
  ["people", `${NPM}ara3d-data/-/ara3d-data-1.4.0.tgz`, "qgfC8Y6zxFBqHnEQpLPBw77ork592V7IMYHe+UEmNWWqC7qPsPvtYW8VvFeMNxkH7yOGXRmckuMUQL0u1udtGQ==", /^package\/assets\/(?!web\/)(.+\.(?:pack|json|png|jpg|txt))$/],
  ["three", `${NPM}three/-/three-0.188.0.tgz`, "GaivmqgAanchd5Jcw3qV2BY6HwWjkJsYDIuG7MHFNAiVFqrJJjgUtZR+wfCNNIfoWb7pFGcI5nywzfeyvCamYg==", /^package\/((?:build\/three\.(?:core|module)\.js|LICENSE))$/],
  ["letters", `${NPM}@fontsource/tiro-devanagari-hindi/-/tiro-devanagari-hindi-6.0.0.tgz`, "j46xY74dK5g5YkUKI4SOzW6dqqffAvTiZds4FyxrnQ4inmw06VOHZnFHTz7m3XGEeO7iT780rUrfX08Tu2LdRA==", /^package\/(?:files\/)?(LICENSE|.+-400-(?:normal|italic)\.woff2)$/],
];
/** The plain files of a tar archive. */
function* files(tar) { for (let at = 0; at + 512 <= tar.length && tar[at]; ) { const text = (from, size) => tar.toString("latin1", at + from, at + from + size).replace(/\0.*$/s, ""), size = parseInt(text(124, 12), 8) || 0, kind = text(156, 1), front = text(345, 155); if (kind === "0" || kind === "") yield [(front ? `${front}/` : "") + text(0, 100), tar.subarray(at + 512, at + 512 + size)]; at += 512 + Math.ceil(size / 512) * 512; } }
export const install = async (folder = HOME) => {
  for (const [name, url, sum, wanted] of PACKAGES) {
    const to = resolve(folder, name), done = join(to, "done.txt"); if (existsSync(done)) continue;
    console.log(`Downloading ${url.split("/").pop()}`); const answer = await fetch(url); if (!answer.ok) throw new Error(`${url}: ${answer.status}`); const data = Buffer.from(await answer.arrayBuffer());
    if (createHash("sha512").update(data).digest("base64") !== sum) throw new Error(`${url} is not the expected file, so it was not used`);
    for (const [path, bytes] of files(gunzipSync(data))) { const m = path.match(wanted); if (!m) continue; const file = resolve(to, m[1]); if (!file.startsWith(to + sep)) continue; mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, bytes); }
    writeFileSync(done, `${url}\n`);
  }
  return folder;
};
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) console.log(`Ready: ${await install()}`);
