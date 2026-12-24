# Contributing

Thanks for helping. You can add a new video skill, improve one, or report a problem in an issue.

## What fits

Skills that help Claude make videos: scripts, visual styles, animation, generation, editing, captions, sound or publishing.

## Only share what you may share

- You made the skill, or its owner lets you publish it under an open licence.
- Do not include other people's videos, frames, music, voices, fonts or scripts unless their licence allows it. Name the source and licence of anything you include.
- Do not add skills that copy a known character or a real person's likeness or voice without permission.
- If a good skill cannot be copied here, open an issue with a link to it instead.

## Add a skill

1. Fork the repo and create a branch from `dev`.
2. Copy `template/my-video-skill` to `plugins/video/skills/your-skill-name`.
3. Write `SKILL.md`. The folder name and the `name` field must match. Set `license` and `author`.
4. Add a row for it in `README.md` and in `plugins/video/skills/video-studio/SKILL.md`.
5. Check it:

   ```bash
   pip install pyyaml
   python3 scripts/validate.py
   ```

6. Try it in Claude Code with `claude --plugin-dir ./plugins/video`.
7. Open a pull request to `dev`.

## Rules for skill files

- Lowercase names with hyphens, at most 64 characters, without the words `claude` or `anthropic`.
- Keep `SKILL.md` short. Put long material in `references/` and code in `scripts/`.
- No file over 5 MB, and no Git LFS.
- No API keys, passwords, email addresses or paths from your own computer.
- Scripts must be readable source. They must not download and run hidden code, send data anywhere without saying so, or change files outside the user's project.
- Do not add a `version` to `plugin.json` or `marketplace.json`. Every merged commit counts as an update.

## Review

A maintainer reads every file, including scripts, before merging. A passing check does not mean that a skill is safe or approved.

Contributions are shared under the licence named in the skill. If none is named, they are under this repo's MIT licence.
