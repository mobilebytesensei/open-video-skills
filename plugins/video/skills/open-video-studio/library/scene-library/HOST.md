# The handoff between a host application and this library

For an application that already has channels, episodes, scripts, voices or rendering. The host never copies engine code: it pins a release, sends a package, and gets a plan back. The exact fields are in `host/host.schema.json` and `recipe.schema.json`.

## Who does what

| The host owns | The library owns |
| --- | --- |
| The idea, the script and the facts | Templates, styles and all parts |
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

`ask` is the host's own model access: `async ({ system, prompt, schema, effort }) => text or object`. `effort` is `"low"` when the question is only a choice: pass it on as `output_config.effort`. Current Claude models think before they answer, and that thinking counts towards `max_tokens`, so allow at least 48,000 for a whole film and stream the answer. A film in Hindi needs more than one in English. Without it, a finished script is staged by simple rules that always give the same result. `node host/example.mjs --draw` runs the whole path with a made-up script, and the repo's checks run it too.

**Spend fewer tokens.** Each question also has three fields that `ask` may use. A host that ignores them loses nothing.

| Field | What to do with it |
| --- | --- |
| `task` | Write it in your log, next to the `usage` of the answer. Then you see what each kind of question costs: `choose`, `words`, `film`, `shot`, `script`, `story`, `viewers`, `openings`, `mend`, `change`, `look`, `series`, `hooks`, `character`, `templates` |
| `shared` | `system` begins with exactly this text in every question of the task. Send `system` as two blocks, `shared` and the rest, each with `cache_control: { type: "ephemeral" }`. The long manual of a film is then remembered for all types of film together. It helps only when questions follow each other within minutes |
| `size` | `"small"` marks a simple choice. A small model may answer it. Compare its answers with those of your usual model first, in every language that you offer |

**A schema that a model refuses.** Claude, and other models that promise to follow a schema, turn it into a grammar first, and refuse one that is too large: `Schema is too complex`. The library keeps every schema small. Details of a film, such as beats, cuts and elements, come back as lines of text (`at 1.5 | action wave | face happy`), and `create()`, `direct()`, `directScript()` and `redoShot()` read them. So pass the answer on as it is, and take a film only from what they return, never from the answer of the model. `sizeOf(question.schema)` says how large a schema is, and no question goes above `FITS`.

If a model still refuses a schema, send the same question again without one: `ask(q)` first, then `ask(plainly(q))`, which puts the schema in the text. This is safe, because the library checks every answer again. Do the same when Claude stops with `schema_enforcement_failed`: throw that answer away first. `server.mjs` does both. `schema({ full: true })` is the whole form of a recipe. It is for reading and checking, and too large to send to a model.

**Shorter schemas.** `once(schema)` writes each long list of names one time, in `$defs`, and points to it with `$ref`. Exactly the same answers fit. The library does not do this by itself, because another model, or a schema converter on the way, may not know `$ref`. Test yours first. Only the question `words` has always used it, for a template in which the user picks a prop or a character.

`meter(ask)` gives back an `ask` that counts: `const ask = meter(mine)`, make a film with it, then read `ask.rows` and `ask.total()`. It counts letters, and the model's own `usage` has the tokens.

**Craft rules for your own questions.** `craftRules(["acting", "camera", "light"])` gives short rules as text, for a question that you send yourself, such as one about a trailer. `CRAFT` and `MOMENTS` have them as data. The questions of the library have theirs already.

**The camera of a new film.** `create()` films each talk like a crew: closer on a strong line, and on the face that listens. `change: { coverage: "none" }` leaves that out, and `"cinema"`, `"reel"` or `"action"` choose the way. Pass `made.change` on when you fill the template again yourself, so that the pictures stay the same.

**Keep answers.** `keepAnswers(ask, store)` gives back an `ask` that looks in your store first. `store` has `get(key)` and `set(key, answer)`: a `Map`, or a table in your database.

```js
const ask = keepAnswers(mine, store, { more: "claude-sonnet-5-6" });                          // the model's name is part of each key
const own = keepAnswers(mine, store, { more: `${model} ${user}`, tasks: ["story", "language"] }); // answers for one person
```

It keeps only the simple choices (`choose`, `templates`, `job`) unless you name other `tasks`. Do not keep `film` or `words` for everybody: two people with the same wish would get the same film. The key is a hash of the whole question, so a new release or a changed prompt never finds an old answer. `keyOf(question, more)` gives the key alone.

**Many films at once, for less.** For work that can wait, `together(jobs, sendAll)` runs many films side by side and gathers their questions, so that each round is one batch. Anthropic sells message batches at half the price, and most are ready within an hour. A film needs two to five rounds.

```js
const made = await together(episodes.map((e) => (ask) => create(e, { ask, films, kinds, skills, catalogue })), sendAll);
made[0].value;   // what create() gives, or made[0].error for that film alone

const sendAll = async (questions) => {                       // with @anthropic-ai/sdk
  let batch = await client.messages.batches.create({ requests: questions.map((q, i) => ({ custom_id: `q${i}`, params: { model, max_tokens: 48000,
    system: q.system, messages: [{ role: "user", content: q.prompt }], output_config: { format: { type: "json_schema", schema: q.schema }, ...(q.effort && { effort: q.effort }) } } })) });
  while (batch.processing_status !== "ended") { await new Promise((r) => setTimeout(r, 60000)); batch = await client.messages.batches.retrieve(batch.id); }
  const answers = questions.map(() => new Error("no answer"));
  for await (const { custom_id, result } of await client.messages.batches.results(batch.id))
    if (result.type === "succeeded" && result.message.stop_reason === "end_turn") answers[custom_id.slice(1)] = result.message.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  return answers;
};
```

The rounds live in the memory of your program. If it stops, the films that were not ready start again.

**A scene** has `narration` or `lines`. Two more fields help the picture:

- `shows`: what the viewer should see, such as "a lion asleep under a banyan tree". It guides the staging. Nobody says it, and it is never written on the screen.
- `screen`: a short text for the screen, such as "The sleeping king" or "100 days". The library chooses how and where it appears. It keeps off the faces, and `lint` says `face-covered` when there is no room.

A field that the library does not know is named in `plan.notes`, so nothing is lost without a word.

**The package:** `script` (scenes with narration and lines), or a `prompt`, or a `template` with `words`. Add `series`, `format`, `language`, `seconds`, `take`, `speech` and `meta` when you have them.

- `change` is what a viewer picked: `hero`, `characters`, `place`, `style`, `music`, `accent` and so on (see `changes` in `registry.json`; leave out a row with `deprecated`). It works for a script, a prompt and a template, and the words stay the same. `place` is used where the script names no place. A change that cannot be used is in `plan.notes`.
- **`style` is the one word for the art style**: in `change`, in `series`, in `open()`, in `catalogue.json` and in `previews/parts/styles/`. Until 2.30.0 some of these said `look`. `change.look`, `series.look` and `previews/parts/looks/` still work, but use `style` in new code. Two places inside the library keep the older name, because `style` already means something else there, how the story is told (`story`, `narrator`, `host`…): the field `look` of a finished recipe, and the list `looks` in `registry.json`. If you build your screens from `catalogue.json`, you never meet them.
- `mode` is `short` or `long`. Leave it out: the library takes `long` when the script has more than 20 shots or a line over 200 letters. One line holds up to 600 letters, and `plan.notes` says so if a longer one is cut.
- `title` is the film's title. Left out, it is the start of the first line.

**Formats by name:** `parts().formats`, `adverts`, `deliveries` and `presenters` (also in `registry.json` under `parts`) are the shapes that a person picks: a talking head, a podcast clip, problem and answer, this or that. Each one has a `template` with that shape, and says which `style`, `closed`, `format` or place suits it.

**The big cast:** `who: "cast-0001"` to `"cast-2400"` works wherever a character is named: a shot, `series.cast`, `host` and `change.hero`. For a picker, read `cast.json` and cut the face from `previews/cast/{sheet}.webp` at its `column` and `row` (see `cast` in `registry.json`), or call `browseCast()`. A number is always the same person.

**Writing the script:** `parts().playbooks` (also `parts.playbooks` in `registry.json`) holds rules for the hook, the shape, the middle, the ending, sharing and honesty. `playbookText(["hook", "ending"])` gives them as text for your own prompt. `scriptCheck({ script }).structure` says what a finished script is made of: `mode`, `hook`, `proof`, `process`, `cta`, the line that `answer`s the opening, and `tips`. The ids are in `parts().structure`. It is a guess from the words, so help a writer with it and do not refuse a script.

**The plan:** `recipe`, `code` (changes when anything drawn or said changes, so use it as a cache key), `notes`, `lint`, `lines`, `timing`, `wanted` (parts that the package or the model named and the library does not have, with the part that was used instead), `check` and your `meta`, unchanged.

**A series** keeps the cast, voices, places, style, music and brand the same in every episode. The words of a script never pass through the model: it answers with line numbers, and the library puts the words back.

## One sentence in, a film out

```js
import { create } from "./scene-host.js";
const [films, kinds, catalogue, { kinds: skills }] = await Promise.all(["templates", "kinds", "catalogue", "type-skills"].map(readJson)); // files of the release

const made = await create({ prompt: "भारत की नदियों पर एक क्विज़" }, { ask, films, kinds, skills, catalogue });
made.film;       // a recipe: play it, draw it, or give it to plan()
made.problems;   // empty when every check passed
made.facts;      // [{ claim, sure: "given" | "sure" | "check" }]: check these before you publish
made.plot;       // what happens, in English, whatever the language of the film: give it to filmPrint()
```

**Always look at `made.problems` before you show a film.** When the model gives no words at all, `create()` throws an error with `code: "no-words"`, so a sample is never published by mistake.

It asks the model twice: once to choose the type, the template and the language, and once for the words. A mistake costs one more call, up to `tries` (2). With `template` there is no first question, and with `kind` only templates of that type are offered.

**Then let Claude look at it.** When `made.mode` is `"whole"`, nobody has seen these pictures yet. Draw the two moments that `lookTimes()` gives for each shot side by side, about 270 by 480 each for a vertical film, and send them:

```js
import { improve, lookTimes } from "./scene-host.js";
const images = lookTimes(made.film).map(({ times }) => drawSideBySide(made.film, times)); // your own canvas: [{ type: "image/jpeg", data: base64 }]
const better = await improve(made.film, images, { ask, prompt });
better.film;     // the same words, with the weak shots made again
better.faults;   // [{ shot, seen }]: what a viewer would notice
better.changed;  // the shots that changed. 0 stands for a person who looks different in the whole film
```

On a server, `stills.mjs` of the release draws them in a page of your own browser (Playwright or Puppeteer):

```js
import { stills } from "./stills.mjs";
const images = await stills(made.film, { page, assets: "https://your.site/scene-library/<version>" });
```

Here `ask` also gets `images`: put them before the text, as image blocks. This is one more question, and one for each shot that is made again (`most`, 5). It looks at the first 16 shots. For `"words"` it is not needed, because the pictures of a template were looked at before.

| Send | What it does |
| --- | --- |
| `prompt` | The user's own sentence, in any language |
| `kind` or `template` | What the user picked. Both can be left out |
| `language`, `format`, `tone`, `change` | `change` is the same as everywhere: `{ style: "old-atlas", voices: { … } }` |
| `facts` | Facts that you have checked. The film uses these and adds no others. **Always send them for `news`** |
| `words` | Fields to keep exactly, such as a price or a name |
| `avoid` | Subjects that the channel has already used |
| `seconds` | The length you want, for films that are written whole. Without it they have 30 to 60 seconds |

- **Two ways to write.** `mode: "words"`: the pictures stay, and every word is new. `made.words` and `made.source` fill your form: after a person changes a word, `fill(made.source, made.words)` makes the film again. `mode: "whole"`: the template's lines were its story, so the film is written new, in the way of `direct()`. `catalogue.json` says which one a template is, in `writes`.
- **The skills** are plain text in `type-skills/<kind>.md`, and together in `type-skills.json`. Put one in your own system prompt when you write scripts yourself. `chooseQuestion()`, `writeQuestion()` and `checkWords()` are the steps of `create()`, for a host that wants its own order.
- The system prompt is the same for all requests of one type, so prompt caching works.
- **Lines that break a rule are repaired before the film comes back.** The library finds a character who is told about instead of speaking ("Golu said…"), a line that is too long or was cut, a wrong script, and too many big words at the start. Only those lines are written again, with one small question, or two when the first did not help. A film with nothing wrong costs none.
- **Your own rules go into `check`,** and are repaired in the same way:

  ```js
  const check = ({ title, lines }) => [
    ...(title.split(" ").length > 10 ? [{ key: "title", text: "The title has more than 10 words" }] : []),
    ...lines.flatMap((l, i) => (l.who < 0 ? [{ key: `line ${i + 1}`, text: "This is a dialogue. Let a character say it" }] : [])),
  ];
  const made = await create(input, { ask, films, kinds, skills, catalogue, check });
  ```

  `line 7` is `made.lines[6]`, and `title` and `open` are the title and the big words. A rule about something that the library does not have, such as a teaser text of your own, belongs in your own code. For a film that did not come from `create()`, call `mend(film, { ask, check, language })`. The opening of a story is safe: the first line that the six viewers chose stays, unless your rule or ours names `line 1` itself. A new opening has to pass the hook rules too.
- A film with `problems` still plays. What is left there could not be repaired. Show it with the list, or call `create()` again. Do not throw the film away for it, except for the key `story`.
- **What the keys mean:** `story` is something made up in a true story, or words that the teller never said. `plan` is a smaller fault of the story plan, such as a beat that leaves no question open: the film is fine to show. `missing` is a part that the library does not have, with what is shown in its place: "The library has no character "camel", so "dog" is shown instead (shot 1)." Tell the person before the film is saved. Animals, places, things and actions are drawn new first, so this is only for the rest. Asking again does not help, because the part is still missing. The same facts are in `made.wanted`, so that you can write the sentence in your own language: `[{ kind, name, usedInstead, shot }]`.

## Change a film after a note

Somebody watches the film and writes what should be different: "the lion should speak slower", "make the deer angrier in the third shot", "another place for the ending".

```js
import { revise } from "./scene-host.js";
const next = await revise(made.film, "शेर धीरे बोले, और अंत में कोई दूसरी जगह", { ask });
next.film;       // the film with that change. Keep made.film for "undo"
next.changed;    // [{ shot: 0, what: "pace", who: "lion", from: "1", to: "0.8" }, …]. Shot 0 is the whole film
next.cannot;     // sentences for the person: what the library cannot do, or what was not in the film
next.problems;   // as in create(), when words changed
```

- It needs no pictures, and usually one question to the model. New words that break a rule cost one more, and so does each shot that is made again (`most`, 4).
- **Everything that the note is not about stays exactly as it was.** The model only names changes from a fixed list, and code makes them. To protect more, send `shots: [3]`: then no other shot can change.
- It can change words, title, opening words, feeling, energy, speed, gestures, actions, faces, characters, places, light, weather, camera, length, music, style, captions and the accent colour, take a shot out, or make one again.
- Show `changed` and `cannot` under the film. An empty `changed` means that the film is the same as before.
- Send your `check` here too, as for `create()`. Give `revise()` the film from `made.film`, or from `open()`. After it, make the voices again for the lines of `plan()` that are different.

**Controls instead of a note.** `manner()` sets how a character talks and moves, with no model and no cost:

```js
import { MANNERS_OF, manner } from "./scene-host.js";
manner(film, { lion: { pace: "slow", energy: "low", feeling: "tired", gestures: "few" }, narrator: { pace: "fast" } }).film;
```

`MANNERS_OF` has the choices with their names in English and Hindi. `feeling` is an id of `feelings` in `catalogue.json`. `pace` also takes a number from 0.6 to 1.6, and is kept in the film as `paces`. `plan().lines` gives the `pace` of each line, already multiplied, for a host with its own voices.

## The same film in another language

```js
import { inLanguage } from "./scene-host.js";
const hindi = await inLanguage(made.film, "hi", { ask, names: { Pip: "पिप" } });
hindi.film;       // the same shots, acting, camera and sounds, with new words
hindi.problems;   // empty when every check passed
```

This is one small question, about 3,000 letters for a short film, and one more when something is wrong. Only the words are sent. It takes everything that is spoken or read: lines, titles, lists, signs, chapters and the names of characters. It checks that no field is empty, that the numbers on the screen are the same, that the words fit and that the script is right. `check` and `kind` work as for `create()`. `names` keeps the names of a series the same in every episode.

Voices are chosen again for the language. A voice that you picked stays only when it speaks that language. Make the voices again, because the lines have a new length. A brand name stays as it is. Before you publish both versions, let somebody who speaks the language watch the film.

## Choose, in one order

`names.json` is the one place for the names of things and for the order in which a person chooses them. [NAMES.md](NAMES.md) shows it as a page. A release has it in `catalogue.json` as `names` and `ways`. Take every word of a screen from there, in English or Hindi, and write no list or order of your own.

There are two ways to a film. **From a template:** kind, language, template, words, characters, presenter, place, style, pictures, voices, music, captions, colour, logo, shape. ([NAMES.md](NAMES.md) has the exact order.) **From a story:** the person's own story comes first, and every other choice may stay empty. Two functions do the work for both:

```js
let picked = { template: "lost-star" };                       // or { story: "A shy umbrella is afraid of rain …" }
const { steps, next, problems } = SceneLibrary.steps(catalogue, picked);
for (const s of steps) show(s.label.hi, s.options, s.value);  // each choice, already filled in from the template

picked = { ...picked, characters: { girl: "panda" }, style: "clay", shape: "wide" };
const ask = SceneLibrary.requestFrom(catalogue, picked);
if (ask.use === "open") film = await SceneLibrary.open(ask.template, { words: ask.words, change: ask.change, assets });
if (ask.use === "create") {                                   // a story: your server calls create()
  const made = await create(ask.input, { ask: model, films, kinds, skills, catalogue });
  picked = { ...picked, characters: {}, made };               // now steps() has the choices of the film that was written
}
```

- **A step** has `options` (ids of the list named in `list`) and a `value`. `character` and `voice` have one value for each of their `roles`, and `words` has one for each of its `fields`. `from` is `you`, `template`, or empty when it is still open. Show `none` as one more option where a step has it.
- **Only what fits is offered.** A template made of charts has no place, and a 3D template has one style, so those steps are not there. Call `steps()` again after each choice.
- `picked` uses the names of `names.json`. `requestFrom()` translates them to the older keys of `change`, such as `closed` for captions and `accent` for colour, so your code never needs those.
- **`next`** is the step that is still needed. Only a template or a story ever is. **`problems`** names the picks that do not fit any more, for example after another template was chosen. They are left out.
- When a character who is already in the film takes another role, the two change places. The spoken words stay the same, so change a name in the words too.
- **Voices of your own.** See "Offer your own voices" below.
- When the language changes, the same template in that language is used, if there is one (`versions`).

### Offer your own voices

Does your application speak every line with its own voices? Give both functions your list, and the voice step offers those:

```js
const use = { voices: [{ id: "asha-2", label: { en: "Asha", hi: "आशा" }, sex: "woman", age: "adult", languages: ["hi", "en"] }] };
const { steps } = SceneLibrary.steps(catalogue, picked, use);        // the step "voice" now has rows: your list
picked = { ...picked, voices: { narrator: "asha-2" } };
const ask = SceneLibrary.requestFrom(catalogue, picked, use);
const voiceOf = (line) => ask.hostVoices[line.by || "narrator"];     // for each line of linesOf()
```

- `sex` is `woman` or `man`, and `age` is `child`, `adult` or `old`. Leave out what you do not know. A voice without `languages` speaks all of them. Any other field of a row, such as a `sample`, comes back in `rows`.
- `options` has your voices that speak the language of the film. When none does, it has all of them. `list` is empty, because these ids are not in `catalogue.json`: take the labels from `rows`.
- Each of the `roles` has `sex`, `age` and `best`, the voices that suit it most. Its `value` is one of those until the person picks another. Two speakers get different voices while enough voices suit them. When a role goes to another character, the voice follows. Without `sex` and `age` in your list, `best` and `value` stay empty.
- **`hostVoices`** has the voice of each speaker who has one, also those that nobody picked. `change` has no `voices` then, because the library does not know your ids. For a speaker who is not in it, use your usual voice.
- An empty list takes the voice step away. Before a story is written, nobody knows who speaks, so the step comes after `create()`, with `made`.

## Somebody's own story

A person may tell a story instead of choosing a template. Send it whole, as it is, up to 12,000 letters. A longer one is refused with `code: "too-long"`, so that its end is never lost:

```js
const made = await create({ prompt: "ek ladka tha Ravi. uske papa ki purani laal cycle thi…", story: true }, { ask, films, kinds, skills, catalogue });
made.story.heard;      // what was understood, to show to the person
made.story.added;      // [{ what, type }]: everything that the person did not say
made.story.questions;  // [{ ask, until_then }]: what only the person knows
made.hook;             // { line, words, event, faults, others }: the opening, and five other ways to open
```

The library understands the story, completes and repairs it, writes six openings, and designs the style, characters, places and music from it. Then it writes the film. That is two questions to the model, and one more for each correction.

- **A website that lets people paste a story always sends `story: true`.** Then every story is read and repaired, short or long, rough or finished. A script from another AI is no exception: lines that work stay word for word, and `made.story.changed` lists each line that was written again, with the reason.
- **By itself:** without `story`, a request of 40 words or more gets this when its type tells stories. That is one more question than before. `story: false` switches it off.
- **What the person picked wins:** `kind`, `template`, `language`, `change` and `format` work as before. With a `template`, the story is told in its shape.
- **The blueprint:** `blueprint.json` holds one short prompt in `text.en` and `text.hi`, with a `label` and a `hint` for the page. A visitor copies it into any AI, and pastes the answer into the same field as any other story. Then `create()` builds the richer story on top.
  - Fill in what the visitor has already said: `blueprint({ screen: "hi", idea, language: "Hindi", seconds: 45 })`.
  - `readBlueprint(text)` reads a paste at once, with no model: `missing` names empty parts, and `channel` and `episodes` hold the plan for somebody who starts a channel. Keep those: the film is only made of `story`. It gives `null` for any other text, and that is fine. Send it all the same.
  - If a visitor pastes the prompt before an AI has filled it in, their idea in it is used as the story. With no idea in it, the error has `code: "empty-blueprint"`.
- **True stories:** nothing may be added to them but staging. `made.story.truth` says `true`, `invented` or `unclear`, and unclear counts as true. If the model still made something up after its second try, `made.problems` says so with the key `story`: do not publish that film. Show `questions`, and send the replies with the same prompt as `answers: [{ ask, answer }]`.
- **To show the story before the film is made,** call `understand({ prompt }, { ask, kinds })`. It gives `{ plan, hook, problems, calls }`.
- **Every film has `made.hook`,** also without a story. A first line that is plainly broken is sent back once. If `faults` is still not empty, the film plays, and you can offer `others`.
- **Launch films, adverts and sacred stories** get rules of their own by their `kind`. Send the real prices, dates and claims in `prompt` or `facts`: in a film of the kind `product`, one that is not there is written again. Your own check: `kindFaults(film, { kind, given })`.
- **Long films:** `made.watch` has `news` (when something new happens), `still` (the longest stretch without it), `chapters` and `faults`. `chapterPlan(seconds)` is the outline for up to an hour, also for a film that you write without `create()`. `watchCheck(film)` reads any recipe. None of these asks a model. They help an editor, and are no forecast.
- **Verses of the Bhagavad Gita** are never left to the memory of a model. When the request names one, such as "Gita 2.47", `create()` puts the true Sanskrit into the question. Every quote in the finished film is compared with the text. A wrong word or a wrong number is put right in code, and `made.notes` says so. A quote that the person gave stays as it is, and `made.problems` says what is wrong with it. Your own check of any recipe: `await verseFaults(film)`, and `await mendVerses(film)` to repair it. `verse("2.47")` and `findVerse(words)` look things up. Chapter 13 may be counted in both usual ways. A translation cannot be checked in this way.
- **Six imagined viewers** see the openings of a story, and choose the one that holds most of them. That is one small question more, and `panel: false` switches it off. `made.hook.viewers` says who would stay and why. It is a help for writing: do not show it as real people or as a forecast. When too few would stay, the writer of the film is told why. With `panel: "repair"`, three new openings are written and tested first, which costs two more questions.
- **`made.hook.next`** is the second line. It has to pay something back at once.

## Hooks for a series, a channel or a universe

A hook is a question that the viewer carries. The library finds one on eight levels: universe, channel, series, character, episode, chapter, scene and camera. Scenes and camera need nothing from you: every film gets them. For the others, keep one JSON for each channel or series:

```js
const { hooks, episodes, problems } = await buildHooks({ premise: "A repair shop in a hill town where everybody lies", total: 12, count: 5, language: "en" }, { ask });

const made = await create({ prompt: episodes[0].line, story: true, series: { ...series, hooks }, episode: 1 }, library);
save(made.hooks);   // send this with episode 2
```

- `buildHooks` is one question to the model, and one more if something is broken. Each hook has the question, its answer, the episode that opens it and the one that answers it. Send `hooks` instead of `premise` to get the next episodes only.
- `create()` and `direct()` read `series.hooks` by themselves. The writer learns what this film answers, what it opens, and what it must not give away. A story is checked against it, and `made.problems` names what is still wrong.
- `made.hooks` is the list after this film. With a story, it holds what was answered, the new secrets and the question that is left open. Without a story, it comes back unchanged. Save it only when the person keeps the film. The same `episode` made again takes the place of the old one.
- `episode` left out means the one after `hooks.episode`.
- `checkHooks(hooks)` finds a question with no answer, a promise that is late, and too many open questions. `openHooks(hooks, 4)` sorts what episode 4 has to do, which is good for a screen.
- **The answers are secrets.** Keep `hooks` on your server or in the maker's own account, and never on the page of a viewer.
- For your own prompts, `levelRules(["series", "character"])` gives the rules as text.

## Animals, places, things and actions that the library does not have

A story about a camel in a salt desert gets both, drawn by the engine. `create()`, `produce()` and `planSeries()` ask your model once, only when something is missing: a question of up to 4,500 letters, with `effort: "low"` and `task: "parts"`. The answer is a few short lines for each part. `parts: false` in the input switches it off.

```js
const made = await create({ prompt: story, story: true, series }, { ask, films, kinds, skills });
made.parts;      // { characters, places, things, actions }: what is new in this film, or {}
made.wanted;     // what is still missing, such as an art style
for (const k of ["characters", "places", "things", "actions"]) if (made.parts[k]) series[k] = { ...series[k], ...made.parts[k] };   // the next episode uses them again. remember(plan, number, made) does this for a planned series
```

- **The same in every film:** a wish that the series has a drawing for ("tanker" for "Water tanker") uses that drawing. The model is not asked to draw it again. `planSeries()` draws the places, animals and up to four things that come back at the start, so films that are made at the same time share them too.
- **Where a new thing goes:** in place of what stood for it, or into a hand, or onto a spot in the picture. An emoji that stood for it goes away.

- The new parts are plain data inside `made.film`, so a saved film always draws the same. Nothing is loaded from outside.
- **By hand:** `places: { salt: { label: "Salt desert", sky: ["#6aa8d8", "#f6e2c8"], ground: "#f1ebe0", layers: [{ what: "dunes", colour: "#e6dccd", far: 60, size: 25, many: 50 }] } }` is used as `world: "salt"`. `things: { drum: { label: "Drum", parts: [{ shape: "box", x: 0, y: 40, w: 90, h: 80, colour: "#c62f3b" }] } }` is used in `props`, `holds` and `wears`. `recipe.schema.json` has all the fields. Anything unsafe is left out, with a note.
- **An action:** `actions: { juggle: { seconds: 1.2, poses: [{ at: 0, right: [0.45, -0.1], left: [-0.45, 0.1] }, { at: 0.5, right: [0.45, 0.1], left: [-0.45, -0.1] }], beside: [{ what: "ball", size: 40, path: [[70, 140], [45, 330], [-70, 140]] }] } }` is used in `action`, `then` and `react`. The figure moves smoothly from pose to pose.
- **Riding:** `on: "prop1"` in a cast member rides the first thing of the shot, and `on: "2"` the second one of the cast. `seat: [x, height]` in a thing of your own says where, and `inside: true` that its side hides the legs.

## Your own characters

The library has one cast: `characters` in `catalogue.json`, and 2,400 more people in `cast`. A person can add somebody of their own, and that character does everything the others do.

```js
const { id, design, notes } = await designCharacter({ description: "a baker called Asha, curly brown hair, green apron", photo, voice: "af_bella" }, { ask });
const own = { [id]: design };                                  // save this with the user
fill(template, words, { own, characters: { star: id } });      // Asha plays a role
fill(template, words, { own, host: id });                      // Asha presents
produce({ script, series: { characters: own } });              // in every episode of a series
```

- `designCharacter` is in `scene-host.js`. `ask` is the same as in `create()`. Without `ask` it reads the description by simple rules, in English and Hindi, so it always gives somebody. A photo needs `ask`: a JPEG, PNG or WebP as `data:image/…` or `{ type, data }`.
- **Photos:** ask for the permission of the person in the picture, or of a parent for a child. The photo is only a guide for hair, clothes and colours. The question tells the model not to say who it is, and to draw somebody new when a character belongs to someone else. The library keeps no photo. Delete yours when the design is there.
- `notes` says what could not be used, for example a voice that is not in the library. Your own recorded voice comes in as `speech`.
- **Presenter:** `defaults.host` in `catalogue.json` is there when somebody presents the template. Then `change.host` takes any id from `characters`, `cast` or `own`. The words stay the same.
- In `steps()`, put them into `picked.own`. Their ids are then among the options of `character` and `presenter`.

## Your own pictures, logo and captions

```js
fill(template, words, { pictures: [shop, { src: street, use: "backdrop", shot: 3 }], logo: { src: mark, corner: "top-left" }, captions: "karaoke" });
```

- **`pictures`:** up to 12 addresses. Empty frames of the template are filled first. After that a picture goes behind the people, beside them, or softly under the words, and never over a face where there is room beside it. `defaults.pictures` says how many a template takes. `use` ("backdrop" or "item") and `shot` are wishes. A picture without a place is left out, and `notes` of the filled recipe, or of `open()`, says so.
- **A product launch** has a place for the product and one for the screen of an app. The first photo goes into every shot that shows the product, so it stays the same thing all through the film, and the logo also takes the place of the drawn name and stands on the end card. `near` on a screenshot, from 0 (top) to 1 (bottom), goes close to that part of it, so that its text can be read. `accent` colours every scene of such a film. A photo of the product with a clear background looks best.
- **`logo`:** one address, or `{ src, corner }`. It is in the same corner of every shot, inside the part that no app covers, and big opening words stay below it. A square PNG with a clear background looks best.
- An address is `https://…` with CORS allowed for your page, or `data:image/…`. `open().ready` rejects when one is missing. Tell your users to send only pictures that they may use.
- **`captions`:** an id from `captions` (how the spoken words look) or `captionBoxes` (the box with the written line). `clean` and `neon` are in both lists, and here they mean the box. Use `closed` for the spoken words.

## Your users' own templates

`toTemplate(recipe, …)` makes a template from any film. Keep its JSON with the user, and check it when you load it:

```js
const { ok, template, problems, moved, needs } = SceneLibrary.checkTemplate(saved);   // save template again when moved is true
const mine = SceneLibrary.withTemplates(catalogue, [template]);                       // give this to steps() and requestFrom()
await create(input, { ask, films, kinds, skills, catalogue, extra: [template] });     // the model can choose it, or input.template can name it
```

- `ok` is false when something is broken or missing, and `problems` says in which shot. An older template is brought up to this release, and draws the same pictures.
- In `withTemplates()`, `left` names templates that could not be used, such as one with the id of another. Rows of your users have `own: true`, and no `preview`: draw one with `open()`. To use `offered()` as well, call it on the result of `withTemplates()`. `shapeFor()` works for their rows too.
- `requestFrom()` gives the template itself in `ask.template` when it is one of theirs, so `open()` can take it as it is.
- **To offer one to everybody,** ask the user first, then call `proposeTemplate(template, { title, idea, kind, purpose, mood })`. It takes personal things out and says what a person still has to read. See "Propose a user's template" in `CONTRIBUTING.md`.

## The shape and the length

Do not write a rule of your own, such as "over 75 seconds is a wide film". Ask the library:

```js
const row = catalogue.templates.find((t) => t.id === "lost-star");
SceneLibrary.shapeFor(row);        // { format: "vertical", mode: "short", seconds: 20 }     as the template is
SceneLibrary.shapeFor(row, 300);   // { format: "vertical", mode: "long", seconds: 300 }     a length that you want
```

- **The shape does not depend on the length.** `format` is the shape that the template is made for, and `formats` has every shape that it can be made in. If a person picks another one from `formats`, use that.
- **`lengths`** has whole seconds for each mode that fits: `{ short: { least, usual, most }, long: { … } }`. A wanted length that does not fit becomes the nearest one that does. A short film has at most 90 seconds. A film that is written new can also be a long one, from 151 to 600 seconds. A long template with `coverage` can have up to 1,800.
- **The words make the length.** `open()` never stretches a film: a shot lasts until its last line is over. With `writes: "words"`, the pictures stay, so the range is small, and `seconds` tells you how much to say. With `writes: "whole"`, give `seconds` to `create()`, and the film is written for that length.

## A template without a voice

`speaks` in `catalogue.json` is `false` when nobody says a word, as in `wordless-balloon` and `name-in-lights`. Skip the voices, and do not treat the empty list as an error: `linesOf()` gives `[]`, `open()` needs no `speech`, and `cues` and the music are the whole sound. `steps()` shows no voice, captions or language of the voice for it. Such a template also has `silent` in its `needs`, so `offered()` leaves it out until you say that you can do that.

## The templates that are made in the studio

A template with `plays: "studio"` is not drawn by this engine. **Its field `browser` names the template that tells the same film in the browser**, so a website that offers every template with `plays: "browser"` already offers all of these stories. The pictures are not the same: the browser draws them in its own styles.

To make the studio's own picture, run it as a job on a computer of yours. It does not work in a visitor's browser, and it is not part of a release: take the folder `plugins/video/skills/open-video-studio/library` from the repository, at the tag of the release that you use.

| | Documentary board | 3D film |
| --- | --- | --- |
| Command | `python3 documentary-studio/board.py --template eiffel-conman --out film.mp4` | `python3 3d-studio/film3d.py --template clay-cookie --out film.mp4` |
| Words | `--set key="text"` for each of its `inputs`, or your own recipe as a file | The same |
| Pictures | `--photos folder`, with files named as in the recipe, such as `one.jpg` | None |
| Look first | `--stills sheet.jpg` | `--stills sheet.jpg`, which also prints the seconds for each picture |
| Other options | `--size 1080x1920`, `--work folder`, `--no-voice`, `--no-captions` | The same, and `--quality draft`, `fast`, `good` or `best` |
| Out | One MP4 with voice, music and captions in the picture. 1080 x 1920 without `--size` | The same, 720 x 1280 without `--size` |
| Time | About 3 to 6 minutes for 40 seconds of film | 10 seconds at 360 x 640 took 6 to 15 minutes on two processor cores. Four times the pixels take about four times as long. A graphics card is much faster |
| Needs | Python with `skia-python`, `numpy` and `pillow`, Node, Playwright, ffmpeg | Python with `bpy`, or Blender 4.4 or newer, Node, Playwright, ffmpeg |
| Network | The first film downloads the voices, fonts and coastlines | The first film downloads the voices and a font |

**Licences.** The code of both skills is under MIT. The fonts are under open font licences, and the coastlines are public domain. The Sanskrit of the Gita is ancient and free, and the copy of it comes from the Vedic Scriptures API (MIT). Blender and `bpy` are under the GPL, which covers the program and not the films that you make with it. The voices are Kokoro (Apache-2.0) with eSpeak NG (GPL-3.0): this matters if you ship them with a product, not for the film. If the command ends with an error, there is no film, and the last lines say why.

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
node render.mjs film.json --speech lines.json --prepare film/                # a long film: the recipe, the lines and the finished sound in one folder
node render.mjs film/ --part 3/8 --workers 4                                 # each of eight computers draws its part into film/frames
node render.mjs film/ --join film/frames                                     # put them together, with the sound of --prepare
node render.mjs film.json --fonts fonts/                                     # fill the font folder once, then work without a network
```

Frames depend on the time alone, so frames drawn apart are the same as frames drawn together. In your own renderer, `createFilm(recipe, { speech })` gives `draw(c, seconds)`, `shot(i)`, `still(i)`, `cues` and `settings`. It also works in a worker.

**Before the first frame**, call `await loadFonts(fontsFor(film.film))`, `await loadPictures(film.film)` and `await settle(film)`, in that order. A browser that has just started can draw the first frames a little differently. `settle` draws until the picture stays the same, and tells you in `changed` what was different. `render.mjs` does this by itself.

**3D scenes.** The style `real3d` and the scene `sheru-3d` are drawn with WebGL. `loadPictures` fetches the 3D part for them, about 0.7 MB more to read in a page that has the engine as files, so do not skip it. Without WebGL, `real3d` draws the same film flat. In a visitor's browser the graphics card does it. A server without one needs about a second for each full-size picture on two processor cores, so a film of 20 seconds takes about five to ten minutes. Use a machine with a graphics card, share the shots among several machines (`shot`), or draw a draft at `quality: 0.5` in less than half the time.

**3D styles in a material**, such as `felt-3d` and `candy-glass`, have two ways to draw. A player gets a quick picture from WebGL. For a saved film, draw with real light: `import { printing } from "./scene-library.js"; printing.on = true;`. Set it after `loadPictures` and `settle`, and only in a program that saves frame by frame, because one full-size picture takes 10 to 25 seconds on one processor core. `printing.quality` is `auto` until you change it, which is the careful way, `good`. You can set it to `fast`, `good`, `draft` or `best`. `fast` takes less than half the time, but faces that are close to the camera can get rough edges. It needs no graphics card, and the same time always gives the same picture. A person who saves a film in their browser while it plays gets the quick picture. `render.mjs` does all this by itself. These styles are ordinary values of `look`, so a list that you fill from `parts().looks` shows new ones without a change in your code.

## Record it yourself

If your application records a page frame by frame, use `open()`. It works the same for every template with `plays: "browser"`, whatever engine draws it.

```html
<script src="/scene-library/v2.9.0/scene-library.global.js"></script>
<script type="module">
  const assets = "/scene-library/v2.9.0/", films = await (await fetch(`${assets}templates.json`)).json();
  const template = films.find((t) => t.id === "lost-star"), words = { child: "आशा" };
  const lines = SceneLibrary.linesOf(template, { words });               // the words for your voices, in order
  const film = await SceneLibrary.open(template, { words, style: "paper", format: "vertical", assets, speech: [2.1, 3.4] }); // one entry for each line
  await film.ready;                                                      // rejects when a font or a picture is missing
  for (let i = 0; i < film.duration * 30; i++) { film.seek(i / 30); /* film.canvas now shows this frame */ }
</script>
```

- **`seek(t)` draws at once.** The picture is on `film.canvas` when it returns, and the same time gives the same picture.
- `speech` sets the timing: an entry is a length in seconds, or `{ seconds, words, levels }` as in `recipe.schema.json`. Give one for each entry of `linesOf()`, in that order. Without `speech` the lengths are guessed, and a film with only written captions has no `lines`.
- `film.lines` has `start` and `end` in seconds of the film. `film.cues` has `at`, `sound`, `volume` and `sample`, a path in the release. A cue with `loop` is a quiet background for the whole film: repeat it.
- Fonts come from `assets`, and nothing is loaded from any other address. There is no font file for Korean, Japanese or Chinese letters, so `ready` rejects there. Emoji come from the computer that draws.
- A template with a `picture` input needs a real address for it: `https://…`, with CORS allowed for your page, or the picture itself as `data:image/…`.
- To put everything into one page, pass the template itself as above, and put the engine inside a `<script>`.

## A script, laid out scene by scene

For a narrated video without characters, let your model choose a layout for each scene, and fill its slots. `catalogue.json#layouts` has the slots, with `max` letters, and `least` and `most` items for a list.

```js
const film = SceneLibrary.layoutFilm({ title: "Three myths", design: "old-atlas", scenes: [
  { say: "You have heard all three.", layout: "hook", headline: "Three things everybody gets wrong" },
  { say: "Lightning never strikes twice? It does.", layout: "myth-fact", myth: "It never strikes twice", fact: "Tall towers are hit every year" },
] });
const wrong = SceneLibrary.lint(film);            // send these back to the model: which slot, how long it is, how many letters fit
const opened = await SceneLibrary.open({ id: "my-script", inputs: [], film }, { assets, speech });
```

A scene can also have `scene: { draw: "flow", options }` for an explainer drawing, or its own `design`.

## A film from a screenplay

For a story with people who talk, a screenplay is shorter than a recipe, and your model writes it more easily. It needs no second request: `coverage` directs the camera.

```js
const { recipe, notes } = SceneHost.screenplay(`
title: The first arrow
format: wide
coverage: cinema
== gita-chariot-deck | morning
@ krishna 33 listen, arjuna 66 hold-bow
ARJUNA (sad, wait 1): My hands are *cold*.
KRISHNA (thinks, tender): Let him speak.
`);
if (notes.length) sendBack(notes);            // "line 5: there is no action \"hold bow\", perhaps hold-bow"
const film = SceneHost.createFilm(recipe), numbers = SceneHost.measure(film);      // minutes, cuts, lines of each person
```

The format is at the top of `screenplay.js`, and the skill `gita-universe` has 16 films in it, up to 22 minutes long. Draw and save a long film in parts: see Render.

## Start a channel

`starters.json` has ten series, one for each niche. Show `catalogue.json#starters`, and let the person choose one. Its ten episodes are **samples**. Play them to show what the series feels like, but do not publish them: everybody who picks this series gets the same ten.

```js
const { starters } = await (await fetch(`${assets}starters.json`)).json(), s = starters.find((v) => v.id === "start-history");
const template = films.find((t) => t.id === s.templates.hi), words = { ...s.episodes.hi[0], episode: "1" };
const sample = await SceneLibrary.open(template, { words, assets, speech });      // a preview
```

Every episode of the channel is written new, from the first one on. Ask the person for their **angle** first: who they are, what they know or have seen, and whom they talk to. Without it, `starterRequest()` throws an error.

```js
import { create, starterRequest } from "./scene-host.js";
const made = await create(starterRequest(s, { language: "hi", angle: "A guide in Jaipur who tells what the old gates have seen", number: 1, used: titlesSoFar }), { ask, films, kinds, skills, catalogue });
```

It also sends the rules of the niche, and the titles of the samples as subjects to avoid. Check `made.facts` before you publish.

## Before you publish: is it too close to another film?

Video platforms can stop the income of a channel, or close it, when its films look mass-made. Many channels with nearly the same films look like one network. So compare each finished film with those that are already out:

```js
import { filmPrint, sameness, samplePrints } from "./scene-host.js";
const samples = samplePrints({ films, starters });                    // once: the sample words of this library
const print = filmPrint(made.film, { id: filmId, channel: channelId, plot: made.plot });
const { level, nearest, habits, tips } = sameness(print, [...printsOfThisChannel, ...printsOfOtherChannels, ...samples]); // newest first
```

| Answer | What to do |
| --- | --- |
| `level: "same"` | Do not publish it, also not on another channel of the same person |
| `level: "close"` | Show `tips`, and write it again. `nearest` says which film it is, and what is alike: the words, the first line, the last line, the plot or, in a film without words, the pictures |
| `level: "fine"` | No film in your list is close |
| `habits` | A template, place, music or kind of story (the same goal, trouble, turn and end) that more than half of the last ten films of this channel share. Suggest another shape. It does not change `level` |

- Save the print beside the film. It holds numbers in place of the words, so people never see each other's scripts. It is no secret code, and single words of a plot can be guessed from it, so keep it on your server.
- The same goodbye in every episode is fine, so a last line alone is no fault.
- With `plot` it also finds a translation, and the same story in other words. `create()` gets the plot in the answer that writes the film, so it costs no extra call, and comparing asks no model.
- In our tests it found all 38 translations from English to Hindi and 12 of 16 stories told again in other words. It stopped none of 16 new stories on the same subjects. `tests/plots.json` has them.
- In one channel, words that a third of its films share do not count, such as the people of a series. So 17 different episodes of two test series pass. Among the first three or four films of a series there is too little to go by, and two of them can be called close by mistake: let a person decide.
- A story that was changed a lot can still pass, and so can a translation of a film without a plot: an older film, a sample of this library, or your own finished script. `fine` is no promise that a platform accepts a film. A person should still watch every film before it goes out.
- After `revise()` or a rewrite by hand the plot stays as it was. When the story itself has changed, make the film again with `create()`.
- For one film in several languages, add the other voices as sound tracks of the same video where the platform allows it. Do not fill a second channel with translations.
- A new colour, voice or song does not make a new film. A new story does.

## Plan a series from a premise

One sentence about a channel goes in. What stays the same in every film, and a list of episodes, come out:

```js
import { create, episodeInput, planSeries, remember } from "./scene-host.js";
const plan = await planSeries({ premise: "हाईवे का एक ढाबा, जहाँ हर ग्राहक एक राज़ छोड़ जाता है", language: "hi", count: 25 }, { ask, films, kinds });
plan.series;     // for create(), produce() and directScript(): cast, characters, voices, homes, style, music, accent
plan.episodes;   // [{ number, title, idea, kind, template }]. template is "" when the film is written free
plan.problems;   // empty when every episode was found, and every person and place is in the library
plan.wanted;     // [{ kind, name, usedInstead, shot: 0 }]: a camel in the premise that is played by a dog

const made = await create(episodeInput(plan, 1), { ask, films, kinds, skills, catalogue });
const more = await planSeries({ plan, count: 25 }, { ask, films, kinds });   // numbers 26 to 50, with the same people
plan.episodes.push(...more.episodes);
```

- **Everything is plain data.** Store the plan with the channel, and let the person change a title or an idea before the film is made.
- It asks the model once for each 25 episodes, one after the other, because each batch has to know the earlier ones. For a channel with hundreds of episodes, plan 25 or 50 at a time, when they are needed. If the model fails later on, the episodes that are ready come back, with a problem.
- `kind` or `template` fixes that for every episode. `style`, `tone` and `facts` are as for `create()`.
- **A series that you already have:** send `series` in place of `plan`, `from` for the first number, and the used titles in `avoid`. An episode with nearly the same title or idea as an earlier one is left out by code, however long the list is. The model sees the newest titles only, up to 16,000 letters.
- `avoid` also takes episodes with `title` and `idea`, so that a story that goes on knows what happened.
- **For a story that goes on, find the hooks first:** `const { hooks } = await buildHooks({ premise, language }, { ask })`, then `planSeries({ premise, language, hooks }, …)`. The episodes keep the promises, `plan.series.hooks` goes to every film, and `episodeInput()` sends the number of the episode with it. After each film, put `made.hooks` into `plan.series.hooks`.
- Every person keeps one look and one voice, chosen when the series is planned. The voice suits the character: a grandfather sounds like one. In a plan from before 2.36.0, a man can have a woman's voice in `series.voices`. Remove that entry, and the right one is chosen, or keep it, and the channel keeps its voice. When the model draws a person of the series again, `create()` puts their own look back.

**A channel from a person's own story.** Send the whole story as `premise`, uncut. From 80 words on, `planSeries()` reads it as a story and not as an idea:

```js
let plan = await planSeries({ premise: story, count: 10 }, { ask, films, kinds });
plan.episodes[0].part;                                        // the piece of the story in this film, letter by letter. New episodes after the story have none
const made = await create(episodeInput(plan, 1), { ask, films, kinds, skills, catalogue });
plan = remember(plan, 1, made);                               // when the person keeps the film: new people stay in the series
```

- The first episodes tell the story in its own words and order. Code cuts it at the sentences that the model names, so no sentence is lost or told twice. When the story is told, the next episodes are new, with the same people.
- `plan.told` says how far the episodes are. When `count` is too small for the whole story, `problems` says where it stops: send the `plan` again for more episodes, and it goes on from there. A long story is read in windows of 12,000 letters.
- `story: true` reads a short text as a story too, and `story: false` never does. A long description of a channel has no parts, and is planned as before.
- Every person of the plan is drawn as the story says, in `series.characters`. `plan.teller` is whoever tells it as "I", and `series.narrator` is the voice for that. To let your user change a look, change the fields of that character before the first film.
- `remember()` keeps up to 12 people, with look and voice. It also keeps the storyteller's voice, the font and the frame of the words. It also keeps how each film turned and ended, so that a new episode does it in another way.
- `create()` completes and checks a part as it does with any story, so it also asks the model to plan it.

**A series in a template.** Send `series` with a `template` and `words`, to `produce()` or `create()`, and you need no code of your own for the roles:

- The first person of `series.cast` takes the main role. The others take the roles that speak, and then whoever is in two shots or more. A man, a woman or a child of the series comes first for a role of that kind, and an animal comes last for the role of a person. A thing that never speaks, such as a seed or a clock, stays.
- The first of `series.homes` takes the main place, and the others take the other places. Without `homes` the template keeps its places. Style, captions, font, music and voices follow the series too.
- What a person chose wins: `change.hero`, `change.characters`, `change.place`, and a character in `words` that is not the one of the sample.
- `create()` tells the model who plays which role, so the words fit them. `made.source` already has the people in it: `fill(made.source, made.words, made.change)` makes the same film again.
- A template that only shows drawings and text has no roles. Without `series` nothing changes.

## Pickers, labels and results

- **Start from `catalogue.json`.** It has everything that a screen shows, and `catalogue.schema.json` describes it. Let `steps()` choose what to show: see "Choose, in one order". Labels are `{ en, hi }`. The ideas and the names of the inputs are in English for now.
- **Words for a public page.** Each style and each template has `text`: `about` is one sentence and `long` is two or three, both as `{ en, hi }`. Show them as they are, and write no description of your own. A style may also have `text.good_for`, a few topics that are tags of templates, so each one can be a link. For a template, use its `tags`.

- **Natural Indian voices in your own renderer.** `act/svara.py --serve` stays open and answers one line of JSON with one line of JSON: `{ id, text, language, sex, feel, power, pitch, pace }` in, `{ id, audio, words, mouth }` out, where `audio` is an mp3 as base64. `host/svara.mjs` is the same as a `provider` for `speak()`. It needs a processor with patience, about a minute for each line, or a graphics card. The model is Svara-TTS v1 by Kenpath, Apache-2.0.
- **Several speakers.** `defaults.speakers` lists everybody who speaks in a template, in the order they start: `id`, `label`, a library `voice` that suits them, `sex`, `age`, `pitch`, `pace` and `lines`. With your own voices, let `steps()` choose: see "Offer your own voices". With the voices of the library, use `change: { voices: { narrator: "am_adam", owl: "bm_george" } }`, and name every speaker: the voices of the others are chosen again around it. A language with few voices repeats one with another `pitch`, so use the pitch too. After a change of the `hero` or the words, read the speakers from `linesOf()`.
- An older way that still works: build every picker from `catalogue` in `registry.json`: each part has a label, tags, a preview or sample, and the release that added it. A new part then appears without new code. Translated labels are in `labels/`. English is the fallback.
- Serve the pictures from your own address. Each `preview`, `sample` and `clip` is a path from the top of the release, so put your address in front of it and not `base` or `media`, which only work while the library's repository is public. After a download, run `sha256sum -c SHA256SUMS`: it lists every file.
- Save every plan's `wanted`. `node wanted.mjs plans/` prints the missing parts as a table for the issue form "Missing part".
- To say what worked, send rows with `template`, `hook`, `look` (the art style), `format`, `seconds`, `views`, `after3s` and `toEnd`. No personal data. Use the issue form "What worked".

## Take new releases by itself

New styles, characters, places, templates and choices can reach your users with no change to your code. Three things make that work.

**1. Keep no list of your own.** Read `catalogue.json` and `scene-library.global.js` from the folder of one release, and let `steps()` say what to show. Each step has a `control` and a `key`, and that is enough to show a choice that did not exist when you wrote the screen:

```js
const { catalogue: mine, hidden } = SceneLibrary.offered(catalogue, can);      // only what your application can do
for (const s of SceneLibrary.steps(mine, picked).steps) {
  if (s.control === "one") pickOne(s, (id) => (picked[s.key] = id));            // s.options are ids of catalogue[s.list], or of s.rows when it is there, with label, preview or sample
  if (s.control === "roles") for (const r of s.roles) pickOne({ ...s, ...r }, (id) => (picked[s.key] = { ...picked[s.key], [r.id]: id }));
  if (s.control === "fields") for (const f of s.fields) field(f, (text) => (picked[s.key] = { ...picked[s.key], [f.key]: text }));
  if (s.control === "text") textArea(s, (text) => (picked[s.key] = text));
  if (s.control === "colour") colour(s, (hex) => (picked[s.key] = hex));
  if (s.control === "picture") upload(s, (address) => (picked[s.key] = address));                 // one picture, such as a logo
  if (s.control === "pictures") uploads(s, s.most, (list) => (picked[s.key] = list));             // up to s.most
}
```

**2. Say once what your application can do**, in a file such as `can.json`. The ids and what they mean are in `needs` in `catalogue.json`:

```json
["play:browser", "input:text", "input:longtext", "input:number", "input:prop", "input:character",
 "control:one", "control:roles", "control:fields", "control:text", "control:colour"]
```

Whatever needs more is left out, and `hidden` says what is missing for it. Add `silent` when you can make a film that has no voice, `webgl` when your renderer can draw 3D in the time you have, and `input:picture`, `control:picture` and `control:pictures` when people can upload one. Do not add an id before your code can do it. Without `webgl`, the 3D styles are left out, and so is every template that was made in one, such as `shadow-taller-than-trees`: its film would be flat, and not like its preview. A film that somebody already has still plays, flat. On a server, give `create()` the same `mine` as its `catalogue`, and only the `films` whose ids are in `mine.templates`.

**3. Let a job look for a new release**, for example every hour. The release that you have checks the next one:

```bash
repo=mobilebytesensei/open-video-skills; now=$(cat current); tag=$(gh api "repos/$repo/releases/latest" -q .tag_name); next=${tag#scene-library-v}
[ "$next" = "$now" ] && exit 0
gh release download "$tag" -R "$repo" -p "$tag.zip" -D new && unzip -q "new/$tag.zip" -d "releases/$next"
code=0; node "releases/$now/adopt.mjs" "releases/$next" --from "releases/$now" --can can.json --json > answer.json || code=$?
# 0: put releases/$next on your own address as /scene-library/v$next/, write $next to current, and publish.
# 1: stay on $now, and send answer.json to a person. `reasons` says why.
# 2: nothing is newer.
```

`adopt.mjs` needs only Node. The folder of `--from` may also hold files of your own: only the files in its `SHA256SUMS` count. The new folder has to be exactly as it was published, with nothing added. It checks every file against `SHA256SUMS` before any new code runs. Then it checks that no part, field, input, file or function that you may use is gone, and that every template you would offer can be chosen. `added` and `changed` in the answer name the parts, for a "New" mark. The first time, when your release has no `adopt.mjs` yet, run the one of the new release with the same words.

- **Use one release at a time.** A page, its `catalogue.json`, its engine and the server's `create()` come from the same version folder. An open page keeps its version until it is loaded again, and a film that is being made finishes with the version it started with. Keep older folders, so that going back is only another value in `current`.
- **What a release promises:** nothing is taken away while the first number stays the same, and old recipes draw the same pictures. A release that breaks this is not published. `adopt.mjs` never switches to a new first number: that one needs a person.
- **What you must accept:** new fields, new parts and new values can come at any time. Leave out what you do not know, and do not stop on it.

## Upgrade by hand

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
| `catalogue.json`, `catalogue.schema.json` | Everything the screens show, in one file |
| `adopt.mjs` | Says whether your application may switch to this release by itself |
| `NAMES.md` | The names and the order of the choices, to read |
| `fonts/`, `previews/`, `samples/`, `media/` | Fonts, pictures, sounds and clips. Serve them from your own address |
| `scene-library.d.ts` | The types of `scene-library.js` and `scene-host.js`. Its first lines say which functions are not in `scene-library.js` |
| `recipe.schema.json`, `host.schema.json`, `registry.json`, `templates.json` | Schemas and data |

Use one of the first four in a page, not two: each holds its own copy of the library, so a pack that you register in one is unknown to the other. None of them has voice code. The voice engine is separate in `voices/`, because one of its downloads, eSpeak NG, is under GPL-3.0.
