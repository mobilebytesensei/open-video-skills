---
name: story-first
description: Takes a story in the user's own words, however short or messy, understands it, completes and repairs it, gives it a first line that makes people stay, and designs the look, cast and places that suit it. Use when somebody tells their own story, pastes a rough plot or a memory, wants a film without choosing a template, asks to fix or finish a story, or needs a strong hook for any video.
license: MIT
metadata:
  author: mobilebytesensei
---

# Your Story First

The user tells a story. You give back the same story, whole: with a cause for each step, a choice, an ending that lands, and an opening that nobody wants to leave. Then you design a film around it. The template serves the story, never the other way round.

Two rules come before all others:

- **It stays their story.** Every change is shown to them, and they can take it back.
- **The film waits.** No voice, picture or shot is made before the story is approved.

## 1. Understand

Read it twice. The first time, only notice what it is about for the person who tells it. That is the heart, and nothing you add may work against it.

Then find out:

- **True, invented or unclear?** "My father" and real names mean true until the user says otherwise. Treat unclear as true, and ask.
- **What must stay:** names, places, numbers, and the lines or pictures that only this person would say.
- **What they chose already:** a template, style, characters, place, language or length. Keep to it. Everything that they did not choose, you design in step 5.

**A finished script,** also one from another AI, gets the same reading. That it looks complete proves nothing. Lines that work stay word for word. Show each line that you change, old and new, with the reason. Leave out headings, emojis and "Here is your script". Do not trust names, dates and numbers only because they are written down.

Say the story back in two or three sentences, with its heart: "So this is about a father who hides what he gave up." If you got it wrong, they can correct you now, when it costs nothing.

**A blueprint,** with headings from `#BLUEPRINT` to `#END`: read STORY first. The other headings help, and can be wrong. It is a skeleton, so the richer story is still your work. EPISODES are for later films.

## 2. Find what is missing

| A story needs | If it is missing, you hear |
| --- | --- |
| Somebody who wants one thing | "This happened, then that happened" |
| Something in the way | Everything works at the first try |
| A price if it fails | "So what?" |
| A choice that costs something | The hero only watches, cries or is told |
| A cause for each step | "And then… and then… and then" |
| An end that comes from the story | Luck, a dream, or a lesson spoken aloud |

Name the two or three holes that matter most. Do not list small ones.

## 3. Complete and repair

**An invented story.** Fill each hole with the smallest thing that grows out of what is there. Use a person, object or place of the story before you bring in a new one. An object that is in the first scene and returns in the last does more than a new character.

**A true story.** Never add an event, person, number, quotation or result. You can change the order, the focus, and what is left out. Where a fact is missing, ask for it, and write around it until you have it.

For both:

1. Join the steps with "but" and "therefore". Where only "and then" fits, cut the step or give it a cause.
2. Let the person at the centre cause the turn. Luck may bring trouble, but it never solves it.
3. Hide the end in plain sight: a line or object early on that means something else when the viewer looks back.
4. Cut what does not lead to the turn, also when it is good.
5. Give each main person something that they hide, and one small thing that they do that gives it away. In a true story, take it only from what was told.
6. Write the viewer's question beside the end of every scene. Where there is none, cut the scene or give it one.
7. Write the last line now. It answers the opening, and nobody explains it.
8. Keep their humour, their names and the way they speak at home. Write directly in the language of the film.

For a mystery, a series, horror or a film over three minutes, open `storycraft` for this step, and come back for step 4.

## 4. The first three seconds

What makes a story and a scene work comes from [`film-craft`](../film-craft/GUIDE.md). All hooks come from [`hook-engine`](../hook-engine/GUIDE.md). For the opening, follow [its page on the first three seconds](../hook-engine/references/first-three-seconds.md): the method, the second line, the check that every video must pass, and what research says about why people stay. Then let its six viewers see the best three.

Is the film part of a series? Then `hooks.json` says which question it answers, and which it leaves open.

## 5. Design the film from the story

Start with the feeling, then choose. Every choice needs a reason that comes from this story.

| Choose | Ask |
| --- | --- |
| Kind and way of telling | Who should say this: the person it happened to, a narrator, or the characters themselves? |
| Characters | What can a stranger tell about them before they speak? Give each one thing that nobody else has |
| Places | Where does the turn happen? Can the first place come back at the end, changed? |
| Style | Is it a memory, a joke, a fear, a legend? Watercolour, comic, shadow and miniature do not tell the same story |
| Music, colour and light | What changes in them at the turn? Give one colour to the object that matters |
| Shape and length | Where will it be posted? Then only as long as the story holds |

Now look for a template in `scene-library` whose **shape** fits the finished story. If one fits, offer it. If none does, say so and design the film new. Never bend the story to fit a template.

## 6. Show it and ask once

Send one message, in the user's language:

1. The story as you understood it, in two sentences
2. The finished story, short enough to read in a minute
3. **What I added** and **what I cut**, one line each. Never leave this out
4. The best opening with its first picture and big words, and two others
5. The design in three lines: who, where, how it looks and why
6. At most three questions, each with what you assume until they answer

Ask: approve, change something, or go back to an earlier step? If the user said "just make it", choose yourself, go on, and still show point 3 with the film.

Then make it: `scene-library` for an animated film, or the next stage of the studio.

## The blueprint

Somebody who wants to write with another AI first, or plans a channel, can get the blueprint: one prompt that makes any AI answer in a form that is easy to read here. Print it with `node -e 'import("../scene-library/blueprint.js").then((m) => console.log(m.blueprint({ screen: "en" })))'` in this folder, and give it as text to copy. `screen: "hi"` gives it in Hindi.

## Check before you show it

- Can you tell the story in one sentence with "but" and "therefore" in it?
- Take out the main character. Does the story fall apart? It should.
- Is every name, number and line that had to stay still there?
- Does the end answer the opening, in a way that the viewer did not guess and could have?
- True story: could the people in it watch it and say "yes, that is how it was"?

## In an app

`story.js` in `scene-library` does the same as one question: `understand({ prompt })` gives the plan, and `create({ prompt, story: true })` makes the film from it. See `HOST.md` there.

## When the story is about pain

People sometimes tell something that hurts now. Be kind before you are an editor. Ask if they want it filmed at all. If somebody may be in danger, leave the film and point them to people close to them and to local help.

One full run, from a rough story to a film: [references/worked-example.md](references/worked-example.md).
