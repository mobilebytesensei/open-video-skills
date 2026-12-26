# Work on the Scene Library

One page for people and assistants who start here. The library's guide is `GUIDE.md`. Applications that use it read `HOST.md`.

## Where things are

| Folder or file | What it is |
| --- | --- |
| `engine/film.js` | Cleans a recipe (`normalise`) and builds the film (`createFilm`) |
| `engine/cast.js`, `world.js`, `more-props.js` | Characters and actions, places and effects, props as short drawings |
| `engine/staging.js`, `info.js`, `look.js` | Acting and camera inside a shot, information on the screen, art styles |
| `engine/new-looks.js`, `engine/sheru-*.js` | Eight more art styles; the family of Sheru Bhai with its places and its 3D scene (`engine/three.js` is a cut-down copy of three.js 0.188.0, MIT, loaded only when a film needs it) |
| `engine/sheru-tall*.js`, `heights.mjs` | The tall family: one body for all (`sheru-tall-body.js`, four units for a centimetre), the characters, their places, and the height chart |
| `engine/launch.js`, `engine/goods.js` | The 16 scenes of a product launch, and the 20 drawn products that stand in them |
| `character.js`, `engine/own.js`, `engine/saved.js` | A person's own characters, pictures and logo, and their own templates |
| `engine/adopt.js`, `needs.js`, `adopt.mjs` | What a template asks of a website, and whether a website may take a release by itself |
| `engine/solid.js`, `solid-stage.js`, `solid-figures.js`, `solid-sheru.js`, `solid-kit.js` | The style `real3d`: the entry that loads with the engine; the stage, camera and light; people and animals as bodies; the Sheru family as bodies, made from the `model` in `sheru-bodies.js` and `sheru-tall-body.js`; materials and shapes. The last four load only when a film needs them. A new character or prop is solid by itself. A pack can give its own model with `solid(kit)`: see `three-studio` |
| `engine/finishes.js`, `print3d.js`, `print3d-live.js`, `print3d/print.cpp` | The 22 materials of the 3D stage, such as `felt-3d`: the list; the way from the stage to the printer; the quick picture for players; the printer itself, a small path tracer in C++. `print3d/build.sh` turns it into `engine/print3d-code.js` and needs `clang` and `lld` |
| `engine/check.js`, `speech-data.js`, `version.js`, `packs.js` | Checks, speech as data, releases and old names, parts from outside |
| `engine/lengths.js` | How long a film of a template can be, and `shapeFor()`. Every rule about length is here |
| `engine/sound.js`, `speak*.js`, `voices.js` | Music and mix, the voice engine, who speaks how |
| `hook-rules.js`, `hook-engine.js` | The one home of the rules for hooks, and the open questions of a series. The prompts and `../hook-engine/references/levels.md` take their rules from here |
| `engine/epic-*.js` | The Gita and the Mahabharata: characters, movements, places, things, drawn scenes, and who speaks how |
| `engine/ramayana-cast.js`, `ramayana-beings.js`, `ramayana-places.js`, `ramayana-props.js`, `ramayana-voices.js` | The Ramayana: people, Vanaras, bears and birds, places, things and how each voice speaks. They stand on the body of `epic-body.js` |
| `engine/coverage.js` | Cuts a talk like an editor, when a film has `coverage` |
| `engine/voice-nature.js` | The nature and weight of each speaker, and the direction of each line for a voice that can act |
| `screenplay.js`, `screenplay.mjs` | Plain text in, a recipe out |
| `director.js`, `reading.js`, `host/` | Turns ideas and scripts into recipes, and the handoff to applications |
| `film-craft.js` | The one home of the rules for story, acting, camera, light, place, sound and cuts. `director.js` and the skill `film-craft` take them from here |
| `questions.js` | What holds for every question to the model: its name, its size limit, the part that never changes, `meter()`, and `fold()`, which keeps a schema small enough for a model |
| `answers.js` | Keeps answers for later, and sends the questions of many films in batches |
| `language.js` | A finished film in another language, with the same shots |
| `mend.js` | Finds the lines that break a rule, and writes only those again |
| `revise.js` | Changes a film after a written note, and sets how a character talks and moves |
| `series.js` | Plans a series and its episodes from a premise or a person's own story, and remembers new people |
| `retell.js` | Cuts a person's own story into the parts of the episodes, without a model |
| `host/stills.mjs` | Draws the pictures for `improve()` on a server |
| `blueprint.js` | The prompt that a visitor copies into any AI, and the reader of the answer |
| `writer.js`, `story.js` | One request in, a film out; somebody's own story, understood and completed first |
| `plot.js` | What happens in a film, asked for in the answer that writes it, and the comparison of two plots. `tests/plots.json` holds the real pairs behind its numbers |
| `sameness.js` | Finds a film that is too close to another one, and asks for a channel's own episodes of a starter |
| `panel.js` | Six imagined viewers who test the first three seconds of a story |
| `templates.json`, `taxonomy.json`, `labels/` | Written by hand |
| `reference/`, `tests/` | Films that must not change by accident, and tests |
| `names.json` | The name of each thing and the order in which a person chooses, in English and Hindi. The catalogue, `NAMES.md` and the gallery read it. Change a word here and nowhere else |
| `starters.json` | The ten series for new channels, with ten sample episodes in English and Hindi. They are for a preview, and not for publishing |
| `kinds.json` | The kind of video of each template, and its title in other languages. Every new template needs a row, or the release stops |
| `texts.json` | The words of each style and template for a public page, in English and Hindi. Every new style, and every new template without its language ending, needs a row, or the release stops |
| `type-skills/` | How to write each kind of video, one file for each row of `kinds` in `kinds.json`. Keep the headings and stay under 4,000 letters: the text goes into every request to the model |
| `registry.json`, `schema.json`, `recipe.schema.json`, `types.d.ts`, `since.json`, `skills.json`, `NAMES.md`, `previews/`, `samples/` | **Made by `build.mjs`. Never edit them by hand** |

## Take work

1. Comment on the issue: "I am taking this". One issue, one branch named for it (`issue-19-places`), one pull request with `Closes #19`.
2. An issue with no activity for a week is free again.
3. If two pull requests change generated files, the second one merges `dev`, takes either version of those files, and runs `node build.mjs --previews`. That always solves the conflict.

## Before a pull request

```bash
node build.mjs --previews     # after any change to parts or templates; then look at the new pictures
node check.mjs                # everything that must pass, and a comparison with dev
```

Paste the last line of `check.mjs` into the pull request. If old films changed, say why.

## What may only grow

These are a contract. Add to them, but never rename or remove without a new first number in the version: recipe fields, part ids, the fields of `host/host.schema.json`, the shape of `registry.json`, and the names that `engine/draw.js` exports. A part that needs a better name keeps the old one in `ALIASES` in `engine/version.js`.

Websites take each release by themselves, so nobody there reads the change first. `check.mjs` compares `catalogue.json` with `dev`, and the release workflow compares the whole release with the last one. Both stop when something is gone. When a template or a choice asks something new of a website, such as a new type of input or a new way to choose, name it in `NEEDS` in `engine/adopt.js`. A scene says it in its own `needs`. Websites that cannot do it yet then leave it out.

## Rules for drawings

- Draw from the time you are given and nothing else: no `Math.random`, no `Date`, no memory of the frame before. `hash(n)` gives a fixed "random" number.
- Pass every colour through `k()`, and draw solid shapes with `solid()`, so that light and styles work.
- Characters stand on y 0 and are about 260 high. Props stand on y 0. Nothing that belongs to somebody else.
- `engine/stage.js` is the source. `build.mjs` copies it to `animation-studio/kit/stage.js`.

## Add something

- **Prop:** one line in `engine/more-props.js`. The top of that file explains the letters.
- **Place:** `room()` or `outside()` in `engine/world.js` builds one from a colour, a floor and things that stand in it.
- **A new body part, coat or detail** of a character: look at it in `real3d` too.
- **Style** (an art style): an entry in `LOOKS` in `engine/look.js` with `paint`, `tint`, `fps`, `behind` and `after`, all optional.
- **3D style:** one entry in `FINISHES` in `engine/finishes.js`. It says what each part (`skin`, `hair`, `cloth`, `eye`, `ground` and so on) is made of, which lamps stand around the scene, and how the lens sees it. The top of that file explains the fields. No new code is needed, and it works with every template. Add its Hindi label, and put its name in `only` of the engine `3d` in `taxonomy.json`. To see it: `node render.mjs --template brave-mouse --style your-style --poster 4`.
- **Action or face:** a function of time in `ACTIONS`, or a row in `EXPRESSIONS`, in `engine/cast.js`.
- **Template:** see "Add to the library" in `GUIDE.md`. It must be its own shape, not new words on an old one: a different turn, number of speakers or way of ending. It must play, pass `lint`, and score 70 or more in the hook check, unless it is a prayer, a lullaby or an advert.
- **A template that a user made:** see "Propose a user's template" below.
- **Labels in a language:** a file in `labels/`, such as `ta.json`. Every new part needs a Hindi label in `labels/hi.json`, or the release stops. No two parts of a list may have the same label.
- **A new list or a new choice:** a row in `names.json` first, then the code. Keep an older word in `older`.

## Propose a user's template

Anybody can offer a template that they made on a website or with `toTemplate()`. Only its maker, or a website with the maker's yes, may propose it, and it becomes free for everyone under the MIT licence.

1. **Clean it.** `proposeTemplate(template, { title: { en, hi }, idea: { en, hi }, kind, purpose, mood, tags })` takes out pictures, logo, brand, recorded voices, notes of the website, web addresses, account names and phone numbers. A person of their own becomes one of the library's, with another name. `removed` lists all of that.
2. **Read it.** `look` has names and numbers that may still be personal. Only a person can decide that, so read every line. Fill in what `missing` names: a title and one sentence about the idea, both in English and Hindi, a `kind`, a `purpose`, a `mood`, and at least one input with a sample value.
3. **Send it.** Open the issue "New template" with the cleaned JSON, or a pull request: `template` goes into `templates.json`, and `kinds` into `templates` in `kinds.json`.

A maintainer reviews it like any other template. It has its own shape, plays, passes `lint` and scores 70 or more in the hook check. Nothing in it belongs to somebody else: no known characters, songs, brands or real private people. The words are true or clearly invented, and it is kind to everybody. The maintainer looks at the drawn pictures, and may change the words or the fields. A template can be turned down, and it still works for its maker.

## Releases

A maintainer cuts them. Move "Next" in `CHANGELOG.md` under the new number, change the number in `package.json` and `engine/version.js`, run `node build.mjs --previews` and `node check.mjs`, merge, and push the tag `scene-library-v2.1.0`, or open **Release the Scene Library** on the Actions page and press **Run workflow**. The workflow builds the files and attaches them to the release. Things that are merged but not released are listed under "Next".

## Recorded voices

The gallery plays recordings of every template. After a merge to `dev` that changes a line or a voice, the workflow **Record the voices** records those films again, and the gallery is published once more. You do not have to do anything. To hear it before: `node record.mjs --out spoken --only your-template`, then `node server.mjs`. The folder `spoken` is never committed.
