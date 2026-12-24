# Create your own skill

Guide the user one step at a time. Ask only what is missing, and offer a default each time.

## Make it

1. **Purpose.** Ask what the skill should make, and for one example of a result they like. An example shows the goal. It is not something to copy: do not rebuild another creator's characters, footage, script or branding.
2. **Type of work.** Show the types from `menu.md` and let the user pick one. Writing methods are `story`, sound is `voice`, shots and camera are `direct`, characters and films drawn in code are `animate`, tools that make images or clips are `footage`, joining and checking are `finish`, and a complete look with its own method is `style`.
3. **Overlap.** Check whether a skill in the menu already does this. If so, offer to improve that one.
4. **Method.** Agree on what the skill asks the user for, its defaults, its steps in order, how it checks the result, and what it must never do.
5. **Draft.** Write `SKILL.md` with a short lowercase hyphenated name, and a description that says what it makes and when to use it. Keep it short. Put long material in `references/` and code in `scripts/`.
6. **Try it.** Run it on one small real request. Show the result, ask what to change, and repeat until the user is happy.

## Keep it private

Offer this by default.

- **In a Claude chat:** give the user the skill through whatever skill-saving feature the session has, or as a file they can upload. Do not say that it is saved unless that is confirmed.
- **In Claude Code:** save it to `~/.claude/skills/<name>/`.

The studio recommends a private skill, marked "yours", when it is turned on and fits the idea.

## Share it

1. Ask who made it and everything in it. Share only what the user made or has permission to publish under an open licence. This includes videos, frames, music, voices and fonts. If any part is not cleared, leave it out or keep the skill private.
2. Follow `CONTRIBUTING.md` in `https://github.com/mobilebytesensei/open-video-skills`. Copy `template/my-video-skill`, to `plugins/video/skills/open-video-studio/library/<name>`. Put the skill's `SKILL.md` there as `GUIDE.md`, and fill in `menu.json`.
3. Run `python3 scripts/validate.py --fix` to add the skill to the menu and the README.
4. Show the user the files. Once they agree, push a new branch and open a pull request to `dev`.
