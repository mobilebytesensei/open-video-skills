---
name: scene-library
description: Turns a prompt or a template into a short animated film, using a big library of ready templates, characters, places, props, effects and actions. Use for quick animated greetings, explainers, adverts, kids stories, motivation and spooky shorts, for a video made on a template, and for a website that makes videos through the Claude API.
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

If the user wants a new look, a world that is not here, or very fine acting, use Animation Studio (`animation-studio`) instead. For spoken narration, make the voice with `voice-studio` and join it in `final-cut`.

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

**Other scripts:** captions use the fonts on the computer. If letters in Hindi, Tamil, Arabic or another script look like boxes on the sheet, get an open-licence font that has them, such as one from Noto or Fontsource, and pass it with `--font file.ttf`. On a website, load a web font for the languages you offer.

Rendering needs Node, ffmpeg and Playwright (`npm install playwright && npx playwright install chromium`). Without them, give the recipe and open it in `index.html`.

**Truth:** never put invented reviews, results, prices or facts in a film as if they were real. `customer-story` needs a real customer's own words.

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
2. Copy `engine/`, `director.js`, `templates.json`, `registry.json`, `skills.json` and `previews/` into the website. To follow updates, load `base` + path from `registry.json` instead, with a commit id in place of `dev` so that a change here cannot surprise the site.
3. Show the gallery from `registry.json`: `preview`, `title`, `category`, `tags`. Make a form from each template's `inputs`.
4. Send the visitor's idea to one of these:

| Address | Send | Get |
| --- | --- | --- |
| `POST /api/create` | `prompt`, and maybe `template`, `format`, `language`, `words` | Chooses the skill itself. `{ kind: "film", film }` or `{ kind: "text", skill, text }` |
| `POST /api/film` | The same | Always a film |

5. Play it, let the visitor edit words, and save a video with `record()` in the browser or `render.mjs` on a server.

```js
import { player, fill, record } from "./engine/index.js";
player(canvas, fill(template, { name: "Asha" }), { sound: true }).play();   // no API call needed
const { blob, extension } = await record(film);                            // plays once while it records
```

`create` can run films, and the text skills marked `"website": "text"` in `skills.json`. The other skills need a computer, voices or video tools, so show them as "open in the studio" and do not promise them on the website.

**Without a server,** such as on GitHub Pages, everything works except prompts: the gallery, the words in a template, sound and saving a video. An idea then finds the nearest templates. To add prompts, run `server.mjs` on a host for Node with `HOST=0.0.0.0` and `ALLOW_ORIGIN` set to the page's address, and put the server's address in the page's `scene-api` tag. Never put an API key in the page.

Before the site is public: keep the key in an environment variable on the server, add sign-in or limits for each visitor and a monthly spending limit, and set `ANTHROPIC_MODEL` to the model you want. `PER_MINUTE` in `server.mjs` is only a basic limit for one server.

## Recipe

`title`, `format` (vertical, wide, square), `captions`, `transition`, `accent`, `music`, and `shots`. Each shot has `seconds`, `world`, `light`, `effect`, `camera`, `caption`, `cast` and `props`. `schema.json` lists every allowed name. In a template, `{{name}}` is a field, and each one has an entry in `inputs`.

## Add to the library

For the shared collection, follow `CONTRIBUTING.md` in the repo. Never edit these files inside an installed plugin.

- **Template:** add it to `templates.json`. It needs its own idea and shape, not only new words. Keep it short, honest and useful with other subjects.
- **Character, place, prop or effect:** add it to `engine/cast.js` or `engine/world.js` beside the others, with the same outline and light. It must be your own design, never a known character, logo or real person. Every colour passes through `k`, so that it changes with the light.
- Then run `node build.mjs --previews`, look at the new previews, and run `python3 scripts/validate.py --fix`.
- `engine/stage.js` is the same file as in `animation-studio/kit/`. Change both together.
