---
name: scene-library
description: Turns a prompt or a template into a short animated film, using a big library of ready templates, characters, places, props, effects, talking voices, music, fonts, closed captions and hooks. Use for talking characters, a talking host, an explainer or a narrator, for quick animated greetings, explainers, adverts, kids stories, motivation and spooky shorts, for a video made on a template, and for a website that makes videos through the Claude API.
license: MIT
metadata:
  author: mobilebytesensei
---

# Scene Library

A film here is a small JSON **recipe**: which place, who, what they do, what the caption says. The engine draws it. The same recipe plays in a web page and renders to MP4, with music and sounds, without any image or video AI.

- `registry.json`: every template with its prompt, fields and preview, and every part by name. Search this first.
- `templates.json`: the full recipes. `previews/`: one picture for each template.
- `director.js`: the instructions and schema for writing a recipe. **Read `system()` in it before you write one yourself.**
- `skills.json`: every skill in the studio, for websites. It is generated.

If the user wants a new look, a world that is not here, or very fine acting, use Animation Studio (`animation-studio`) instead. For a voice sample, stronger acting or another engine, use `voice-studio`, then `--speech` below.

## Choose a template

1. Search titles, tags, ideas and prompts in `registry.json` for the user's idea. Think about its shape, not only its subject: a tired battery can carry a film about burnout.
2. Show up to three, best first, each with its preview picture, one line on why it fits, and its fields. Offer "no template" too.
3. To browse, show the categories first, then their templates. `index.html` shows everything, moving: run `node server.mjs` and open the address.

## Make a film

1. Copy nothing by hand. If only the template's words change, render it with its fields:
   `node render.mjs --template birthday --set name="Asha" --set love="You laugh the loudest"`
2. For a new idea, write `film.json` in the user's project, following `system()` in `director.js`. Start from the nearest template's recipe, or from nothing. Use only names from `registry.json`.
3. Check one picture of every shot: `node render.mjs film.json --sheet --out sheet.jpg`. Look at it. Fix cut-off or overlapping characters, captions that are too long, and shots that look alike. Any `Note:` line means a name was wrong and was replaced.
4. Show the sheet. After a yes, render: `node render.mjs film.json --out film.mp4`. Add `--silent` if a voice or other sound comes later.

If the user said "just make it", choose the template and words yourself, check the sheet, and deliver the video without stopping. Say which template you used and what can be changed.

**Other scripts:** fonts are downloaded once, from Fontsource. If letters in Chinese, Japanese, Korean or another script look like boxes on the sheet, get an open-licence font that has them, such as one from Noto or Fontsource, and pass it with `--font file.ttf`. On a website, load a web font for the languages you offer.

Rendering needs Node, ffmpeg and Playwright (`npm install playwright && npx playwright install chromium`). Without them, give the recipe and open it in `index.html`.

**Truth:** never put invented reviews, results, prices or facts in a film as if they were real. `customer-story` needs a real customer's own words.

## Choose how it is told

Set `style`. Talking characters is the best choice for most ideas, because people stay for a conversation.

| `style` | What happens | Where the words go |
| --- | --- | --- |
| `characters` | Characters talk to each other, with real answers, jokes and looks | `talk` in each shot: `{ "by": 1, "say": "One percent! Again!", "face": "angry" }`. `by` is the place in `cast` |
| `host` | One character looks at the viewer and presents | `caption`. Name the character in `host` |
| `explainer` | A guide explains, on and off the screen | `caption`, with the guide in `host` |
| `story` | A narrator tells it, and characters join in | `caption`, and `talk` or `say` |
| `narrator` | One voice tells everything | `caption` |

Use camera `speaker` for talking shots. It goes close and follows the voice. A shot waits until its last line is over.

## Hook people in the first second

Every film needs a hook. `engine/hooks.js` has 24 kinds with examples, and `hookCheck(createFilm(recipe))` checks ten things that keep people watching, and says how to fix each one.

1. Write three first lines, each with a different kind of hook, at most 9 words. Show them, best first, and save the others in `openings`.
2. Start in the middle of something. No greeting, no introduction. `"hook": "punch"` adds a fast zoom and a hit, and is on unless the music is calm.
3. Run the check. Fix what fails, unless the film has a good reason, such as a quiet greeting.

Say honestly what this does: it gives a film a better chance. Nobody can promise that a video goes viral. After posting, look at how many people stayed past the first seconds, and change the hook before anything else.

## Music, sounds, fonts and captions

Names are in `registry.json` under `parts`, and `index.html` lets the user hear and see all of them.

- **Music:** 29 pieces in `music`. **Sounds:** 32 effects, up to 4 in a shot's `sounds`. All are made in code and free to use, also in videos that earn money.
- **Closed captions:** 13 styles in `closed`. They show the spoken words in time with the voice, and replace bubbles. An `.srt` file is saved beside the video. Word times are worked out from the length of each word, so they are close, not exact.
- **Fonts:** 56 in `font`. A script that the font does not have, such as Tamil, gets a matching one by itself.
- **The user's own audio:** on the page, they drop files under Add your own sound. A file becomes music, an effect or a spoken line with lip movement, or helps to find a library voice of the same height. They can also mix two voices into a new one. Files stay in their browser. In code: `createFilm(recipe, { sounds: { music, hits } })` with `openSound(file)`, and `speak(film, { own: { 0: file } })` for a recorded line.
- A real copy of someone's voice needs `voice-studio` and that person's permission. Use music only if the user may publish it.

## Give it voices

Characters, a host or a narrator speak, mouths follow the sound, and each shot waits for its last line. It is free and runs on the user's computer.

```bash
node voicepack.mjs                              # once: about 130 MB, checked and kept in ~/.cache
node render.mjs film.json --lines               # who says what, in which voice and language
node render.mjs film.json --voices              # everyone who speaks in this style
```

- **Chosen for you:** the language comes from the words, and each character gets a voice that suits it: a small bright one for a mouse, a deep one for a lion, an echo for a ghost.
- **Chosen by the user:** set `language` in the recipe, such as `en-in` for Indian English or `es-419` for Latin American Spanish. Set `narrator`, or `voice` for a character, to a name from `voices` in `registry.json`. `samples/` has a short recording of each one. A voice keeps its own accent in every language, so an Indian voice with English words gives an Indian accent.
- **41 voices and 119 languages and accents,** with an honest `quality`:
  - `natural`: American, British and Indian English, Hindi, Spanish, French, Italian and Brazilian Portuguese.
  - `close`: real voices borrowed for another language, such as Tamil, Marathi, Bengali, Urdu, Indonesian or Russian. Expect an accent and small slips. Ask someone who speaks it to check.
  - `basic`: understandable, but a robot voice, such as German, Turkish or Chinese. For work that matters, use `--speech`.
- **Any other voice:** run `--lines`, make one sound file for each line with `voice-studio`, ElevenLabs or a recording, name them in order (`01.wav`, `02.wav`), and run `node render.mjs film.json --speech folder`. Mouths and timing follow them too.

Changing the language changes how words are said. It does not translate them, so write the captions in the new language as well. Listen to the result before you deliver it.

## Use it on a website

The website's server asks Claude for a recipe. The page plays it. Ask what the website is built with, then adapt `server.mjs` and the snippet below to it. For current API details, check the Claude API documentation, because models and limits change.

```
Visitor picks a template and writes an idea
   → POST /api/create on your server      the API key stays here
   → Claude returns a recipe              structured output, only names from the library
   → normalise() checks it again          a wrong name can never break the page
   → player(canvas, film).play()          drawn in the visitor's browser
```

1. Try it: `ANTHROPIC_API_KEY=... node server.mjs`, then open the address it prints.
2. Copy `engine/`, `director.js`, `templates.json`, `registry.json`, `skills.json`, `previews/` and `samples/` into the website. For voices, also run `node voicepack.mjs path/to/website/voice`. To follow updates, load `base` + path from `registry.json` instead, with a commit id in place of `dev` so that a change here cannot surprise the site.
3. Show the gallery from `registry.json`: `preview`, `title`, `category`, `tags`. Make a form from each template's `inputs`.
4. Send the visitor's idea to one of these:

| Address | Send | Get |
| --- | --- | --- |
| `POST /api/create` | `prompt`, and maybe `template`, `format`, `style`, `language`, `words` | Chooses the skill itself. `{ kind: "film", film }` or `{ kind: "text", skill, text }` |
| `POST /api/film` | The same | Always a film |

5. Play it, let the visitor edit words, and save a video with `record()` in the browser or `render.mjs` on a server.

```js
import { player, fill, record, speak, normalise } from "./engine/index.js";
player(canvas, fill(template, { name: "Asha" }), { sound: true }).play();   // no API call needed
const { blob, extension } = await record(film);                            // plays once while it records

const speech = await speak(normalise(film).film, { onProgress });          // voices, made in the visitor's browser
player(canvas, film, { sound: true, speech }).play();                      // give the same speech to record()
```

The first visitor action that needs voices downloads the pack, and the browser then keeps it. Show the progress, and start it only from a button. Older phones may not have enough memory, so films must also work without it. eSpeak NG in the pack is GPL-3.0: keep `NOTICE.txt` and the licence beside the files.

`create` can run films, and the text skills marked `"website": "text"` in `skills.json`. The other skills need a computer, voices or video tools, so show them as "open in the studio" and do not promise them on the website.

**Without a server,** such as on GitHub Pages, everything works except prompts: the gallery, the words in a template, voices, sound and saving a video. An idea then finds the nearest templates. To add prompts, run `server.mjs` on a host for Node with `HOST=0.0.0.0` and `ALLOW_ORIGIN` set to the page's address, and put the server's address in the page's `scene-api` tag. Never put an API key in the page.

Before the site is public: keep the key in an environment variable on the server, add sign-in or limits for each visitor and a monthly spending limit, and set `ANTHROPIC_MODEL` to the model you want. `PER_MINUTE` in `server.mjs` is only a basic limit for one server.

## Recipe

`title`, `format` (vertical, wide, square), `captions`, `transition`, `accent`, `music`, `style`, `host`, `closed`, `font`, `hook`, `openings`, `language`, `narrator`, and `shots`. Each shot has `seconds`, `world`, `light`, `effect`, `camera`, `caption`, `cast`, `talk`, `sounds` and `props`. `schema.json` lists every allowed name. In a template, `{{name}}` is a field, and each one has an entry in `inputs`.

## Add to the library

For the shared collection, follow `CONTRIBUTING.md` in the repo. Never edit these files inside an installed plugin.

- **Template:** add it to `templates.json`. It needs its own idea and shape, not only new words. Keep it short, honest and useful with other subjects.
- **Hook, font, caption style, music or sound:** add it to `engine/hooks.js`, `fonts.js`, `captions.js` or `sound.js`. Fonts must be on Google Fonts and Fontsource with an open licence.
- **Character, place, prop or effect:** add it to `engine/cast.js` or `engine/world.js` beside the others, with the same outline and light. It must be your own design, never a known character, logo or real person. Every colour passes through `k`, so that it changes with the light.
- Then run `node build.mjs --previews`, look at the new previews, and run `python3 scripts/validate.py --fix`.
- `engine/stage.js` is the same file as in `animation-studio/kit/`. Change both together.
