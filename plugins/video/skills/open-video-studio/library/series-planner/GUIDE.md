---
name: series-planner
description: Turns one idea into a series, with a fixed cast, place, format and promise, a plan of 30 episodes that build on each other, and the script of the first one. Use when the user wants a channel, a series, "episodes", a content calendar, a micro-drama, or asks what to post after the first video.
license: MIT
metadata:
  author: mobilebytesensei
---

# Series Planner

A series works when a viewer knows after ten seconds what it is, and after thirty what is missing. This skill fixes what stays the same, and plans what changes.

The questions that pull viewers through a series come from [`hook-engine`](../hook-engine/GUIDE.md), on all its levels. They are kept in `hooks.json`.

## What to ask for

The idea, the audience and language, how many episodes a week the user can really make, and the platform. Suggest an answer for each. If they are not sure, plan for three episodes a week.

## Workflow

1. **The promise.** One sentence for the viewer: "In every episode, ... , and you find out whether ...". If you cannot write it, the idea is a topic and not a series. Offer three that are. This is the hook of the channel. For a world with several series, find the hook of the universe first.
2. **The kind.** Choose one, because each needs another plan:
   - **Every episode alone** (facts, quizzes, recipes, jokes): the format is the hero. Any episode can be the first.
   - **A case each time** (detectives, a clinic, a shop): the same people, a new problem, and a small secret that moves one step in every episode.
   - **One long story** (micro-drama): each episode answers one question and opens a bigger one.
3. **The bible,** one page. Nothing in it changes without a reason:
   - **Cast:** two or three people. For each: a name, what they want, what they hide, the small thing that gives it away, what they are wrong about, how they speak, one thing to recognise them by, the character and the voice in the library.
   - **Place:** one or two homes.
   - **Shape:** how it opens, the steps, how it ends, the length, the last line.
   - **Look and sound:** art style, colours, font, music, captions.
   - **Rules:** what never happens in this series.
4. **The arc.** For a long story: the secret, and the five or six episodes in which something changes for good. Episode 3 is the first big turn, because most people decide there. Know the last episode before you write the second one. Write the secret, its answer and the episode that gives it into `hooks.json`, and the secrets of the cast too.
5. **The plan of 30,** as a table: number, title, the question at the start, what happens, the answer, the question at the end. Read only the questions at the end from top to bottom: is each one bigger or different? Put them into `hooks.json`, run `node ../hook-engine/scripts/hooks.mjs check hooks.json`, and show the user the `map`. Mark the five strongest. Those are made first when episodes stand alone.
6. **Episode 1.** Write it in full with a story skill such as `storycraft` or `story-reel-writer`, or as a template of the Scene Library: `series-midnight-cook`, `series-bottom-drawer`, `series-third-flatmate`, `series-first-day` and the ten `start-...` templates are first episodes. They show the shape: write new words, because everybody has the same samples. In a recipe, `series` keeps the cast, voices and look the same.
7. **After five episodes** look at the results with `results-to-next-episode`, and change the plan from episode 8 on.

Save the bible and the plan as `series.md`. Before each new episode read them, and run `hooks.mjs carry hooks.json <episode>`: it says what this episode answers, opens and keeps open. After it, write into `hooks.json` what was answered.

## Check

- Can a new viewer understand episode 12 without the other eleven?
- Does each main person want something in every episode?
- Are there two episodes with the same turn? Change one.
- Can the user make this many for two months? If not, plan fewer.

## Never

- A copy of a known show, its people or its names.
- A cliffhanger that the next episode does not answer.
- Real people as characters without their permission.
