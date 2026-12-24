# Open Video Skills

Write stories and make videos with Claude, by picking from a menu. Everything comes in one plugin that works in both Claude and Claude Code, and you can add skills of your own.

[How it works](#how-it-works) · [Use it in Claude](#use-it-in-claude) · [Use it in Claude Code](#use-it-in-claude-code) · [Skills](#skills) · [Create your own](#create-your-own) · [Updates](#how-skills-stay-up-to-date) · [Contribute](#contribute)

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

## Which one should I use?

The skills and the menu are the same in both. What differs is where the work runs.

| | Claude (web, desktop, phone) | Claude Code |
| --- | --- | --- |
| Best for | Stories, scripts, research, planning | Building videos, and working with files on your computer |
| Files | Attach them to the chat, and download the results | Reads and saves in your project folder |
| WanGP on your own GPU | Helps with setup, prompts and settings. It cannot reach WanGP at its default local address | Can run WanGP when both are on the same computer |
| Skills that render video | Needs code execution turned on. Better for short videos | Needs Python and ffmpeg installed. Better for longer videos |
| Making skills to share | Drafts the skill with you | Drafts, checks and opens the pull request |

Many people write in Claude and build in Claude Code.

## Use it in Claude

**Set up once, on the web or desktop**

1. Open **Plugins**, then **Add**, then **Add marketplace**. If your sidebar shows **Customize**, Plugins is inside it.
2. Enter `mobilebytesensei/open-video-skills`.
3. Add the **video** plugin and make sure it is turned on.

On a Team or Enterprise plan, an owner may need to allow this first.

**Every time**

1. Start a new chat and say **"show me the video menu"**. You can also type `/` and pick `video-studio`.
2. Pick a type of work, a skill and an action. Say "back" or "menu" at any time.
3. Answer its questions, and attach your voiceover, pictures or clips if it asks for them.
4. Download the result, or pick one of the next steps it offers.

**Update:** open the marketplace or plugin in Plugins and choose **Check for updates**. New skills appear in new chats.

## Use it in Claude Code

**Set up once.** If you added the plugin in Claude, sign in to Claude Code with the same account and restart it. The plugin arrives by itself, so skip the commands below.

Otherwise, run these inside Claude Code:

```
/plugin marketplace add mobilebytesensei/open-video-skills
/plugin install video@open-video-skills
/reload-plugins
```

Use one way, not both, or the skills can load twice.

**Every time**

1. Make a folder for your video, and start Claude Code in it:

   ```bash
   mkdir my-video && cd my-video
   claude
   ```

2. Say "show me the video menu", or run `/video:video-studio`.
3. Pick a type of work, a skill and an action. To skip the menu, run a skill directly, such as `/video:story-reel-writer`.
4. Put your voiceover, pictures or clips in the folder. The finished files are saved there too.

**Update:** run `/plugin marketplace update open-video-skills`, then `/reload-plugins`. If the plugin came from your Claude account, update it there instead.

## A full example, from idea to video

1. **Research:** pick *Write a story or script*, then *Deep Research*, then *Find the story in a topic*.
2. **Script:** pick *Story Reel Writer*, then *Write a full script*. Or let *Red Thread True Stories* write its own.
3. **Voice:** record the script yourself, or make it with a voice tool.
4. **Pictures or clips:** make them with *WanGP* or any other tool.
5. **Video:** pick *Make a video in a ready style*, then *Red Thread True Stories*, then *Build the video from my pictures*.

You can do steps 1 to 3 in Claude and the rest in Claude Code. Save the script as a file and put it in your video folder, because chats do not carry over.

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

## How skills stay up to date

Every Monday, an automatic check compares this repo with the projects it builds on. Nothing changes until a maintainer has read it and merged it.

| Skill | Source | When the source changes |
| --- | --- | --- |
| Khazix Writer, Deep Research | [khazix-skills](https://github.com/KKKKhazix/khazix-skills) | The new version is copied into a pull request |
| WanGP | [WanGP](https://github.com/deepbeepmeep/WanGP) and its guides | An issue lists what changed, so our skill can be updated to match |
| All others | Made for this collection | Updated here through pull requests |

The check stops and asks a person if a source changes its licence. The exact version in use is recorded in [upstreams.json](upstreams.json).

**To get updates yourself,** follow the update step for [Claude](#use-it-in-claude) or [Claude Code](#use-it-in-claude-code) above. Updating this plugin does not update tools on your computer, such as WanGP, so update those separately.

## Credits

- **Khazix Writer** (`khazix-writer`) and **Deep Research** (`hv-analysis`) are by 数字生命卡兹克 (Khazix), from [khazix-skills](https://github.com/KKKKhazix/khazix-skills), under the MIT licence. Their instructions are in Chinese. Here they have a short English description, source details and a menu entry added; the rest is unchanged. The original repo has more skills.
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
open-video-skills/
├── .claude-plugin/
│   └── marketplace.json        tells Claude which plugin is here
├── plugins/video/              the plugin you install
│   ├── .claude-plugin/
│   │   └── plugin.json
│   └── skills/
│       ├── video-studio/       the menu
│       │   ├── SKILL.md
│       │   ├── categories.json     types of work
│       │   ├── companions.json     skills listed by name only
│       │   └── references/
│       │       ├── menu.md             built automatically
│       │       └── create-your-own.md
│       └── your-skill/         one folder for each skill
│           ├── SKILL.md            how the skill works
│           ├── menu.json           its place in the menu, and its actions
│           ├── references/         optional extra guides
│           └── scripts/            optional code
├── template/my-video-skill/    copy this to start a new skill
├── scripts/
│   ├── validate.py             checks everything and builds the menu
│   └── sync_upstreams.py       pulls new versions from other projects
├── upstreams.json              where copied and watched skills come from
├── CONTRIBUTING.md
└── CLAUDE.md                   rules Claude Code follows in this repo
```

The menu and the skill list above are built from these files with `python3 scripts/validate.py --fix`.

Skills can include scripts that run on your computer. Read a skill before you use it, especially after an update.

## Licence

[MIT](LICENSE), unless a skill's folder names another licence.
