# The handoff between a host application and this library

For an application that already has channels, episodes, scripts, voices or rendering. The host never copies engine code: it pins a release, sends a package, and gets a plan back. The exact fields are in `host/host.schema.json` and `recipe.schema.json`.

## Who does what

| The host owns | The library owns |
| --- | --- |
| The idea, the script and the facts | Templates, looks and all parts |
| Voices, and which words are approved | Direction: places, cast, acting, camera, timing |
| Review, notes and approval | The drawing, the music and the sound effects |
| Model access and keys | The instructions and schemas for the model |
| Rendering machines, storage and publishing | Checks: `lint`, `scriptCheck`, `hookCheck` |

The host does not edit the staging of a recipe by hand. It uses `redo`, or changes the documented fields.

## The path

```js
import { plan, produce, redo } from "./scene-host.js";         // from the release. In the source it is host/host.mjs

const first = await produce(episode, { ask, templates });       // a package in, a plan out
const voices = await makeVoices(first.lines);                   // the host's own voices
const ready = plan(first.recipe, { speech: voices });           // the real timing
const next = await redo(ready.recipe, 3, "closer, and make her angry", ask, { speech: voices });
```

`ask` is the host's own model access: `async ({ system, prompt, schema }) => text or object`. Without it, a finished script is staged by simple rules that always give the same result. `node host/example.mjs --draw` runs the whole path with a made-up script, and the repo's checks run it too.

**A scene** has `narration` or `lines`. Two more fields help the picture:

- `shows`: what the viewer should see, such as "a lion asleep under a banyan tree". It guides the staging. Nobody says it, and it is never written on the screen.
- `screen`: a short text for the screen, such as "The sleeping king" or "100 days". The library chooses how and where it appears. It keeps off the faces, and `lint` says `face-covered` when there is no room.

A field that the library does not know is named in `plan.notes`, so nothing is lost without a word.

**The package:** `script` (scenes with narration and lines), or a `prompt`, or a `template` with `words`. Add `series`, `format`, `language`, `seconds`, `take`, `speech` and `meta` when you have them.

- `change` is what a viewer picked: `hero`, `place`, `look`, `music`, `accent` and so on (see `changes` in `registry.json`). It works for a script, a prompt and a template, and the words stay the same. `place` is used where the script names no place. A change that cannot be used is in `plan.notes`.
- `mode` is `short` or `long`. Leave it out: the library takes `long` when the script has more than 20 shots or a line over 200 letters. One line holds up to 600 letters, and `plan.notes` says so if a longer one is cut.
- `title` is the film's title. Left out, it is the start of the first line.

**Formats by name:** `parts().formats`, `adverts`, `deliveries` and `presenters` (also in `registry.json` under `parts`) are the shapes that a person picks: a talking head, a podcast clip, problem and answer, this or that. Each one has a `template` with that shape, and says which `style`, `closed`, `format` or place suits it.

**The big cast:** `who: "cast-0001"` to `"cast-2400"` works wherever a character is named: a shot, `series.cast`, `host` and `change.hero`. For a picker, read `cast.json` and cut the face from `previews/cast/{sheet}.webp` at its `column` and `row` (see `cast` in `registry.json`), or call `browseCast()`. A number is always the same person.

**Writing the script:** `parts().playbooks` (also `parts.playbooks` in `registry.json`) holds rules for the hook, the shape, the middle, the ending, sharing and honesty. `playbookText(["hook", "ending"])` gives them as text for your own prompt. `scriptCheck({ script }).structure` says what a finished script is made of: `mode`, `hook`, `proof`, `process`, `cta`, the line that `answer`s the opening, and `tips`. The ids are in `parts().structure`. It is a guess from the words, so help a writer with it and do not refuse a script.

**The plan:** `recipe`, `code` (changes when anything drawn or said changes, so use it as a cache key), `notes`, `lint`, `lines`, `timing`, `wanted` (parts that the package or the model named and the library does not have, with the part that was used instead), `check` and your `meta`, unchanged.

**A series** keeps the cast, voices, places, look, music and brand the same in every episode. The words of a script never pass through the model: it answers with line numbers, and the library puts the words back.

## Your own voices

Send one entry for each of `plan.lines`, in the same order. Only `seconds` is needed:

```json
[{ "seconds": 2.4, "levels": [0, 0.3, 0.8], "words": [{ "text": "Look", "from": 0, "to": 0.3 }] }]
```

`levels` is the loudness 30 times a second and moves the mouth. `words` times the captions. `mouth` and `strong` make it better if you know them. No sound is decoded. Then either mix the voice yourself over `--music-only`, or give `pcm` and `rate`.

## Render

```bash
node render.mjs film.json --speech lines.json --music-only --tracks sound/   # the picture, with music and effects
node render.mjs film.json --speech lines.json --shot 3                       # one shot, for review
node render.mjs film.json --speech lines.json --frames f --from 0 --to 449   # part of the frames, on any machine
node render.mjs film.json --speech lines.json --join f                       # put them together
node render.mjs film.json --fonts fonts/                                     # fill the font folder once, then work without a network
```

Frames depend on the time alone, so frames drawn apart are the same as frames drawn together. In your own renderer, `createFilm(recipe, { speech })` gives `draw(c, seconds)`, `shot(i)`, `still(i)`, `cues` and `settings`. It also works in a worker.

**Before the first frame**, call `await loadFonts(fontsFor(film.film))`, `await loadPictures(film.film)` and `await settle(film)`, in that order. A browser that has just started can draw the first frames a little differently. `settle` draws until the picture stays the same, and tells you in `changed` what was different. `render.mjs` does this by itself.

## Pickers, labels and results

- Build every picker from `catalogue` in `registry.json`: each part has a label, tags, a preview or sample, and the release that added it. A new part then appears without new code. Translated labels are in `labels/`. English is the fallback.
- Serve the pictures from your own address. Each `preview`, `sample` and `clip` is a path from the top of the release, so put your address in front of it and not `base` or `media`, which only work while the library's repository is public. After a download, run `sha256sum -c SHA256SUMS`: it lists every file.
- Save every plan's `wanted`. `node wanted.mjs plans/` prints the missing parts as a table for the issue form "Missing part".
- To say what worked, send rows with `template`, `hook`, `look`, `format`, `seconds`, `views`, `after3s` and `toEnd`. No personal data. Use the issue form "What worked".

## Upgrade

1. Read `CHANGELOG.md`. Saved recipes go through `migrate()` by themselves, and `made.release` says where each one came from.
2. Run `node compare.mjs --from scene-library-v2.0.0 --to scene-library-v2.1.0 your-recipes/`. It draws your films with both releases and shows what changed.
3. Pin the new release.

## Which file

| File | Use it for |
| --- | --- |
| `scene-host.js` | The handoff: `produce`, `plan`, `redo`, `takes`, `openings`, and the whole library. For a server or a module page |
| `scene-library.js`, `scene-library.min.js` | Drawing, checks, music and sounds, as a module |
| `scene-library.global.js` | The same, as a classic script that defines `SceneLibrary`. For a page that you build as text, with the engine inside a `<script>` |
| `scene-director.js` | Only the instructions and schemas for the model |
| `scene-library.d.ts`, `recipe.schema.json`, `host.schema.json`, `registry.json`, `templates.json` | Types, schemas and data |

Use one of the first four in a page, not two: each holds its own copy of the library, so a pack that you register in one is unknown to the other. None of them has voice code. The voice engine is separate in `voices/`, because one of its downloads, eSpeak NG, is under GPL-3.0.
