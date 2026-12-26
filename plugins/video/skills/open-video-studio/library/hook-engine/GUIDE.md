---
name: hook-engine
description: The one home of hooks in the studio. Finds the question that holds a viewer on every level, from a whole universe, channel and series down to a character, an episode, a scene and a single shot, hands it down, and remembers which questions are still open. Use for any hook, opening line, first three seconds, cliffhanger, series secret or character secret, and whenever another skill needs one.
license: MIT
metadata:
  author: mobilebytesensei
---

# Hook Engine

A hook is not only a first line. **It is a question that the viewer carries.** A universe has one, and so has a channel, a person in the story and a shot. Big questions live for a season and small ones for seconds, and each small one feeds a bigger one.

Every skill of this studio takes its hooks from here, and its rules for acting, camera, light, sound and cuts from `../film-craft/GUIDE.md`. Do not ask the user whether they want this. Do it, and show the result with the work.

## The eight levels

| Level | The question | Answered |
| --- | --- | --- |
| Universe | What is wrong in this world? | In the very last film |
| Channel | Why must I come back? | A little in every film |
| Series | What is the big secret? | In the last episode |
| Character | What do they hide, and what do they want? | Over several episodes |
| Episode | What happened here? | At the end of the film |
| Chapter, in a long film | What does this part find out, and what does it cost? | At the end of the part, which opens the next one |
| Scene | What will go wrong now? | In the next scene, with a bigger question |
| Camera, light and sound | What is just outside the picture? | In the next shot |

[references/levels.md](references/levels.md) says for each level where to look, ways in, a weak and a strong example, the test, and how it is spoiled. Read the levels that the job needs.

## Which levels does this job need?

| The job | Work on |
| --- | --- |
| One film | Episode, character, scene, camera |
| A film over two and a half minutes | The same, and chapter |
| A film of a series | The same, after reading `hooks.json` |
| A new series or micro-drama | Series, character, episode, then the first film |
| A new channel or universe | All, from the top |
| Only a first line, a title or a cover | Episode |
| Only the shots | Scene, camera |

A fact film, a quiz, an advert or the news has no secret people. It still has an episode, scenes and a camera. Prayers, lullabies and grief may open quietly.

## Launch films, sacred stories and long films

[references/kinds-of-film.md](references/kinds-of-film.md) has ways in for each, in English and Hindi, and what they never say. Read it when the job is a product launch or an advert, a story that is holy to people, or a film over two and a half minutes. Let the code do what it can before you spend words on it:

```bash
node scripts/hooks.mjs open launch                         # ways to open. For a story from scripture: open devotional
node scripts/hooks.mjs line "Nine tabs. One bill." --kind launch   # what is clearly wrong with a first line
node scripts/hooks.mjs plan 900                            # the chapters of a film of 15 minutes, and what each is for
node scripts/hooks.mjs watch film.json --kind devotional   # chapters without a question, and where nothing new happens
```

Run `plan` before a long film is written, and `watch` on the finished recipe of every film. Repair what it finds, or say why it stays: a quiet picture may be meant. It cannot say whether a line is good or a scripture is quoted correctly. A person who knows the text has to check that.

## The method, the same on every level

1. **Find the strangest true thing.** It is seldom what the maker says first, and seldom the beginning.
2. **Open it in several ways.** Cross out each one that would fit a hundred other channels.
3. **Write the question in the viewer's words.** "Who took the bell?" is a question. "What happens next?" is not.
4. **Decide the answer now,** before anything is filmed. It is better than the viewer's guess, and it was in front of them all the time.
5. **Hand it down.** The level below touches this question, and never answers it.
6. **Write it into the list** below, with the film in which it is answered.

## The opening of a film

1. Follow [references/first-three-seconds.md](references/first-three-seconds.md): the strangest second, six lines, the gap, the picture, the second line, the check.
2. Let six imagined viewers see the best three: [references/viewers.md](references/viewers.md).
3. Is there a [pattern sheet](references/pattern-sheet.md) for this channel? Borrow the pattern, never the words.
4. Show the best opening with its question, and two others.

## Scenes and shots

- Write the question at the end of every scene beside it. Read only those questions, from top to bottom. Each is bigger than the one before, or different. Where one is missing, the scene is too long or not needed.
- Choose how the picture keeps the question open from "Ways to shoot a question" in `references/levels.md`. Use three or four in a film, never the same twice in a row. The answer is shown plainly.
- Everybody important keeps something back, and one small thing that they do gives it away. Nobody explains their own secret. In a true story, take this only from what was told.

## The list of open questions

For a channel, a series or a universe, keep `hooks.json` in the user's project. [examples/repair-shop.json](examples/repair-shop.json) is a small one, and [references/worked-example.md](references/worked-example.md) shows how it was made.

```json
{ "id": "meera", "level": "character", "of": "series", "who": "Meera",
  "hook": "She repairs every clock in town. Her own watch has stopped.",
  "asks": "Why does Meera not repair her own watch?",
  "answer": "It stopped when her mother left.",
  "from": 1, "due": 5 }
```

`of` is the bigger question that it feeds. `from` is the episode that opens it. `due` is the episode that answers it, `"end"`, or `"every"` for a channel. `closed` is the episode that did answer it.

```bash
node scripts/hooks.mjs check hooks.json          # what is broken: no answer, a promise that is late, too many open questions
node scripts/hooks.mjs carry hooks.json 4        # what episode 4 answers, opens and keeps open
node scripts/hooks.mjs map hooks.json map.html   # all questions as a picture, to show the user
node scripts/hooks.mjs rules series character    # the rules of some levels as text
```

**Before a film,** run `carry`, and give the result to the skill that writes it. **After a film,** set `closed` on what it answered, add what it opened, and run `check`. The answers in this file are secrets. Do not put them into a caption, a title or a public folder.

## In an app

`scene-library` does all of this by itself. `create({ prompt, series: { hooks }, episode })` gives the open questions to the writer, checks the film against them, and gives back `hooks` for the next one. `buildHooks({ premise, total })` makes the list from one idea. See `HOST.md` there.

## Be honest

- Nobody can promise that a video is watched or goes viral. Good hooks give it a better chance.
- The six viewers are imagined. Never show them as a survey, a score of real people or a forecast.
- Every hook is paid. A promise that the film does not keep costs the viewer's trust.
- No made-up numbers, no fake secrets, no real person's pain as bait.
- Only the audience can tell what worked. `results-to-next-episode` compares the first three seconds of the channel's own films.

## Other skills about hooks

They belong to other makers and stay as they are: `viral-hooks` (many formulas), `virality` (what happens on the screen), `hook-master` (repairs the opening of a real business video), `retention-story-scripting` (the middle) and `storycraft` (a mystery, clue by clue). Use them for ideas. What comes out still passes the checks here.

The panel of viewers, the ranked changes, the moves for the second line and the pattern sheet began with ideas from [Hook Master](https://github.com/Liamrjohnston/hook-master-skill) by Liam Johnston (MIT). The words and rules here are written new, for stories.
