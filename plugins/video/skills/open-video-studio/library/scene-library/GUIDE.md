---
name: scene-library
description: Turns a prompt or a template into a short animated film, using a big library of ready templates, characters, places, props, effects, voices that act feelings, music, fonts, closed captions, story shapes and three-second hooks. Use for a storyteller, talking characters, a talking host, a host with an explainer or with characters, or a narrator, for quick animated greetings, explainers, adverts, kids stories, motivation and spooky shorts, for a video made on a template, and for a website that makes videos through the Claude API.
license: MIT
metadata:
  author: mobilebytesensei
---

# Scene Library

A film here is a small JSON **recipe**: which place, who, what they do, what the caption says. The engine draws it. The same recipe plays in a web page and renders to MP4, with music and sounds, without any image or video AI.

- `registry.json`: every template with its prompt, fields and preview, and every part by name. Search this first.
- `templates.json`: the full recipes. `previews/`: one picture for each template.
- `director.js`: the instructions and schema for writing a recipe. **Read `system()` in it before you write one yourself.**
- `hook-rules.js` and `hook-engine.js`: the rules for hooks on every level, and the list of open questions of a series. The skill for people is `../hook-engine`.
- `screenplay.js`: a film with people who talk, written as plain text like a film script. `coverage` in a film lets the camera direct itself. For the Gita, Krishna and the Mahabharata use the skill `../gita-universe`.
- `film-craft.js`: the rules for story, acting, camera, light, place, sound and cuts. The skill for people is `../film-craft`.
- `watch.js`: the chapters of a long film, and a check that finds where nothing new happens. It is code only, and asks no model.
- `verses.js` and `verses-gita.js`: all 701 verses of the Bhagavad Gita in Sanskrit, and a check of quotes and verse numbers. **Never write a verse from memory:** `node verses.mjs show 2.47` prints it, and `node verses.mjs check film.json` finds a wrong word or number in a film.
- `HOST.md`: for an application that brings its own scripts, voices or rendering. `CONTRIBUTING.md` here: for people and assistants who change the library. `CHANGELOG.md`: what each release changed.
- `skills.json`: every skill in the studio, for websites. It is generated.
- `NAMES.md`: what each thing is called in English and Hindi, and the order in which a person chooses. **Use these words with the user.**
- `taxonomy.json`: the names of the visual types, purposes, moods and lengths.
- `sound.mjs`: lets another film skill use these acted voices, music and sounds: `node sound.mjs say lines.json out/`, then `mix`.

If the user wants a world or character that nobody could build from these parts, or very fine acting, use Animation Studio (`animation-studio`) instead. For a voice sample, stronger acting or another engine, use `voice-studio`, then `--speech` below.

## Two ways to start

Ask which one the user wants, unless the request already says it. The order and the words are in `NAMES.md`.

- **From a template:** kind, language, template, words, characters, place, style, voices, music, captions, colour, shape. Ask for the kind and the template. Everything after that is already filled in, so show it in one short list and let the user change what they like.
- **From their own story:** take the whole story first. Then ask only what the user wants to decide. Choose the rest for this story, and say what you chose.

## Choose a template

Templates of every visual type are listed together in `registry.json`, and sorted by:

| Field | Meaning |
| --- | --- |
| `visual` | How it looks and which skill makes it: `cartoon` (here), `documentary` (`documentary-studio`), `three-d` (`3d-studio`) |
| `purpose` | What it is for: story, true story, comedy, learning, business, motivation, family, greeting |
| `mood`, `told` | How it feels, and who speaks: a storyteller, characters, a host, a narrator, or nobody |
| `language`, `length` | The language of the words, and short, medium or long |

`visuals` in the registry gives the command that makes each type. `more` names other looks in the studio that have no templates.

1. Search titles, tags, ideas and prompts in `registry.json` for the user's idea. Think about its shape, not only its subject: a tired battery can carry a film about burnout.
2. Show up to three, best first, each with its preview picture, one line on why it fits, and its fields. Offer "no template" too.
3. To browse, ask for the kind first (`kinds.json`), then the language and the mood. Show only choices that have templates. `index.html` shows everything, moving: run `node server.mjs` and open the address.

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

Set `style`. Use `storyteller` for a story, `hostexplainer` for how or why something works, and `characters` for most other ideas.

| `style` | What happens | Where the words go |
| --- | --- | --- |
| `characters` | Characters talk to each other, with real answers, jokes and looks | `talk` in each shot: `{ "by": 1, "say": "One percent! Again!", "feel": "angry", "power": 90 }`. `by` is the place in `cast` |
| `storyteller` | One character tells the story with feeling, below the picture, while the story plays above | `caption`, with the teller in `host`. Put the teller in `cast` for the first shot, the turn and the end, and leave it out of the others. People in the story use `talk` |
| `hostexplainer` | A host talks to the viewer, then stays in a corner while things are shown | `caption`, with the host in `host`, and out of `cast` when things are shown |
| `hostcast` | A host presents, and characters answer and argue | `caption` for the host, `talk` for the others |
| `host` | One character looks at the viewer and presents | `caption`. Name the character in `host` |
| `explainer` | A guide explains, on and off the screen | `caption`, with the guide in `host` |
| `story` | A narrator tells it, and characters join in | `caption`, and `talk` or `say` |
| `narrator` | One voice tells everything | `caption` |

Use camera `speaker` for talking shots. It goes close and follows the voice. A shot waits until its last line is over.

## Direct it like a film

Every field here is optional. Use them where they help the story.

| To get | Set |
| --- | --- |
| **A documentary, a journey or years** | `scene` in a shot, in place of a world and people: `{ "draw": "board", "options": { "surface": "cork", "end": "all", "cards": [{ "kind": "photo", "text": "The station", "old": true, "photo": { "world": "station", "cast": [{ "who": "man" }] } }, { "kind": "date", "note": "MAY", "text": "1931" }] } }`. Kinds: `photo`, `portrait`, `frame` (all take `src` for a real picture), `paper`, `number`, `date`, `note`, `map`. `route` and `globe` take `places` with `name`, `note`, `lat`, `lon`; `timeline` takes `items` with `when`, `text`, `photo`; `dayarc` takes `items` with an hour in `when`, and one `photo`. Use style `narrator`, and only true facts and positions |
| **Something explained** | A shot with `scene: { draw: "flow", options: { title, steps: [{ icon, text, note }], at: 2 } }` and the spoken words in `caption`. Also `growth`, `loan`, `prices`, `versus`, `ranking`, `signs`, `journey`, `cutaway`, `spots`, `trend` and `crowd`: see `parts().scenes` for the options of each. Give every shot the same options and a higher `at`, with `transition: "cut"`, and the picture moves on by itself. Icons are prop names. Or start from a template with the id `explain-…` |
| **Words on the screen** | `scene: { draw: "layout", options: { layout: "points", design: "mint-code", title, points: ["…", "…"] } }`, with the spoken words in `caption`. 29 layouts and 60 designs: `parts().layouts` lists the slots of each and how many letters fit, and `parts().designs` the looks. `layoutFilm({ title, design, scenes: [{ say, layout, … }] })` makes the whole film. Keep one design in a film, and run `lint` |
| **A chat on a phone** | `scene: { draw: "phone", options: { contact, status, writing, clock, messages: [{ from: "them", text }, { from: "me", text }], at: 1 } }`. Give every shot the same messages and a higher `at`. A shot with `typing: "them"` and no words is a pause with three moving dots, and the next shot has `typed: true`. To hear both people, put them in `cast` and the message in `talk`, with style `characters` and `closed: "none"` |
| **Several pictures at once** | `scene: { draw: "screens", options: { tone: "camera", clock: "02:14:07", hot: 1, cards: [{ text: "CAM 1", photo: { world: "kitchen", light: "night", cast: [{ who: "cat" }], framing: "medium" } }, { text: "CAM 2", off: "NO SIGNAL" }] } }`. Two to four cards. `main: 2` lets the second picture grow to the full screen. For one screen cut in two, use `layout: "columns"` and no `tone`, and `join: true` in the last such shot takes the line away. Put the people who speak in `cast` too; their mouths do not move, so it sounds like a thought |
| **A diary that writes itself** | `scene: { draw: "diary", options: { date: "Day 1,204", text: "Today they left me *forever*.", photo: { world: "livingroom", cast: [{ who: "dog" }] }, turn: true } }`, with the same words in `caption`. Set a handwriting font, `patrick` or `kalam`, `closed: "none"`, and `look: "doodle"` for the drawings |
| **Only eyes in the dark** | `scene: { draw: "dark", options: { eyes: [{ x: 30, y: 38, feel: "scared" }, { x: 68, y: 33, look: "left" }], main: 1 } }`, with the people of the story in `cast`, so that they have voices. `main` is the pair that speaks. Give the last shot `photo` and `on: 1.6`, and the light goes on |
| **A product launch** | `scene: { draw: "product", options: { kind: "bottle", colour: "#2f7d5b", name: "Neem" } }`. 16 scenes: `product`, `lineup`, `layers`, `app`, `bento`, `unbox`, `wordmark`, `countdown`, `pricing`, `wipe`, `orbit`, `kinetic`, `pileup`, `release`, `keynote` and `action`. `parts().scenes` has the options of each. 20 products are drawn, such as `can`, `phone`, `watch` and `shoe`, and `src` takes a real photo or a real screen instead. The method, from the brief to the launch week, is in `../product-launch/GUIDE.md` |
| **A person from a big cast** | `who: "cast-0042"`: 2,400 people who do not exist, always the same by number. Find one with `browseCast({ region: "india", role: "teacher", sex: "f" })` in `engine/people.js`, or in `cast.json` |
| **Another art style** | `look` in the film: `cartoon`, `paper`, `doodle`, `pixel`, `shadow`, `clay`, `comic`, `soft3d` (like small vinyl toys), `real3d` (solid characters, places and props with real light and shadow, drawn with three.js), `ink`, `spotlight`, `popup`, `blocky`, `candy`, `glass`, `madhubani`, `warli`, `miniature`, `inkwash`, `woodblock`, `blueprint`, `anime`, `watercolour`, `chalk`, `neon`, `riso`, `truckart`, `embroidery`, `silentfilm`, `filmposter`. `suits` in the registry names six templates for each. Any recipe plays in any style. Only the recipe calls this field `look`; everywhere else, such as `--style clay` and `change.style`, the word is style |
| **Real 3D** | `look: "real3d"` on any recipe, or `--style real3d` on any template. All characters, props and trees become solid by themselves, and the lights of the film cast shadows. It needs WebGL; without a graphics card a frame takes about a second, so check a `--sheet` first and save with `quality: 0.5` for a draft. For your own 3D model of a character or a prop, or another kind of shape, read `../three-studio/GUIDE.md`. For films in Blender, use `../3d-studio/GUIDE.md` |
| **3D in a material** | `real-light`, `clay-3d`, `felt-3d`, `porcelain`, `brass-toys`, `wooden-toys`, `liquid-chrome`, `candy-glass`, `paper-3d`, `low-poly`, `marble`, `plush-velvet`, `knitted`, `neon-rain`, `film-noir`, `moon-mist`, `ink-cel`, `engraving`, `laser-scan`, `two-inks`, `sugar-icing`, `first-frost`, as `look` or `--style`. The same 3D stage as `real3d`, made of that material and lit for it. A sheet and a player show a quick picture. A saved film is drawn with real light. With `--workers 4` on four processor cores, 20 seconds of film take about 25 minutes, so say so first. `--print fast` takes about 12 minutes, but faces that are close to the camera can get rough edges. `--print best` is cleaner still, and `--print off` saves the quick picture. For a rarer look, read `../cpp-3d-films/GUIDE.md` |
| **The family of Sheru Bhai** | Grown-up animals of the jungle Sundarvan, for a Hindi series. Upright and talking: `sheru` (lion, the hero), `hirani` (deer, fearless), `bunty` (monkey, bad ideas), `shamsher` (tiger, teases), `golu` (bear, cries), `kesari` (old lion, strict uncle), `rani` (lioness, mother), `shera` (black panther, rival), `kaalu` (hyena, villain), `chinki` (squirrel, reports the news), `dadi` (old tortoise, riddles and tales), `barasingha` (wise stag). On four legs: `sheru-wild`, `rani-wild`, `shamsher-wild`, `shera-wild`, `hirani-wild`; in a tall picture show one, or two with `size: small`. Places: `sheru-adda`, `lotus-pond`, `chai-tapri`, `kaala-pahad`. Real 3D: the scene `sheru-3d` with any of the first nine. Silent film cards: `sheru-card`. Templates that start with `sheru-` show each kind of film. Sheru is loud with everyone and shy with Hirani; nobody is hunted or hurt on screen |
| **The tall family of Sheru Bhai** | The same jungle with grown-up bodies on one scale, for love stories and drama: `tall-sheru` (205 cm, red gamcha and brass bell; `tall-sheru-classic` has sunglasses and a chain), `tall-hirani` (184), `tall-shamsher`, `tall-golu`, `tall-shera`, `tall-kaalu`, `tall-bunty`, `tall-kesari`, `tall-rani`, `tall-chinki`, `tall-dadi`, `tall-barasingha`, `tall-mishti` (bear, makes sweets, for Golu) and `tall-bijli` (leopard, mends engines, for Shamsher). Do not mix them with the first family in one film. Places: `sheru-ghar`, `hirani-ghar`, `jhoola-bagh` (a swing garden), `mishti-bhandar` (a sweet shop). `node heights.mjs` draws their height chart |
| **Cuts like a real film** | `camera: "scene"`: everyone first, then closer on each speaker, and the listener's face after a strong line |
| **A chosen picture** | `framing`: `wide`, `full`, `medium`, `close`, `extreme`, `two`, `over`, `lying` (the face of somebody who lies down). `focus`: `"2"` for the second person, `"prop1"` for a prop. `cuts`: `[{ "at": 2, "framing": "close", "focus": "2" }]` changes it inside the shot |
| **Acting inside a shot** | `beats` on a character: `[{ "at": 1, "to": 40 }, { "at": 3, "action": "sit" }, { "line": 2, "face": "shocked" }]`. `line` starts it with that spoken line, which is safer than seconds |
| **Two people together** | `pairs`: `[{ "kind": "give", "a": 2, "b": 1, "what": "mug", "at": 3 }]`. Also `handshake`, `hug`, `highfive`, `chase`, `argue`, `comfort` |
| **Things in hands, and where they look** | `holds`, `wears`, `facing`, `look`, `intensity` (0 to 1), `depth` (-100 behind, 100 in front). In `talk`: `action` for the speaker, `react` for the listener |
| **Information on the screen** | `elements`: `title`, `number`, `list`, `compare`, `bars`, `line`, `progress`, `map`, `quote`, `stamp`, `lower`, `icon`, `arrow`, `circle`, `picture`. Leave the caption empty where a list or chart is shown |
| **A changed place** | `set`: `{ "sign": "RAO SWEETS", "crowd": 40, "colour": "#5fa3e0", "state": "messy" }` |
| **A brand** | `brand`: `{ "name", "handle", "logo", "end": "Fresh every morning", "corner": "top-right" }`. `end` adds an end card |
| **A film over 90 seconds** | `mode: "long"`, with `chapters`: `[{ "shot": 1, "title": "The house", "music": "calm" }]`. Up to 400 shots |

**Their own cast.** Describe people, animals and things in `characters`, then use the name in `who`. They look the same in every shot. Show `node render.mjs film.json --cast` for approval: every character in every face.

```json
"characters": { "asha": { "builder": "person", "age": "teen", "style": "bob", "top": "hoodie", "colour": "#3fa7a0", "glasses": "#222222", "extras": ["headphones"] },
                "mochi": { "builder": "animal", "ear": "long", "tail": "bush", "colour": "#c9d8f0" } }
```

The choices are in `parts.design` in `registry.json`, and every field is in `recipe.schema.json`. Do not copy a known character or a real person.

**A script that is already written.** Never retype it. `directScript({ script, series }, ask)` in `director.js` adds places, cast and camera, and keeps every word. `stageScript` does it by simple rules, without a model. `series` keeps cast, voices, places and style the same in every episode. `takes` gives several stagings, and `redoShot(recipe, 3, "closer, and make her angry", ask)` changes one shot only. Check the script first with `scriptCheck`.

**Any template can change** its hero, place, style, shape, colour, music and voice: `node render.mjs --template lost-star --hero panda --place beach --style clay`. Any other role too: `--role moon=owl`. `toTemplate(recipe)` turns a finished film into a template.

**Before you show it,** run `node render.mjs film.json --lint`. It finds people who overlap or are cut off, words that are too fast or too long, missing speakers and more, and says how to fix each. `repair(recipe)` fixes the simple ones without changing a word. Still look at the sheet.

**A long film on several computers:** `node render.mjs --template NAME --voices --prepare film/` makes the voices and the sound once. Copy the folder to each computer, draw a part there with `node render.mjs film/ --part 1/4 --workers 4`, copy every `film/frames` together, and join them with `node render.mjs film/ --join film/frames`. The picture is the same as from one computer, and slow shots are shared evenly. For films of this collection, a maintainer can start the workflow "Save a film" on GitHub.

**Quicker work:** `--preview` is small and fast, `--shot 3` makes one shot, `--workers 2` uses more of the computer, `--fast` lets the browser compress the film itself, `--poster` makes a cover, and `--tracks folder` saves voice, music and effects apart. On two processor cores without a graphics card, one second of film takes about 2.8 seconds to draw in vertical, 2.6 in wide and 1.5 in square, with one worker. Two workers need about 40% less.

**Not in the library?** Use the nearest part, tell the user, and keep a list. `register()` and `--pack folder` add parts from outside: copy `packs/sample`.

**Someone has to walk past, seen from the side?** `node charai.mjs film.json --out films/walk/skins`, run here, turns the people that the recipe designs into side-view characters for `../charai`. Draw that shot there, render it at the same size and speed, and join it to the other shots with ffmpeg.

 A pack is code, so read one before you load it.

## Hook people in the first three seconds

All hooks come from [`hook-engine`](../hook-engine/GUIDE.md): the opening, what people hide, the question at the end of each scene, and how the camera keeps it open. Read its [first three seconds](../hook-engine/references/first-three-seconds.md) before you write a first line. Every kind of film gets such an opening, an explainer, a quiz and the news too. In this library it is built like this:

1. Write six first lines, each a different kind from `HOOKS` in `engine/hooks.js`, and keep the one that passes the check on that page.
2. Build the first shot from three things at once, in `open`:
   - `event`: what happens on the screen before a word is understood. There are 14, such as `peek` (the worst moment first, then a rewind), `eyes`, `freeze`, `giant` and `crack`. For `peek`, `shot` is the number of the shot to show.
   - the spoken line, said with a strong feeling
   - `words`: two to five big words that work without sound and do not repeat the line
   - `clear`: true when the first shot has a heading, a chart or other words. It darkens the picture behind the big words. `lint` finds this as `words-on-words`, and `repair` sets it.
3. Save three other ways to open it in `openings`, each `{ "say", "words", "event" }`.
4. Run `hookCheck(createFilm(recipe))`, which gives a score out of 100 and says how to fix each weak point. Then judge the line yourself, because a score cannot hear whether a line is good.
5. Keep the promise. The end must answer the first line, with something better than the viewer's guess.

In the later shots, use three or four of the ways to shoot a question in `../hook-engine/references/levels.md`. It names the fields of a recipe for each.

For a whole script or a flop, use the skills made for it: `virality` (what happens on the screen), `viral-hooks` (100 formulas), `storytelling` and `retention-story-scripting`.

Say honestly what this does: it gives a film a better chance. Nobody can promise that a video goes viral. After posting, look at how many people stayed past the first seconds, and change the hook before anything else.

## Shape the story

When the user tells a story of their own, do `../story-first/GUIDE.md` first: understand it, complete it and repair it. Then design the film from it.

Choose one of the ten in `STORIES`, in `engine/hooks.js`. Each beat has its feeling, camera and light, so the story and the direction are one plan. Join beats with "but" and "therefore", never "and then". Write the last line before the first. Ask a new question before you answer the old one.

## Act the feelings

Every spoken line has a feeling. It changes the voice, the face, the hands, how the listener looks, and how close the camera comes.

- **By itself:** with nothing set, the feeling is read from the words, the marks, the scene and the lines before, in English and Hindi, and more simply in Spanish, French, Italian and Portuguese. The page shows each choice, and the user can change it. The language comes from the words too, and stays as chosen if the user picks one.
- **When you write the recipe,** set `feel` and `power` (0 to 100) for each line in `talk`, and on the shot for its caption. There are 22, such as `secret` (a real whisper), `crying`, `menace`, `sly` and `suspense`. Let them change, and climb to one peak near three quarters. The feeling may go against the words.
- **Marks in a line:** `*stars*` stress a word, `…` makes a pause that hurts, and `[laughs]`, `[gasps]`, `[sighs]`, `[sobs]` or `[hmm]` at the start or end makes that sound. Marks are never shown.

How it works: the free voice model, Kokoro, has no setting for feelings. `openvoice.mjs` opens its pitch, loudness, length and breath, sound by sound, and `engine/feelings.js` plays them like an actor. It also gives the time of every sound, so lips and captions follow the real words.

Limits: it is clear acting, not a film star. Sadness, joy, fear and whispers come through best; anger is weaker. Languages with a `basic` voice only change pitch, speed and tone. For the strongest acting, make the lines with ElevenLabs or `voice-studio` and use `--speech`. Always listen before you deliver.

## Music, sounds, fonts and captions

Names are in `registry.json` under `parts`, and `index.html` lets the user hear and see all of them.

- **Music:** 29 pieces in `music`. **Sounds:** 32 effects, up to 4 in a shot's `sounds`. All are made in code and free to use, also in videos that earn money.
- **Closed captions:** 17 styles in `closed`. They show the spoken words in time with the voice, and replace bubbles. An `.srt` file is saved beside the video. Natural voices give the time of each word. For other voices and recordings, times are worked out from the length of the words, so they are close, not exact.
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
- **A name said wrongly:** `say` in the film: `{ "Xiaomi": "Shao-mee" }`. Captions keep the real spelling. `voices`: `{ "grandma": "hf_beta" }` keeps a voice for a character through the film.
- **Another voice engine in a page:** `speak(film, { provider })`. The provider gets the words, language, feeling and power of each line, and returns the sound.
- **Ten more free voices for a video file:** `--provider supertonic`. Supertonic 3 speaks 31 languages, needs about 130 MB once, and no graphics card. Offer it for Hindi when the film has more than two women or two men, and for German, Turkish, Polish, Japanese, Korean, Vietnamese and others that are `basic` above. It does not whisper, laugh or sigh, so keep the built-in voices for strong acting. It does not speak Tamil, Telugu, Bengali and most other Indian languages. Its licence allows commercial films, but the film or its description must say that the voice is made by a machine, and it must never imitate a real person without consent. Tell the user both.
- **Natural voices for 17 Indian languages:** `--provider svara`. Svara-TTS v1 speaks Hindi, Bengali, Marathi, Telugu, Kannada, Tamil, Gujarati, Malayalam, Punjabi, Assamese, Nepali, Bhojpuri, Maithili, Magahi, Chhattisgarhi, Sanskrit and Indian English, with one woman and one man in each. It acts happy, sad, angry, afraid and surprised, and its licence, Apache-2.0, allows commercial films. **Offer it first for a film in one of these languages that people will post.** It needs Python and about 2 GB once, and about a minute for each line on an ordinary computer. `host/svara.mjs` says what to install. The recorded Hindi films of the gallery have these voices already.
- **A voice app that is open on the user's computer:** `SPEECH_VOICES="grandma=Nani,default=Asha" node render.mjs film.json --provider speech-app`. It finds Voicebox, Mirli (Soundbox) and VoiceStudio, or any address in `SPEECH_URL`. Name the model in `SPEECH_MODEL`. **The licence of the model decides whether the film may be sold, not the licence of the app:** Chatterbox Multilingual (MIT) and VoxCPM2 (Apache-2.0) allow it and speak Hindi; OmniVoice weights do not allow it. Look at the model's own page before you say yes. Clone a voice only with the consent of its owner.
- **Any other voice program:** `VOICE="my-voice --lang {language} --out {out} {text}" node render.mjs film.json --provider voice`.
- **Any other voice:** run `--lines`, make one sound file for each line with `voice-studio`, ElevenLabs or a recording, name them in order (`01.wav`, `02.wav`), and run `node render.mjs film.json --speech folder`. Mouths and timing follow them too.

Changing the language changes how words are said. It does not translate them, so write the captions in the new language as well. Listen to the result before you deliver it.

## Write any kind of video

Every kind has a skill in `type-skills/`: story, kids, explainer, documentary, true-story, facts, news, how-to, comparison, quiz, motivation, devotional, comedy, product, launch and greeting.

1. Find the kind of the request in `kinds.json`, and read `type-skills/<kind>.md`. If two fit, take the one that matches what the viewer should feel or do.
2. Choose a template of that kind whose **shape** fits. Its sample subject does not matter.
3. Write every field new, in the language of the request. Lines of the template that are not fields must change too, when they belong to the sample.
4. Go through **Check** and **Never** of the skill. Look up each fact that is not common knowledge, and tell the user which ones you could not check.
5. Make the film, and look at the sheet.

An app does the same with one call: see "One sentence in, a film out" in `HOST.md`.

## Use the person's own characters and pictures

When somebody wants to be in the film, or has a mascot, a shop photo or a logo, do not search the library for the nearest thing. Make their character with `characterFrom("a baker called Asha, curly brown hair, green apron")` in `character.js`, change what is not right yet, and look at it with `drawCast`. Put it in the recipe's `characters`, or in `change.own`. A photo is only a guide for hair, clothes and colours: ask first if the person in it agrees. Do not draw a known character or a public person.

`fill(template, words, { own, host, pictures, logo })` puts them in: `host` is who presents, `pictures` go behind or beside the people, and `logo` sits in a corner of every shot. See "Your own characters" and the two parts after it in `HOST.md`.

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
2. Copy `engine/`, `type-skills/`, `director.js`, `writer.js`, `story.js`, `panel.js`, `hook-rules.js`, `hook-engine.js`, `watch.js`, `film-craft.js`, `verses.js`, `verses-gita.js`, `questions.js`, `answers.js`, `language.js`, `blueprint.js`, `mend.js`, `revise.js`, `series.js`, `character.js`, `onefile.mjs`, `catalogue.mjs`, `browser.mjs`, `kinds.json`, `names.json`, `texts.json`, `reading.js`, `templates.json`, `registry.json`, `skills.json`, `previews/` and `samples/` into the website. For voices, also run `node voicepack.mjs path/to/website/voice`. To follow updates, load `base` + path from `registry.json` instead, with a commit id in place of `dev` so that a change here cannot surprise the site.
3. Show the gallery from `registry.json`: `preview`, `title`, `visual`, `purpose`, `mood`, `tags`. Only templates with `plays: "browser"` play in the browser. For the others, show the sample in `clip`, because they are drawn on a computer. Make a form from each template's `inputs`.
4. Send the visitor's idea to one of these:

| Address | Send | Get |
| --- | --- | --- |
| `POST /api/create` | `prompt`, and maybe `type` (a kind of video), `template`, `format`, `language`, `words`, `facts`, `avoid`, `tone` | Chooses the job, the type and the template itself. `{ kind: "film", type, template, film, words, facts, problems }` or `{ kind: "text", skill, text }` |
| `POST /api/film` | The same | Always a film |
| `POST /api/language` | `film`, `language`, and maybe `names` | `{ film, words, problems }`: the same shots with new words |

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

Before the site is public: keep the key in an environment variable on the server, add sign-in or limits for each visitor and a monthly spending limit, and set `ANTHROPIC_MODEL` to the model you want. `ANTHROPIC_SMALL_MODEL`, such as `claude-haiku-5-5`, answers the simple choices for less. Leave it out until you have compared its choices with those of the large model. The log has one line for each question, with its real tokens. `PER_MINUTE` in `server.mjs` is only a basic limit for one server.

## Recipe

`title`, `format` (vertical, wide, square), `captions`, `transition`, `accent`, `music`, `style`, `host`, `closed`, `font`, `hook`, `open` (`event`, `words`, `shot`), `openings`, `language`, `narrator`, and `shots`. Each shot has `seconds`, `world`, `light`, `effect`, `camera`, `caption`, `feel`, `power`, `cast`, `talk`, `sounds` and `props`. `schema.json` lists every allowed name. In a template, `{{name}}` is a field, and each one has an entry in `inputs`.

## Add to the library

For the shared collection, follow `CONTRIBUTING.md` in the repo. Never edit these files inside an installed plugin.

- **Template:** add it to `templates.json` here, or in `documentary-studio` or `3d-studio`, with a `purpose` and `mood` from `taxonomy.json`. For those two, also add a picture, `previews/<id>.jpg` (432 pixels wide), and a sample film under 1 MB, `media/clips/<id>.mp4` in the repo. It needs its own idea and shape, not only new words. Keep it short, honest and useful with other subjects.
- **Hook, story shape, opening event, feeling, font, caption style, music or sound:** add it to `engine/hooks.js`, `openers.js`, `feelings.js`, `fonts.js`, `captions.js` or `sound.js`. Fonts must be on Google Fonts and Fontsource with an open licence.
- **Character, place, prop, action, style or effect:** see `CONTRIBUTING.md` in this folder. It must be your own design, never a known character, logo or real person. Every colour passes through `k`, so that it changes with the light.
- Then run `node build.mjs --previews`, look at the new previews, and run `node check.mjs`.
- `engine/stage.js` is the source of the file in `animation-studio/kit/`. `build.mjs` copies it.
