# Open Video Skills

Write stories and make videos with Claude, by picking from a menu. Everything comes in one plugin, and you can add skills of your own.

This is an independent community project. It is not affiliated with or endorsed by Anthropic.

## How it works

Say **"show me the video menu"**. You pick three things, and the right skill takes over:

```
1. Type of work        2. Skill                   3. Action

Write a story       →  Story Reel Writer       →  Give me hooks
or script                                         Write a full script
                                                  Review my script

Make a video in     →  GrowKaz Cutout Tales    →  Make a short scene
a ready style                                     Turn my voiceover into a video
                                                  Show me a preview first

Generate or edit    →  WanGP                   →  Set it up
footage with AI                                   Make a video from text or a picture
                                                  ...

Create your own     →  Build a skill           →  Make a new skill
skill                                             Improve a skill I have
                                                  Share my skill with everyone
```

When an action finishes, you are offered a next step, such as turning your new script into a video. If you already know what you want, just ask for it and the menu is skipped.

## Install

**Claude on the web or desktop:** open Plugins, then Add, then Add marketplace. Enter `mobilebytesensei/open-video-skills` and add the `video` plugin. It also reaches Claude Code when you sign in there with the same Claude account.

**Claude Code only:**

```
/plugin marketplace add mobilebytesensei/open-video-skills
/plugin install video@open-video-skills
```

Use one of the two, not both, or the skills can load twice.

## Skills

<!-- skills:start -->
### 1. Write a story or script

Hooks, scripts and reviews, before any video is made.

| Skill | What it does | You can pick | Needs | Licence |
| --- | --- | --- | --- | --- |
| [Story Reel Writer](plugins/video/skills/story-reel-writer) | Story hooks and scripts for Reels, Shorts and TikTok | Give me hooks<br>Write a full script<br>Review my script | Nothing | MIT |

### 2. Make a video in a ready style

Pick a finished look and get a complete video.

| Skill | What it does | You can pick | Needs | Licence |
| --- | --- | --- | --- | --- |
| [GrowKaz Cutout Tales](plugins/video/skills/growkaz-cutout-tales) | Narrated 2D cutout story scenes, drawn in code and rendered to MP4 | Make a short scene<br>Turn my voiceover into a video<br>Show me a preview first | Python, pycairo, ffmpeg | MIT |

### 3. Generate or edit footage with AI

Make clips, images, speech or music with AI models.

| Skill | What it does | You can pick | Needs | Licence |
| --- | --- | --- | --- | --- |
| [WanGP](plugins/video/skills/wangp) | Video, images, speech and music with open models on your own GPU | Set it up<br>Make a video from text or a picture<br>Edit or extend a video<br>Make an image, speech or music<br>Fix a problem | WanGP, a supported GPU | MIT |

### 4. Create your own skill

Save your own style or method, for yourself or to share.

| Skill | What it does | You can pick | Needs | Licence |
| --- | --- | --- | --- | --- |
| [Build a skill](plugins/video/skills/video-studio) | Guides you through making, improving or sharing a video or writing skill | Make a new skill<br>Improve a skill I have<br>Share my skill with everyone | Nothing | MIT |
<!-- skills:end -->

### Companion skills

These belong to other creators, so their files are not in this repo. If you already have one turned on in Claude, it appears in the menu too.

| Skill | Type of work | What it does |
| --- | --- | --- |
| KazChart (`kazchart-skill`) | Make a video in a ready style | Narrated ocean and nature explainers in a deep-sea documentary style |
| Warden AI Story Shorts (`zelva-story-video`) | Make a video in a ready style | True-story vertical Shorts in a hand-drawn 2D style |

Own one of these and want it included? Open a pull request with the skill and an open licence.

## Create your own

Pick **Create your own skill** in the menu, or say "help me create my own video skill". Claude asks what it should make, drafts it, and tries it with you. Then you choose:

- **Keep it private:** it stays in your own Claude and shows up in your menu.
- **Share it:** Claude helps you open a pull request, so that everyone can use it.

## Try it

- "Show me the video menu"
- "Write a story Reel about my first failed app launch"
- "Make a 30-second cutout story about a lighthouse keeper"
- "Help me create my own whiteboard explainer skill"

## Contribute

New skills and fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), start from the [template](template/my-video-skill), and open a pull request to `dev`.

```
plugins/video/skills/
├── video-studio/          the menu
│   ├── categories.json    types of work
│   └── companions.json    skills listed by name only
└── your-skill/
    ├── SKILL.md           how the skill works
    └── menu.json          its place in the menu, and its actions
```

The menu and the skill list above are built from these files with `python3 scripts/validate.py --fix`.

Skills can include scripts that run on your computer. Read a skill before you use it, especially after an update.

## Licence

[MIT](LICENSE), unless a skill's folder names another licence.
