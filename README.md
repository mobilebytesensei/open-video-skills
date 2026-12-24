# Open Video Skills

Write stories and make videos with Claude, by picking from a menu. Everything comes in one plugin, and you can add skills of your own.

This is an independent community project. It is not affiliated with or endorsed by Anthropic.

## How it works

Say **"show me the video menu"**. You pick three things, and the right skill takes over:

```
1. Type of work        2. Skill                   3. Action

Write a story       →  Story Reel Writer       →  Give me hooks
or script              Khazix Writer              Write a full script
                       Deep Research              Review my script

Make a video in     →  Red Thread True Stories →  Start a new story
a ready style          GrowKaz Cutout Tales       Use my story idea
                                                  Write the script only
                                                  Build the video from my pictures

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

Research, hooks, scripts and articles, before any video is made.

| Skill | What it does | You can pick | Needs | Licence |
| --- | --- | --- | --- | --- |
| [Deep Research (HV Analysis)](plugins/video/skills/hv-analysis) | Sourced report on a product, company, idea or person, by Khazix | Research a topic<br>Find the story in a topic | Web search; Python for PDF or HTML | MIT |
| [Khazix Writer (Chinese)](plugins/video/skills/khazix-writer) | Long Chinese articles for WeChat in a warm, conversational style, by Khazix | Write an article<br>Check my topic idea<br>Improve my draft | Nothing | MIT |
| [Story Reel Writer](plugins/video/skills/story-reel-writer) | Story hooks and scripts for Reels, Shorts and TikTok | Give me hooks<br>Write a full script<br>Review my script | Nothing | MIT |

### 2. Make a video in a ready style

Pick a finished look and get a complete video.

| Skill | What it does | You can pick | Needs | Licence |
| --- | --- | --- | --- | --- |
| [GrowKaz Cutout Tales](plugins/video/skills/growkaz-cutout-tales) | Narrated 2D cutout story scenes, drawn in code and rendered to MP4 | Make a short scene<br>Turn my voiceover into a video<br>Show me a preview first | Python, pycairo, ffmpeg | MIT |
| [Red Thread True Stories](plugins/video/skills/red-thread-stories) | Checked true stories in a black block-print look, led by one red object | Start a new story<br>Use my story idea<br>Write the script only<br>Build the video from my pictures | Python, Pillow, numpy, ffmpeg; pictures or clips from any tool | MIT |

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

## Credits

- **Khazix Writer** (`khazix-writer`) and **Deep Research** (`hv-analysis`) are by 数字生命卡兹克 (Khazix), from [khazix-skills](https://github.com/KKKKhazix/khazix-skills), under the MIT licence. Their instructions are in Chinese. Here they have a short English description, source details and a menu entry added; the rest is unchanged. The original repo has more skills and the latest versions.
- **GrowKaz Cutout Tales** is by Grow With Kaz, under the MIT licence.
- **Story Reel Writer** adapts its five-beat method from FXJ Studio's free guide, The Story Reel Formula.

## Create your own

Pick **Create your own skill** in the menu, or say "help me create my own video skill". Claude asks what it should make, drafts it, and tries it with you. Then you choose:

- **Keep it private:** it stays in your own Claude and shows up in your menu.
- **Share it:** Claude helps you open a pull request, so that everyone can use it.

## Try it

- "Show me the video menu"
- "Write a story Reel about my first failed app launch"
- "Make a true story Short about an object that changed history"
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
