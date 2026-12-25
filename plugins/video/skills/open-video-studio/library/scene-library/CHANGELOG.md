# Changes to the Scene Library

Versions follow three rules. A number at the end (2.0.1) fixes something. A number in the middle (2.1.0) adds parts or fields, and old recipes still look the same. The first number (3.0.0) means that a recipe may look or act differently, and this page says how. Parts are never removed: an old name stays as an alias in `engine/version.js`.

## Next

Nothing yet.

## 2.0.0

Old recipes still draw exactly the same pictures: all 78 cartoon templates of 1.0.0 were compared frame by frame, with no difference. **What changes for them is the sound:** every film now has the same loudness, the music makes room for the voice and for the turn of the story, and it ends on its home chord.

**New in a recipe** (every field is optional)

- `look`: seven art styles. `characters`: people, animals and things that the recipe designs. `voices` and `say`: a voice for a character through the film, and how to say a name.
- `mode: "long"` with `chapters`, for up to 400 shots. `brand`, with a logo, a handle and an end card.
- In a shot: `framing`, `focus`, `cuts`, `speed`, `pairs`, `elements`, `set`, `scene`, and the camera `scene`.
- For a character: `beats`, `holds`, `wears`, `intensity`, `facing`, `look`, `depth`. In `talk`: `action` and `react`.
- `made`, `meta`, `version` and `uses`.

**New parts:** 49 places (72 in all), 144 props (195), 29 actions (60), 6 faces (19), and 24 templates.

**New tools**

- `lint`, `repair`, `scriptCheck` and `openings`. `timing` and speech as plain data, without a browser.
- `film.shot(i)`, `film.still(i)`, separate sound tracks, and voices from another engine.
- `directScript`, `stageScript`, `series`, takes, and redoing one shot. `toTemplate`, `vary`, and swapping the hero, place and look of any template.
- `render.mjs`: one shot, a range of frames, several workers, a preview, a poster, a cast sheet, separate tracks, work without a network, `--fast` for compressing in the browser, and `--provider` for other voices: `supertonic` (ten free voices in 31 languages), `speech-app` (Voicebox, Mirli, VoiceStudio and similar apps) and `voice` (any program). A `.vtt` caption file that says which release and template made the film.
- `charai.mjs`: the people of a recipe as side-view characters for CharAI.
- `register()` and packs. A catalogue with a picture or sound for every part. Types, a recipe schema, and one-file bundles. `compare.mjs` and `check.mjs`. `HOST.md`.

**Changed**

- `schema()` asks the model for `look` and `wanted` as well. A stored copy of the old schema still works.
- `engine/draw.js` is the library without voices. `engine/index.js` still has everything.

## 1.0.0

The library before it had versions: the state of `dev` up to 25 December 2026.
