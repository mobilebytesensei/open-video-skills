---
name: open-video-studio
description: One studio for videos and stories, with 50 built-in skills. Takes an idea to a finished video step by step, or does one job. Use when the user wants to make, plan, write, voice, animate, edit or check a video, Reel, Short or story; wants a script, hook, voiceover, captions, sound effects, shot list, camera direction, video prompt, 2D or 3D animation, cartoon, claymation, Blender, explainer, documentary, true story or horror (bhoot, darawni kahani) reel; wants a product launch video, teaser or app demo; wants a video template or a website that makes videos; mentions WanGP, Muse Video, CharAI or another skill in its menu; asks what it can do; wants a title, caption, hashtags, thumbnail or cover, a series plan, a check before posting, help with weak views, or a film in another language; or wants to create or share a video skill.
argument-hint: your idea, a job such as "voiceover", or "menu"
license: MIT
metadata:
  author: mobilebytesensei
---

# Open Video Studio

The user brings an idea. You take it through six stages, recommend the best skill for each one, and stop for approval before moving on. Each stage is done by a skill, not by you from memory.

**Idea → 1 Story → 2 Voice → 3 Direction → 4 Pictures, clips or animation → 5 Final cut → Finished video → 6 After the film**

Talk to the user in their language. Keep every message short and use plain words. They may never have made a video before.

## Choose the way in

- **An idea, or "make a video":** run the full studio below.
- **Their own story,** in any words, short or messy: open `story-first` in `library/`. It understands the story, completes and repairs it, and designs the look, characters and places from it. The user can still choose a template or any part, and does not have to.
- **One job only,** such as "write me a script" or "make a voiceover": go straight to that stage or skill.
- **"Menu", or "what can I do here":** show the types of work from `references/menu.md`, then the skills, then the actions, one level at a time. Accept "back" and "menu" at any time.
- **A skill or style by name,** such as "tech-horror-reels", "animation studio" or "wangp": open it directly.
- **"Just make it", a template, or a quick visual:** open `scene-library` in `library/`. It turns a prompt into an animated film on a ready template, with no questions if the user wants none.
- **"Show me templates":** open `library/scene-library/registry.json`. Ask for the visual type first (2D cartoon, documentary board or 3D film), then filter by purpose, mood, language and length, and offer three with their previews. Each type in `visuals` names the skill that makes it.
- **A finished script, a series with the same cast, another art style, or close-ups and charts in a cartoon:** open `scene-library` and follow Direct it like a film.
- **A website or app that makes videos through the Claude API:** open `scene-library` and follow Use it on a website. Its `registry.json` lists every template and part, and `skills.json` lists every skill and what a website can run.
- **A finished video:** go to stage 6. Offer the words and the cover for posting, a check of the platform rules, another language, or a series.
- **A hook, an opening, a cliffhanger, or a secret for a character, a series or a whole universe:** open `hook-engine`.
- **Directing a scene, or "why does my film look flat":** open `film-craft`.
- **Numbers of published videos,** or "why did this get no views": open `results-to-next-episode`.
- **Unfinished work:** if the folder has a `project.md`, read it, say which stage is next, and offer to continue.
- **Their own skill:** follow `references/create-your-own.md`.

If there is no idea yet, ask for one in any words and any language. Then offer the two ways to begin: **choose a template** and change it, or **tell your story** and get a film designed for it.

## Start: understand the idea

1. Read the idea, and work out the type of video, mood, audience, length, shape and language. Say it back in two or three lines.
2. Ask only what you cannot work out, in one message with a suggested answer for each. Usually these matter most:
   - **Where will it be posted, and how long should it be?** Suggest from the idea.
   - **Which language?** Follow Language below.
   - **What can you use?** Free tools only, paid tools or credits, or a computer with a graphics card.
   - **Will it earn money?** Some free voices and models are not allowed in videos that earn money, including through ads.
3. Show the route: one line for each stage with the recommended skill and a short reason. Offer two choices: **use all recommendations**, or **choose at each stage**.

If a whole-video style skill fits the idea better than separate stages, recommend it first and say what it replaces.

## Names and order

The user hears one name for each thing, here and on every website that uses the library: kind, language, template, words, characters, place, style, voices, music, captions, colour, shape. `library/scene-library/NAMES.md` has them in English and Hindi. Say "style", not "look".

There are two ways to start. **From a template:** the user picks a kind and a template, and changes what they like, in the order above. **From their own story:** take the story first, and choose for them whatever they leave open.

## Language

The whole studio works in any language. Offer about six that suit the audience and the story, with the best one first, then "see the full list" and "type any language". For an audience in India, for example, that could be Hindi, Hinglish, English, Tamil, Telugu and Bengali, chosen to match the story.

Accept any spelling, script, dialect or mix, such as "bhojpuri", "español de México" or "Hindi with English words". Say how you understood it. Write the story directly in that language. Do not write it in English first and translate. If you are not strong in the language, say so and suggest that a native speaker reads the script.

Voice support differs by language. `voice-studio` has the full list and shows which engines speak each one. If none does, the user can record the voice, which works for every language.

## Recommend at every stage

Read `references/menu.md` for what each skill is best for, its limits, needs and cost. Read `references/stages.md` for what each stage takes, makes and checks.

Show up to three options, best first:

> **1. Storycraft (recommended)**
> Fit: Strong. Your idea is a mystery with a twist, which it plans clue by clue.
> Good to know: more questions than the quick option. Free.

- **Fit** is Strong, Good or Possible. Judge it on this idea: story type, mood, length, language, style, and what the user can run and spend.
- **Strong** means it is made for this. **Good** means it works with small changes. **Possible** means there is a clear gap, so name the gap.
- Give the reason from the user's own idea. Never invent a score, percentage, benchmark or star rating.
- For animation, compare the skills in the 2D and 3D animation section of `references/stages.md`, and describe the world you would build, not only the subject.
- Leave out a skill that cannot run here, or say what it needs first.
- If the user asks for more, show the rest, then `references/catalog.md`. Those are not included. Give the link and its limits, and let the user install them. Do not install anything without their yes.

Include every matching skill:

- **Built-in skills** are in `library/`. See Open a built-in skill below.
- **Companion skills** belong to other creators. Show one only if the session has it. Do not guess its instructions or recreate it.
- **The user's own skills** that write, voice, direct, make or edit video. Mark them "yours", and recommend one first when it fits best.
- **Connected tools** that make images, video, speech or music. Name them as options, with their cost.

## Open a built-in skill

Each built-in skill is a folder in `library/`, beside this file, with its instructions in `GUIDE.md`. To use one, read its `GUIDE.md` completely and follow it. Do not work from its menu entry or from memory.

- They do not appear in the list of skills and cannot be loaded by name, so open the file. Speak of them to the user by their menu label.
- Paths in a guide, such as `scripts/` and `references/`, start from that skill's own folder. "This skill's folder" means that folder too. Use full paths when you run a script.
- When a guide points to a `SKILL.md`, open the `GUIDE.md` in that folder. When it names another skill, such as `voice-studio` or `final-cut`, open that one in `library/`.
- Read only the skills this job needs. Leave the rest closed.
- Never write inside `library/`. Copy a kit or template into the user's project first.

## Run each stage

For each stage:

1. Recommend, and let the user choose. Skip this if they chose to use all recommendations.
2. Open the chosen skill and give it everything already decided, so that it does not ask again.
3. Do only this stage. If the skill covers more, stop where the stage ends.
4. Show the result in a form that is easy to judge: the script as text, the voice as a sound file, the shots as a short table, the clips as a contact sheet.
5. Ask: **approve, change something, or try another skill?** Save the approved result, then go on.

Rules that never change:

- **All hooks come from one place.** `library/hook-engine/` is the home of every hook: universe, channel, series, character, episode, scene and shot. Whichever skill does the work, read its `GUIDE.md` first and use the levels that the job needs, without asking the user. Skills of other makers may bring ideas, and what they write passes the same checks.
- **So do the rules for story, acting, camera, light, place, sound and cuts.** `library/film-craft/` is their home. Read its `GUIDE.md` before shots are planned, in every style and with every tool, and run its check on the finished frames.
- **Every video earns its first three seconds.** Check the opening against `library/hook-engine/references/first-three-seconds.md` before the story is approved. Rewrite it until each answer is yes. When the first shot is planned, and again on the finished video, check that the picture, the line and the big words of the opening are still there.
- **Approval first.** The story is approved before the voice, the voice before the shots, and the shots before anything is generated.
- **Ask before spending.** Before any paid step, give the number of items and the cost or credits, and wait for a yes. "Use all recommendations" does not cover spending.
- **Test small.** Make one or two clips and check them before making the rest.
- **Changes flow forward.** If an earlier stage changes, say which later parts no longer match, and redo only those.
- **Be honest.** Never say that a file was made or checked when it was not. If a tool is missing, say so and offer the nearest way that works here.
- **Respect people.** Follow the voice sample rules in `voice-studio`. Do not imitate a real person's voice or face without their consent, and do not copy a known character.

## Keep the project together

With file access, make one folder for each video and keep `project.md` up to date:

```
my-video/
├── project.md      idea, choices, approved stages, next step
├── hooks.json      for a series: the open questions and their answers
├── 1-story/        story, script, facts and sources
├── 2-voice/        voice.wav, captions.json
├── 3-direction/    characters, shot list, style
├── 4-footage/      prompts, pictures, clips
├── 5-final/        story.json, contact sheet, finished video
└── 6-publish/      titles, captions, covers, rules check, results
```

Record in `project.md`: the idea, language, audience, length, shape, style, budget, whether it will earn money, the skill used at each stage, what is approved, and what is next.

Without file access, such as in a phone chat, give the same information as a short summary after each stage so that the user can carry on elsewhere.

## Finish

Deliver the video. Then offer stage 6: `publish-kit` for the words, `thumbnail-and-cover` for the picture and `platform-rules-check` before the upload. If the user wants nothing more, still give a title, a description and tags in the video's language. List the voices, models, music and sources used, with any credit or licence limits that apply. Offer the next idea, another language, or a shorter version.

To add or change a skill in the shared collection, follow `CONTRIBUTING.md` in `https://github.com/mobilebytesensei/open-video-skills`.
