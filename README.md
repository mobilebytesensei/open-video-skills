# Open Video Skills

Give Claude one idea, and make a finished video step by step: story, voice, direction, pictures and final cut. At each step, the studio recommends the best skill for your idea, and you approve the result before moving on.

It works in both Claude and Claude Code, in any language. This is an independent community project. It is not affiliated with or endorsed by Anthropic.

[Quick start](#quick-start) · [How it works](#how-it-works) · [Languages and voices](#languages-and-voices) · [Use it in Claude](#use-it-in-claude) · [Use it in Claude Code](#use-it-in-claude-code) · [Skills](#skills) · [Create your own](#create-your-own) · [Updates](#how-skills-stay-up-to-date) · [Contribute](#contribute)

## Quick start

After [installing](#use-it-in-claude), type this with your idea, in any language:

```
/video:open-video-studio A lighthouse keeper finds a letter he wrote 40 years ago
```

Or just say: **"Open video studio. My idea is..."**

## How it works

```
Your idea
   ↓   the studio asks where it will be posted, the language, and what tools you have
1  Story                 recommends story skills → you choose → script → you approve
   ↓
2  Voice and sound       suggests language, voice and emotion → short test → you approve
   ↓
3  Direction and camera  shots, camera, light, same characters → you approve
   ↓
4  Pictures and clips    prompts → cost → one or two tests → the rest → checks
   ↓
5  Final cut             joins it all, with captions, music and sound
   ↓
Finished video, with a title and description
```

A recommendation looks like this:

> **1. Storycraft (recommended)**
> Fit: Strong. Your idea is a mystery with a twist, which it plans clue by clue.
> Good to know: more questions than the quick option. Free.
>
> **2. Story Reel Writer**
> Fit: Good. Faster, and made for videos under 90 seconds.
> Good to know: less depth for the twist. Free.

- **In a hurry?** Choose "use all recommendations". It still asks before spending money or credits.
- **Only need one thing?** Ask for it: "write a horror script", "make a Hindi voiceover", "plan my shots".
- **Prefer to browse?** Say "show me the menu".
- **Stopped halfway?** In Claude Code, open the same folder and say "continue my video".

Fit is Claude's judgement for your idea, with its reason. It is not a test score.

## Languages and voices

Write your idea, story and captions in any language. The studio suggests languages for your audience, shows the full list, or lets you type any language or mix, such as "Bhojpuri" or "Hinglish".

| Voice option | Languages | Your own voice sample | Cost | Videos that earn money |
| --- | --- | --- | --- | --- |
| Kokoro | English, Hindi, Spanish, French, Italian, Portuguese | No | Free, any computer | Yes |
| Chatterbox | 23 | Yes | Free, best with a graphics card | Yes |
| OmniVoice | 646 | Yes | Free, best with a graphics card | No, its licence does not allow it |
| ElevenLabs | 90 or more | Yes | Your account and credits | Depends on your plan |
| Your own recording | Every language | Not needed | Free | Yes |

Quality differs by language, and the studio shows which ones have strong, good or limited support. No voice engine speaks every language on Earth, but your own recording always works.

**Voice samples:** use only your own voice, or the voice of someone who agreed. The studio asks before using a sample.

## Which one should I use?

| | Claude (web, desktop, phone) | Claude Code |
| --- | --- | --- |
| Best for | Stories, scripts, research, shot lists and prompts | The whole video, from idea to finished file |
| Free voices | May not work, because their models must be downloaded | Yes |
| Your graphics card and WanGP | Cannot reach them | Yes, on the same computer |
| Final video | Short videos, with code execution turned on | Any length |
| Progress | Stays in the chat | Saved in a project folder you can return to |

Many people write in Claude and build in Claude Code.

## Use it in Claude

**Set up once, on the web or desktop**

1. Open **Plugins**, then **Add**, then **Add marketplace**. If your sidebar shows **Customize**, Plugins is inside it.
2. Enter `mobilebytesensei/open-video-skills`.
3. Add the **video** plugin and make sure it is turned on.

On a Team or Enterprise plan, an owner may need to allow this first.

**Every time**

1. Start a new chat. Type `/` and pick `open-video-studio`, or say "open video studio" with your idea.
2. Choose at each step, or use all recommendations.
3. Attach your voice sample, recording, pictures or clips when it asks.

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

1. Start Claude Code in a new folder for your video:

   ```bash
   mkdir my-video && cd my-video
   claude
   ```

2. Run `/video:open-video-studio` followed by your idea.
3. Everything is saved in that folder: story, voice, shot list, clips and final video.

You need Python and ffmpeg to make voices and videos. Claude helps you install the rest when a step needs it.

**Update:** run `/plugin marketplace update open-video-skills`, then `/reload-plugins`. If the plugin came from your Claude account, update it there instead.

## Skills

Every skill also works by itself, such as `/video:voice-studio`.

<!-- skills:start -->
### 1. Story and script

Find the idea, research it, and write the story or script.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Deep Research (HV Analysis)](plugins/video/skills/hv-analysis) | Sourced report on a product, company, idea or person, by Khazix | Explainers, documentaries and true stories that need solid facts first | Web search; Python for PDF or HTML |
| [Khazix Writer (Chinese)](plugins/video/skills/khazix-writer) | Long Chinese articles for WeChat in a warm, conversational style, by Khazix | Chinese long-form articles, and Chinese narration based on them | Nothing |
| [Story Reel Writer](plugins/video/skills/story-reel-writer) | Fast story hooks and scripts for Reels, Shorts and TikTok | Personal stories, business stories and quick social videos of 15 to 90 seconds | Nothing |
| [Storycraft](plugins/video/skills/storycraft) | Full story design for fiction and true stories, in any language and length | Emotional stories, mystery, horror, twists, short films, documentaries and series | Nothing |

### 2. Voice and sound

Narration and dialogue in any language, sound effects and music.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Dialogue and Mix](plugins/video/skills/dialogue-and-audio) | Line timing, subtitles, lip sync, dubbing and loudness for AI video | Fitting speech to shots, subtitles, and putting a video into another language | ffmpeg for mixing |
| [Mirli Sound Effects](plugins/video/skills/soundbox-sfx) | Sound effects and ambience made on your computer with the free Mirli app | Footsteps, doors, weather, crowds and background sound without credits | Claude Code; the Mirli app connected |
| [Mirli Voice Story](plugins/video/skills/soundbox-voice-story) | Many voices on a timeline, made on your computer with the free Mirli app | Audio drama and dialogue with several characters | Claude Code; the Mirli app connected |
| [Voice Studio](plugins/video/skills/voice-studio) | Pick the language, voice and emotion, then make the voiceover and captions | Narration and characters in any language, free voices, your own voice or a sample | Python and ffmpeg for free voices; a GPU for voice samples |

### 3. Direction and camera

Shots, camera moves, light, acting and a consistent cast.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Same Character Every Shot](plugins/video/skills/character-consistency) | Keeps faces, clothes and objects the same in every shot | Any video where a person or product appears more than once | Nothing |
| [Camera and Look](plugins/video/skills/cinematic-direction) | Camera moves, light, colour and lens choices for one shot or a whole video | Making plain shots feel cinematic, and choosing one look | Nothing |
| [Cinematic Director](plugins/video/skills/cinematic-director) | A full director: beats, blocking, shot list, camera, light, sound and edit plan | Short films, drama, horror, action and trailers that must feel like cinema | Nothing |
| [Story and Shots](plugins/video/skills/story-and-shots) | Quick beats, shot list and storyboard with review points | Simple videos of up to about ten shots, ads and social clips | Nothing |

### 4. Pictures and clips

Write the prompts and make the images and video.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Tool Chooser](plugins/video/skills/model-adapters) | Picks a video tool and fits your prompts to it | Choosing between Veo, Kling, Runway, Sora, Luma, Pika, Hailuo and Muse | Nothing |
| [Muse Video 2 Guide](plugins/video/skills/muse-video-2) | Multi-shot clips, extensions and edits with Meta Muse Video 2 | People who have access to Muse Video 2 | Muse Video 2 access |
| [Video Prompt Writer](plugins/video/skills/video-prompt-craft) | Turns each shot into a clear prompt for any video or image tool | Every AI video, whichever tool you use | Nothing |
| [WanGP](plugins/video/skills/wangp) | Video, images, speech and music with open models on your own GPU | Unlimited clips without paying for each one, and private work | WanGP, a supported GPU |

### 5. Final cut and checks

Join everything, add captions, mix the sound and check it.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Join and Export](plugins/video/skills/assembly-and-delivery) | Joins finished clips without quality loss and exports for each platform | Clips that are already final, and wide, tall and square versions | ffmpeg |
| [Edit Real Footage](plugins/video/skills/editing-existing-footage) | Cuts talking videos from the transcript and makes short clips | Interviews, vlogs, podcasts and other videos you filmed | ffmpeg; a transcript tool |
| [Final Cut](plugins/video/skills/final-cut) | Joins pictures, clips, voice, music, sounds and captions into one video | Finishing any video made in this studio, vertical or wide | Python, Pillow, numpy, ffmpeg |
| [Quality Check](plugins/video/skills/video-qa) | Checks every clip and cut before you publish | Finding changed faces, jumps, bad hands and weak clips | ffmpeg for contact sheets |

### 6. Whole video in a ready style

One skill that makes the complete video in its own look.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [GrowKaz Cutout Tales](plugins/video/skills/growkaz-cutout-tales) | Narrated 2D cutout story scenes, drawn in code and rendered to MP4 | Narrated explainers and life stories with no image or video AI | Python, pycairo, ffmpeg |
| [Red Thread True Stories](plugins/video/skills/red-thread-stories) | Checked true stories in a black block-print look, led by one red object | True and historical stories with one strong object, in vertical format | Python, Pillow, numpy, ffmpeg; pictures or clips from any tool |

### 7. Create your own skill

Save your own style or method, for yourself or to share.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Build a skill](plugins/video/skills/open-video-studio) | Guides you through making, improving or sharing a video or writing skill | Keeping your own style, format or method for next time | Nothing |
<!-- skills:end -->

### Companion skills

These belong to other creators, so their files are not in this repo. If you already have one turned on in Claude, the studio can recommend it.

| Skill | What it does |
| --- | --- |
| KazChart (`kazchart-skill`) | Narrated ocean and nature explainers in a deep-sea documentary style |
| Warden AI Story Shorts (`zelva-story-video`) | True-story vertical Shorts in a hand-drawn 2D style |

Own one of these and want it included? Open a pull request with the skill and an open licence.

### More good skills

The studio also knows [other open-source skills](plugins/video/skills/open-video-studio/references/catalog.md) that are not included here. It can recommend one with its link, and you decide whether to install it. We checked each licence, but have not tested them all, so read a skill before you use it.

## Create your own

Say "help me create my own video skill". Claude asks what it should make, drafts it, and tries it with you. Then you choose:

- **Keep it private:** it stays in your own Claude, and the studio recommends it when it fits.
- **Share it:** Claude helps you open a pull request, so that everyone can use it.

## How skills stay up to date

Every Monday, an automatic check compares this repo with the projects it builds on. Nothing changes until a maintainer has read it and merged it.

- **Copied skills:** a new version is put into a pull request.
- **Skills about a tool, such as WanGP:** an issue lists what changed, so our skill can be updated to match.
- **Skills made here:** updated through pull requests.

The check stops and asks a person if a source changes its licence. The exact versions in use are in [upstreams.json](upstreams.json). Updating this plugin does not update tools on your computer, such as WanGP.

## Credits

Skills from other projects are included under the MIT licence, with their licence files. We add source details and a menu entry, and leave the instructions unchanged.

| Skills | By | Source |
| --- | --- | --- |
| Storycraft | Murisixz | [storycraft](https://github.com/Murisixz/storycraft) |
| Cinematic Director | wangzhang-wu | [DirectorSKILL](https://github.com/wuwangzhang1216/DirectorSKILL) |
| Story and Shots, Camera and Look, Same Character Every Shot, Video Prompt Writer, Tool Chooser, Muse Video 2 Guide, Dialogue and Mix, Join and Export, Quality Check, Edit Real Footage | Smarty (svenkatreddy) | [universal-video-skills](https://github.com/svenkatreddy/universal-video-skills) |
| Khazix Writer, Deep Research | 数字生命卡兹克 (Khazix) | [khazix-skills](https://github.com/KKKKhazix/khazix-skills) |
| Mirli Voice Story, Mirli Sound Effects | Mirli contributors | [soundbox](https://github.com/mirli-ai/soundbox) |
| GrowKaz Cutout Tales | Grow With Kaz | This repo |

Some skills go by a simpler name in the menu. Story Reel Writer adapts its five-beat method from FXJ Studio's free guide, The Story Reel Formula. The language list in Voice Studio comes from [OmniVoice](https://github.com/k2-fsa/OmniVoice).

## Contribute

New skills and fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), start from the [template](template/my-video-skill), and open a pull request to `dev`.

```
open-video-skills/
├── .claude-plugin/marketplace.json     tells Claude which plugin is here
├── plugins/video/                      the plugin you install
│   └── skills/
│       ├── open-video-studio/          the studio
│       │   ├── categories.json         types of work
│       │   ├── catalog.json            good skills that are not included
│       │   ├── companions.json         skills shown only to people who have them
│       │   └── references/
│       │       ├── stages.md           what each stage takes, makes and checks
│       │       ├── menu.md             built automatically
│       │       └── catalog.md          built automatically
│       ├── voice-studio/               languages, voices and captions
│       ├── final-cut/                  builds the finished video
│       └── your-skill/
│           ├── SKILL.md                how the skill works
│           └── menu.json               what it is best for, its limits and its actions
├── template/my-video-skill/            copy this to start a new skill
├── scripts/validate.py                 checks everything and builds the lists
├── scripts/sync_upstreams.py           pulls new versions from other projects
└── upstreams.json                      where copied and watched skills come from
```

Skills can include scripts that run on your computer. Read a skill before you use it, especially after an update.

## Licence

[MIT](LICENSE), unless a skill's folder names another licence. Voices, models and tools that the skills use have their own licences.
