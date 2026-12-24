---
name: video-studio
description: Umbrella for the Open Video Skills collection. Use when the user wants to make a video without naming a style or tool, asks which video skills are available, or wants to add, change or remove a skill in this collection.
license: MIT
metadata:
  author: mobilebytesensei
---

# Video Studio

This skill sends a video request to the right skill in the collection, and sets how skills are added and changed. It does not repeat the instructions of the skills it lists.

The collection is one plugin named `video`, so its skills appear in a session as `video:<name>`, such as `video:wangp`.

## Registry

### Styles: how the video looks and is told

| Skill | Use it for |
| --- | --- |
| `growkaz-cutout-tales` | Narrated 2D cutout or puppet-style story scenes, drawn in code and rendered to MP4 |

### Writing: scripts and hooks only

| Skill | Use it for |
| --- | --- |
| `story-reel-writer` | Story hooks and scripts for Reels, Shorts and TikTok, and reviewing a script before posting |

### Engines: what makes the footage

| Skill | Use it for |
| --- | --- |
| `wangp` | Generating or editing video, images, speech and music with open models on the user's own GPU |

Any other skill in the session whose name starts with `video:` belongs here too, even if it has no row yet. Use its description to route to it.

## Route a request

1. If the user names a skill, load that one directly.
2. Otherwise match the request by topic, look, length and format.
3. If one skill clearly fits, load it and follow it. Say in a few words which one was picked.
4. If two or more fit equally, ask one short question that names them.
5. If none fits, say so and use another available video skill or tool. Do not force a request into a style that does not suit it.

If a registered skill is not in the session's skill list, tell the user that it is not turned on. Do not guess its instructions.

### Combine skills

- Use a writing skill when the user wants only a script, or when the chosen style has no script method of its own.
- A style skill decides the story, look, pacing and prompts. An engine skill makes the clips. Use both only when the user asks for that engine or the style needs generated footage.
- When they conflict, the style skill decides the creative side, and the engine skill decides settings, limits and commands.

## Add a skill to the collection

Work in a clone or fork of `https://github.com/mobilebytesensei/open-video-skills`, on a new branch from `dev`.

1. Read `CONTRIBUTING.md`. Check for a skill that already does the job, and offer to improve it instead.
2. Confirm that the user made the skill or has its owner's permission to share it. Without that, do not copy it in.
3. Copy `template/my-video-skill` to `plugins/video/skills/<name>` and write the skill.
4. Add one row to the registry above and one to the table in `README.md`. If no group fits, add one.
5. Run `python3 scripts/validate.py`.
6. Show the user what changed. Once they agree, commit, push the branch and open a pull request to `dev`.

## Change or remove a skill

- **Change:** edit the skill in the repo. Update its rows only if its purpose or name changed.
- **Remove:** delete its folder and both of its rows together, after the user confirms.
- Keep every licence, author and credit notice that a skill came with.
- Never edit the copies under `~/.claude/skills/synced/` or `~/.claude/plugins/`, because an update can overwrite them.
