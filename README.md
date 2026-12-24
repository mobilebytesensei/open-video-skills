# Open Video Skills

Community skills for making videos with Claude, in one plugin. Ask for a video and `video-studio` picks the skill that fits.

This is an independent community project. It is not affiliated with or endorsed by Anthropic.

## Skills

| Skill | What it does | Needs | Licence |
| --- | --- | --- | --- |
| [`video-studio`](plugins/video/skills/video-studio) | Picks the right skill for a request and guides new contributions | Nothing | MIT |
| [`story-reel-writer`](plugins/video/skills/story-reel-writer) | Writes story hooks and scripts for Reels, Shorts and TikTok | Nothing | MIT |
| [`growkaz-cutout-tales`](plugins/video/skills/growkaz-cutout-tales) | Draws narrated 2D cutout story scenes and renders them to MP4 | Python, pycairo, ffmpeg | MIT |
| [`wangp`](plugins/video/skills/wangp) | Guides Claude in generating and editing video on your own GPU | [WanGP](https://github.com/deepbeepmeep/WanGP), a supported GPU | MIT (WanGP has its own) |

## Install

**Claude on the web or desktop:** open Plugins, then Add, then Add marketplace. Enter `mobilebytesensei/open-video-skills` and add the `video` plugin. It also reaches Claude Code when you sign in there with the same Claude account.

**Claude Code only:**

```
/plugin marketplace add mobilebytesensei/open-video-skills
/plugin install video@open-video-skills
```

Use one of the two, not both, or the skills can load twice.

## Try it

- "Make a 30-second cutout story about a lighthouse keeper"
- "Write a story Reel about my first failed app launch"
- "Help me set up WanGP and make a 5-second clip"
- "Which video skills do I have?"

## Contribute

New skills and fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), start from the [template](template/my-video-skill), and open a pull request to `dev`.

Skills can include scripts that run on your computer. Read a skill before you use it, especially after an update.

## Licence

[MIT](LICENSE), unless a skill's folder names another licence.
