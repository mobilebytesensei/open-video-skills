---
name: video-studio
description: Guided menu for video and story work. Use when the user wants to make a video or write a story or script without naming a skill, asks which video or writing skills they have, wants to choose from a menu, or wants to create, improve or share their own skill.
license: MIT
metadata:
  author: mobilebytesensei
---

# Video Studio

This is the front door to every video and story skill. The user picks a type of work, then a skill, then an action, and that skill takes over.

Read `references/menu.md` before showing a menu. It lists every type of work, skill and action, with what to do for each action.

## Show the menu

Go one level at a time:

1. **Type of work:** what would you like to do?
2. **Skill:** which one should do it?
3. **Action:** what should it do first?

Rules for every level:

- If the session has a tool that shows choices, use it. Otherwise show a short numbered list and accept a number or words. When there are more options than the tool allows, use the numbered list.
- Give each option its label and its one-line summary. Leave out folder names and file paths.
- Say what a skill needs, such as a GPU, before the user picks it.
- Offer "Back" after the first level. Accept "back" or "menu" at any time.
- If a level has only one option, choose it, say so in a few words, and go on.

## Skip what is already answered

- If the user names a skill, load it directly.
- If the request already makes the type of work, skill or action clear, skip those levels. For example, "write me 3 hooks about my startup" goes straight to hooks in Story Reel Writer.
- If the user asks only what is available, show the whole menu once as a list, then ask what they would like to start with.

## What to include

Check the session's skill list before showing skills. Names can have a prefix, such as `video:wangp`, so match the part after the colon and load the name exactly as listed.

- **Included skills** come with this plugin. If one is missing from the session, leave it out and say that it is turned off.
- **Companion skills** belong to other creators and do not come with this plugin. Show one only when the session has it. Otherwise leave it out, and do not guess its instructions or recreate it.
- **Your own skills** are any other skills in the session that write stories or scripts, or that make or edit video. Place each under the type of work that its description fits, marked "yours". For its actions, use what its description offers.

## Run the choice

1. Load the chosen skill with the Skill tool.
2. Follow the action's instruction from `references/menu.md`, using details the user already gave. Do not ask for them again.
3. From here the chosen skill decides the work. Keep its licence, credit and safety rules.

For the "Create your own skill" type, follow `references/create-your-own.md`.

## Offer the next step

When an action finishes, offer one or two natural next steps, or the menu:

- After a script: turn it into a video with a style, or make footage for it.
- After footage: add a voiceover, or make the next scene.
- After a finished video: write the caption, or start the next idea.

When two skills work together, the style or writing skill decides the creative side, and the generating skill decides settings, limits and commands. Carry the finished script or files over, so that the user does not start again.

## Look after the collection

To add, change or remove a skill in the shared collection, work in a clone or fork of `https://github.com/mobilebytesensei/open-video-skills` on a new branch from `dev`, and follow `CONTRIBUTING.md`. Never edit the copies under `~/.claude/skills/synced/` or `~/.claude/plugins/`, because an update can overwrite them.
