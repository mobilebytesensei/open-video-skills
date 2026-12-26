# Contributing

Thanks for helping. You can add a new video or writing skill, improve one, or report a problem in an issue.

## What fits

Every skill belongs to one type of work in the menu:

| `category` | Type of work | Examples |
| --- | --- | --- |
| `story` | Story and script | Ideas, research, hooks, scripts, script reviews |
| `voice` | Voice and sound | Narration, characters, dubbing, sound effects, music |
| `direct` | Direction and camera | Shot lists, camera moves, light, acting, consistent characters |
| `footage` | Pictures and clips | Prompts, image and video tools |
| `finish` | Final cut and checks | Editing, captions, sound mix, quality checks |
| `publish` | After the film | Titles, covers, platform rules, results, series, translation |
| `animate` | 2D and 3D animation | Characters, worlds and films drawn in code |
| `style` | Whole video in a ready style | A finished look with its own method, from idea to video |

If none fits, suggest a new type in an issue first.

## Only share what you may share

- You made the skill, or its owner lets you publish it under an open licence.
- Do not include other people's videos, frames, music, voices, fonts or scripts unless their licence allows it. Name the source and licence of anything you include.
- To bring in someone else's openly licensed skill, see [Skills that come from another project](#skills-that-come-from-another-project).
- Do not add skills that copy a known character or a real person's likeness or voice without permission.
- If a good skill cannot be copied here, link to it. Add it to `catalog.json` in `plugins/video/skills/open-video-studio/`, with its licence and limits. If it has no public repo, use `companions.json`: the studio then offers it to people who already have it. None of its files are copied.

## Add a skill

1. Fork the repo and create a branch from `dev`.
2. Copy `template/my-video-skill` to `plugins/video/skills/open-video-studio/library/your-skill-name`.
3. Write `GUIDE.md`. It works like a `SKILL.md`, but has another name so that people see one studio in their list and not every skill. The folder name and the `name` field must match. Set `license` and `author`.
4. Fill in `menu.json`: the `category`, a `label`, a `summary`, what it is `best_for`, its `limits`, what it `needs`, its `cost`, and the `actions` a user can pick. If a website can run the skill with only the Claude API because it needs no files or tools, add `"website": "text"`. The studio recommends skills from this, so be honest about the limits. For each action, `do` tells Claude what to ask for and which part of `GUIDE.md` to follow.
5. Add it to the menu and README, and check everything:

   ```bash
   pip install pyyaml
   python3 scripts/validate.py --fix
   ```

6. Try it in Claude Code with `claude --plugin-dir ./plugins/video`. Give the studio an idea that suits your skill, and check that it is recommended for the right reason.
7. Open a pull request to `dev`.

## Add a template, character or place

The Scene Library is the quickest way to help. Take an [open issue](https://github.com/mobilebytesensei/open-video-skills/issues) by commenting on it, and read [its page for contributors](plugins/video/skills/open-video-studio/library/scene-library/CONTRIBUTING.md): where things are, the rules and how to add each kind of part. Then run:

```bash
cd plugins/video/skills/open-video-studio/library/scene-library
node build.mjs --previews
node check.mjs
```

This checks every name, updates `registry.json` and `schema.json`, and draws the missing previews. It needs Node and Playwright. Look at each new preview before you open a pull request.

## Skills that come from another project

`upstreams.json` lists where these skills come from, so that they do not fall behind. A weekly check reads it.

**Copied skills** stay the same as their source. This also works if you keep your skill in your own repo and want it included here.

1. Add an entry under `copied`: the skill name, its `repo`, `branch` and `path`, the licence file and licence, the author, and the full id of the commit to start from. Optional: one sentence in `english` if the skill is in another language, and `include` or `exclude` lists of files and folders.
2. Create `plugins/video/skills/open-video-studio/library/<name>/menu.json`. The update script saves the source's `SKILL.md` as `GUIDE.md`.
3. Run `python3 scripts/sync_upstreams.py --apply --force`, then `python3 scripts/validate.py --fix`.
4. Add the author to the README credits.

Do not edit a copied skill here, apart from its `menu.json`. The next update would undo the edit, so the check refuses it. Send the improvement to its source instead.

**Watched skills** are written here about a tool that changes, such as WanGP. Add an entry under `watched` with the files to watch. When they change, an issue opens. Update the skill, then run `python3 scripts/sync_upstreams.py --reviewed <name>`.

To see what has changed at any time, run `python3 scripts/sync_upstreams.py`.

## Rules for skill files

- Lowercase names with hyphens, at most 64 characters, without the words `claude` or `anthropic`.
- **Hooks have one home:** `library/hook-engine`. A skill that tells, directs, animates or publishes stories links to it, and has no hook rules of its own. A better rule goes into `scene-library/hook-rules.js`, so that every skill and every app gets it.
- **The craft of a film has one home too:** `library/film-craft`, for story, acting, camera, light, place, sound and cuts. A skill that writes, directs, draws, films or edits links to it. A better rule goes into `scene-library/film-craft.js`. A skill keeps only what is special to its own tool or style.
- Keep `GUIDE.md` short. Put long material in `references/` and code in `scripts/`.
- No file over 5 MB, and no Git LFS.
- No API keys, passwords, email addresses or paths from your own computer.
- Scripts must be readable source. They must not download and run hidden code, send data anywhere without saying so, or change files outside the user's project.
- Do not add a `version` to `plugin.json` or `marketplace.json`. Every merged commit counts as an update.

## Review

A maintainer reads every file, including scripts, before merging. A passing check does not mean that a skill is safe or approved.

Contributions are shared under the licence named in the skill. If none is named, they are under this repo's MIT licence.
