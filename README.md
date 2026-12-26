# Open Video Skills

Give Claude one idea, and make a finished video step by step: story, voice, direction, pictures and final cut. At each step, the studio recommends the best skill for your idea, and you approve the result before moving on.

It works in both Claude and Claude Code, in any language. This is an independent community project. It is not affiliated with or endorsed by Anthropic.

[Quick start](#quick-start) · [How it works](#how-it-works) · [2D animation](#2d-animation) · [Templates and samples](#templates-and-samples) · [For your website](#for-your-website) · [Languages and voices](#languages-and-voices) · [Use it in Claude](#use-it-in-claude) · [Use it in Claude Code](#use-it-in-claude-code) · [Skills](#skills) · [Create your own](#create-your-own) · [Updates](#how-skills-stay-up-to-date) · [Contribute](#contribute)

## Quick start

After [installing](#use-it-in-claude), type this with your idea, in any language:

```
/video:open-video-studio A lighthouse keeper finds a letter he wrote 40 years ago
```

Or just say: **"Open video studio. My idea is..."**

**Have a story of your own?** Tell it in any words, however rough. The studio understands it, completes and repairs it, gives it an opening that makes people stay, and designs the film around it. You see everything that it added. See [Your Story First](plugins/video/skills/open-video-studio/library/story-first).

**Hooks everywhere, by themselves.** A hook is a question that the viewer carries. [Hook Engine](plugins/video/skills/open-video-studio/library/hook-engine) finds one for the universe, the channel, the series, each character, the episode, each scene and the camera. It remembers which questions are still open, so that the next film answers the right one. Every other skill takes its hooks from there.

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
4  Pictures and clips    choose one:
   ↓                       AI clips      prompts → cost → one or two tests → the rest → checks
   ↓                       2D or 3D      choose a world → approve the look → draw → review → fix
   ↓
5  Final cut             joins it all, with captions, music and sound
   ↓
Finished video
   ↓
6  After the film        title, captions, cover → rules check → you post → results → the next episode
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
- **Only need one thing?** Ask for it: "write a horror script", "make a Hindi voiceover", "plan my shots", "animate a key and a lock".
- **Prefer to browse?** Say "show me the menu".
- **Stopped halfway?** In Claude Code, open the same folder and say "continue my video".

Fit is Claude's judgement for your idea, with its reason. It is not a test score.

## 2D animation

Ask for a video about a key and a lock, and you should not get just a key and a lock. Animation Studio gives the subject a place, a time of day, light, characters who want something, and a world that reacts. Everything is drawn in code, so it needs no image or video AI, and no credits.

![Four moments from a film: a sleepy padlock on a garden door at night, a small key waving at it, the key turning in the lock, and the door opening to a golden garden](media/key-and-lock.jpg)

These are frames from [the example film](plugins/video/skills/open-video-studio/library/animation-studio/kit/films/key-and-lock/film.js), made with this skill. To make your own:

```
/video:open-video-studio Animate a battery that is almost empty
```

It offers different worlds for your idea, plans the shots, then draws, reviews and fixes its own frames before the final video. Six more animation skills cover talking people, clay and paper looks, children's stories and long documentaries. See [the list](#skills).

This works best in Claude Code. In Claude, turn on code execution and keep films short.

## Templates and samples

Pick a template when you want a video now. Change the words or type a new idea, and get a film with an acted voice, captions, music and sound. There are 507 templates in five visual types, and ten series to start a channel with, each with ten episodes written in English and Hindi:

![Five templates side by side: a cartoon, two documentary boards and two 3D films](media/visual-types.jpg)

| Visual type | Looks like | Templates | Made by | How long it takes |
| --- | --- | --- | --- | --- |
| **2D cartoon** | Drawn characters who talk, in 80 places and 30 art styles | 251 | [Scene Library](plugins/video/skills/open-video-studio/library/scene-library) | Plays at once in the browser |
| **Documentary board** | A camera gliding over photos, maps, a globe, papers and years | 33 | [Scene Library](plugins/video/skills/open-video-studio/library/scene-library) (26) and [Documentary Studio](plugins/video/skills/open-video-studio/library/documentary-studio) (7) | At once in the browser, or a few minutes |
| **Explainer** | Steps, savings, loans, prices, comparisons, maps, charts, dates, countdowns, the inside of machines and the body, and product launches, from your own words and numbers | 148 | [Scene Library](plugins/video/skills/open-video-studio/library/scene-library) | Plays at once in the browser |
| **3D film** | Solid characters with real light and shadow in the browser, or puppets, clay, products and names made in Blender | 29 | [Scene Library](plugins/video/skills/open-video-studio/library/scene-library) (20) and [3D Studio](plugins/video/skills/open-video-studio/library/3d-studio) (9) | At once in the browser. In Blender, about 5 to 25 minutes for a short film without a graphics card |
| **Words on screen** | Big words, lists, numbers, myths, quizzes and dates: 29 layouts in 60 designs | 46 | [Scene Library](plugins/video/skills/open-video-studio/library/scene-library) | Plays at once in the browser |

![Six explainers: a payment step by step, a scam, a loan, a journey on a map, a countdown and the inside of a phone](media/explainers.jpg)

**Launching something?** 60 templates in English and Hindi are made for the day your product comes out: teasers, unboxings, app demos, prices, the maker's letter, new versions and a few jokes. Give your own photo, screenshots, logo and colour, and a voice tells it. The [Product Launch](plugins/video/skills/open-video-studio/library/product-launch) skill also plans the week around it.

![Twelve launch films: an unboxing, layers, a price, an app, a watch, a drink, before and now, a grandmother who tests, and a big stage](media/product-launch.jpg)

```
/video:open-video-studio Make a launch video for my app. Here are three screenshots
```

In the gallery, filter them by visual type, what it is for, mood, how it is told, language and length. Ask Claude the same way: "show me spooky 3D templates", or "a true story template in Hindi".

```
/video:open-video-studio Show me 3D templates
/video:open-video-studio Use the 3D template clay-cookie, but with a stolen samosa
/video:open-video-studio Make a documentary about a true story from Indian history
```

### In the 2D cartoon library

![The same scene in seven art styles: cartoon, paper cut-out, pencil doodle, pixel art, shadow puppets, soft clay and comic book](media/looks.jpg)

![Twelve of the templates: stories, lessons, adverts, festival greetings and spooky shorts, all drawn in one cartoon style](media/templates.jpg)

| | |
| --- | --- |
| **146 templates** | Storytellers, talking characters, hosts and explainers, stories, lessons, business, money, social, festivals, planet and health, spooky |
| **74 characters** | Families, workers, animals, and objects with faces, from a battery to the moon |
| **A cast of 2,400** | People who do not exist, from 12 regions, with 30 jobs. Name one by number, such as `cast-0042`, and it is the same person in every film |
| **76 places** | Living room, market, tea stall, train, hospital, courtroom, cricket ground, rice field, space and more, with your own sign, crowd and colour |
| **30 art styles** | Real 3D, Warli, Madhubani, miniature painting, woodblock, ink wash, stained glass, blueprint, anime, soft 3D, cartoon, paper cut-out, pencil doodle, pixel art, shadow puppets, soft clay and comic book. Any film plays in any of them |
| **Your own cast** | Describe people, animals and things. They look the same in every shot and every episode |
| **Directing** | Close-ups and cuts, 60 actions, people who hug, argue or hand over a cup, titles, lists and charts on the screen, your logo and an end card |
| **Your own script** | Every word stays as you wrote it. Change one shot with a note such as "closer, and make her angry" |
| **41 voices** | 119 languages and accents, chosen to suit each character, with moving mouths |
| **8 ways to tell it** | Storyteller, talking characters, talking host, host with an explainer, host with characters, explainer, story with a narrator, narrator only |
| **Sound** | 29 music tracks and 32 effects, free to use, and room for your own files |
| **Words** | 17 closed caption styles, 56 fonts, and an `.srt` file |
| **24 hooks, 14 openings** | The first three seconds: something happens on the screen, a line you cannot leave, and big words that work without sound. It improves your chances, but nobody can promise a viral video |
| **22 feelings** | Chosen from the script. The voice, face, hands, listener and camera all act them, down to a real whisper |
| **10 story shapes** | Each beat has its feeling, camera and light |
| **And** | 199 props, 14 effects, 8 kinds of light, films from 15 seconds to many minutes |

```
/video:open-video-studio Use the birthday template for my sister Asha, in Hindi
```

**Characters really talk.** They argue, joke and answer each other. The camera follows the speaker, mouths move with the sound, and each one has its own voice, for free, on your own device. Voices are natural in English (American, British, Indian), Hindi, Spanish, French, Italian and Brazilian Portuguese. Tamil, Telugu, Marathi, Bengali, Urdu and about 45 others use real voices with an accent, and the rest use a basic robot voice. You can also use your own recordings or ElevenLabs.

**More voices for video files.** Ask for "the other voices" to get ten more, free, in 31 languages such as Hindi, German, Turkish, Arabic and Japanese. If you have a voice app such as Voicebox, Mirli or VoiceStudio open on your computer, a film can use its voices too. Check the licence of the voice model before you sell a film.

**[Browse and play every template](https://mobilebytesensei.github.io/open-video-skills/)** in your browser. You can change the words, give it voices and save the video there. Typed prompts need Claude, or [your own server](#for-your-website).

## For your website

Your visitors can pick a template, type a prompt, and watch their film. Your server asks Claude for a short recipe, and the page draws it in the visitor's browser. There is no video AI to pay for, only a small Claude API request for each prompt. Changing a template's words needs no request at all.

```bash
cd plugins/video/skills/open-video-studio/library/scene-library
ANTHROPIC_API_KEY=your-key node server.mjs
```

That starts a working example with a gallery and one entry point:

| Your site sends | It gets |
| --- | --- |
| `POST /api/create` with a `prompt`, and maybe a `type` or a `template` | The type of video, the template and the skill are chosen for it, every word is written and checked: a film to play, or a text such as a script or a hook |

- **[registry.json](plugins/video/skills/open-video-studio/library/scene-library/registry.json)** lists every template, with its preview, prompt and fields, and every part.
- **[HOST.md](plugins/video/skills/open-video-studio/library/scene-library/HOST.md)** is for an app that already has its own scripts, voices or rendering: what to send, what comes back, and how to upgrade safely.
- **[type-skills](plugins/video/skills/open-video-studio/library/scene-library/type-skills)** holds one skill for each of the 15 types of video, such as quiz, news and kids. Your server, or Claude in a chat, writes by them.
- **[skills.json](plugins/video/skills/open-video-studio/library/scene-library/skills.json)** lists every skill, and marks the ones that a website can run. Voices, AI clips and editing need Claude or Claude Code.
- **[The guide](plugins/video/skills/open-video-studio/library/scene-library/GUIDE.md#use-it-on-a-website)** shows how to add it to your own site, save videos, and stay safe. Keep your API key on the server, and add sign-in and spending limits before you go public.

## Languages and voices

This is for full videos made with the studio. The Scene Library has [its own voices](#templates-and-samples).

Write your idea, story and captions in any language. The studio suggests languages for your audience, shows the full list, or lets you type any language or mix, such as "Bhojpuri" or "Hinglish".

| Voice option | Languages | Your own voice sample | Cost | Videos that earn money |
| --- | --- | --- | --- | --- |
| Svara-TTS | Hindi and other Indian languages | No | Free, slow without a graphics card | Yes |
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
| 2D animation | Short films, with code execution turned on. May not work if its browser cannot be downloaded | Yes |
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

You need Python and ffmpeg to make voices and videos, and Node for 2D animation. Claude helps you install the rest when a step needs it.

**Update:** run `/plugin marketplace update open-video-skills`, then `/reload-plugins`. If the plugin came from your Claude account, update it there instead.

## Skills

You see one skill in Claude, `open-video-studio`. Everything below is built into it. The studio picks what your idea needs, or you can ask for one by name:

```
/video:open-video-studio voice studio
/video:open-video-studio tech horror reels
/video:open-video-studio menu
```

<!-- skills:start -->
### 1. Story and script

Find the idea, research it, and write the story or script.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Hook Engine](plugins/video/skills/open-video-studio/library/hook-engine) | Finds the question that holds viewers, from a whole universe down to one shot, and remembers it | Any opening, and channels, series and universes where every film, person and scene should pull the viewer on | An idea, a story, a script or a series, in any language |
| [Hook Master](plugins/video/skills/open-video-studio/library/hook-master) | Finds why people swipe away, and rewrites the first seconds in six ways | A weak opening of a real video: the exact words, the first shot and the next five seconds | The first lines, or what the video shows in its first seconds |
| [Deep Research (HV Analysis)](plugins/video/skills/open-video-studio/library/hv-analysis) | Sourced report on a product, company, idea or person, by Khazix | Explainers, documentaries and true stories that need solid facts first | Web search; Python for PDF or HTML |
| [Khazix Writer (Chinese)](plugins/video/skills/open-video-studio/library/khazix-writer) | Long Chinese articles for WeChat in a warm, conversational style, by Khazix | Chinese long-form articles, and Chinese narration based on them | Nothing |
| [Keep Them Watching](plugins/video/skills/open-video-studio/library/retention-story-scripting) | Beat sheets, open loops, rehooks, twists and endings that loop, second by second | Scripts of 15 to 90 seconds that lose people in the middle | Nothing |
| [Your Story First](plugins/video/skills/open-video-studio/library/story-first) | Understands your rough story, completes and repairs it, and gives it a strong opening | A story in your own words, short or messy, that should become a film with a look, a cast and a hook of its own | Your story, in any language and any order |
| [Story Reel Writer](plugins/video/skills/open-video-studio/library/story-reel-writer) | Fast story hooks and scripts for Reels, Shorts and TikTok | Personal stories, business stories and quick social videos of 15 to 90 seconds | Nothing |
| [Storycraft](plugins/video/skills/open-video-studio/library/storycraft) | Full story design for fiction and true stories, in any language and length | Emotional stories, mystery, horror, twists, short films, documentaries and series | Nothing |
| [Story That Holds](plugins/video/skills/open-video-studio/library/storytelling) | Turns events into a story with tension, a strong angle and a last line people share | Talking to the camera, founder stories, opinions and narrated stories | Nothing |
| [100 Hook Formulas](plugins/video/skills/open-video-studio/library/viral-hooks) | One hundred opening lines in ten groups, from curiosity to confession | Many different first lines for one idea, fast | Nothing |
| [First 3 Seconds](plugins/video/skills/open-video-studio/library/virality) | Plans what happens on the screen in the first three seconds, half second by half second | Reels and Shorts that people swipe past, and finding out why one flopped | Nothing |

### 2. Voice and sound

Narration and dialogue in any language, sound effects and music.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Dialogue and Mix](plugins/video/skills/open-video-studio/library/dialogue-and-audio) | Line timing, subtitles, lip sync, dubbing and loudness for AI video | Fitting speech to shots, subtitles, and putting a video into another language | ffmpeg for mixing |
| [Mirli Sound Effects](plugins/video/skills/open-video-studio/library/soundbox-sfx) | Sound effects and ambience made on your computer with the free Mirli app | Footsteps, doors, weather, crowds and background sound without credits | Claude Code; the Mirli app connected |
| [Mirli Voice Story](plugins/video/skills/open-video-studio/library/soundbox-voice-story) | Many voices on a timeline, made on your computer with the free Mirli app | Audio drama and dialogue with several characters | Claude Code; the Mirli app connected |
| [Voice Studio](plugins/video/skills/open-video-studio/library/voice-studio) | Pick the language, voice and emotion, then make the voiceover and captions | Narration and characters in any language, free voices, your own voice or a sample | Python and ffmpeg for free voices; a GPU for voice samples |

### 3. Direction and camera

Shots, camera moves, light, acting and a consistent cast.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Same Character Every Shot](plugins/video/skills/open-video-studio/library/character-consistency) | Keeps faces, clothes and objects the same in every shot | Any video where a person or product appears more than once | Nothing |
| [Camera and Look](plugins/video/skills/open-video-studio/library/cinematic-direction) | Camera moves, light, colour and lens choices for one shot or a whole video | Making plain shots feel cinematic, and choosing one look | Nothing |
| [Cinematic Director](plugins/video/skills/open-video-studio/library/cinematic-director) | A full director: beats, blocking, shot list, camera, light, sound and edit plan | Short films, drama, horror, action and trailers that must feel like cinema | Nothing |
| [Film Craft](plugins/video/skills/open-video-studio/library/film-craft) | Decides story turns, acting, camera, light, place, sound and cuts for any kind of film | Planning scenes and shots, and finding out why a film looks flat | An idea, a script, a shot list, or frames of a finished film |
| [Story and Shots](plugins/video/skills/open-video-studio/library/story-and-shots) | Quick beats, shot list and storyboard with review points | Simple videos of up to about ten shots, ads and social clips | Nothing |

### 4. Pictures and clips

Write the prompts and make the images and video.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Tool Chooser](plugins/video/skills/open-video-studio/library/model-adapters) | Picks a video tool and fits your prompts to it | Choosing between Veo, Kling, Runway, Sora, Luma, Pika, Hailuo and Muse | Nothing |
| [Muse Video 2 Guide](plugins/video/skills/open-video-studio/library/muse-video-2) | Multi-shot clips, extensions and edits with Meta Muse Video 2 | People who have access to Muse Video 2 | Muse Video 2 access |
| [Video Prompt Writer](plugins/video/skills/open-video-studio/library/video-prompt-craft) | Turns each shot into a clear prompt for any video or image tool | Every AI video, whichever tool you use | Nothing |
| [WanGP](plugins/video/skills/open-video-studio/library/wangp) | Video, images, speech and music with open models on your own GPU | Unlimited clips without paying for each one, and private work | WanGP, a supported GPU |

### 5. Final cut and checks

Join everything, add captions, mix the sound and check it.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Join and Export](plugins/video/skills/open-video-studio/library/assembly-and-delivery) | Joins finished clips without quality loss and exports for each platform | Clips that are already final, and wide, tall and square versions | ffmpeg |
| [Edit Real Footage](plugins/video/skills/open-video-studio/library/editing-existing-footage) | Cuts talking videos from the transcript and makes short clips | Interviews, vlogs, podcasts and other videos you filmed | ffmpeg; a transcript tool |
| [Final Cut](plugins/video/skills/open-video-studio/library/final-cut) | Joins pictures, clips, voice, music, sounds and captions into one video | Finishing any video made in this studio, vertical or wide | Python, Pillow, numpy, ffmpeg |
| [Quality Check](plugins/video/skills/open-video-studio/library/video-qa) | Checks every clip and cut before you publish | Finding changed faces, jumps, bad hands and weak clips | ffmpeg for contact sheets |

### 6. After the film

Titles, covers, platform rules, results, the next episode and other languages.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Another Language](plugins/video/skills/open-video-studio/library/localise-a-film) | The same film in another language, with the same timing and jokes that work there | Finished films that did well and deserve a second audience | The script or film.json |
| [Before You Post](plugins/video/skills/open-video-studio/library/platform-rules-check) | Checks AI label, made-for-kids, music rights, claims and repeated content before the upload | Videos with AI voices or pictures, films for children, facts and adverts | The film or script. Web search helps |
| [Publish Kit](plugins/video/skills/open-video-studio/library/publish-kit) | Titles, captions, descriptions and hashtags for every platform, in the language of the film | A finished video that needs words on several platforms | The script or the film |
| [What to Change Next](plugins/video/skills/open-video-studio/library/results-to-next-episode) | Reads your numbers, finds where viewers leave, and gives one change for the next video | Channels with five or more videos | Your numbers: a table, a file or screenshots |
| [Series Planner](plugins/video/skills/open-video-studio/library/series-planner) | From one idea to a series: the cast, the format, 30 planned episodes and the first script | Channels, micro-dramas and everybody who asks what to post next | Nothing |
| [Thumbnail and Cover](plugins/video/skills/open-video-studio/library/thumbnail-and-cover) | A thumbnail and a cover, drawn from the film with its own characters and big words | Films of the Scene Library: the picture is made in seconds | Node and Playwright for drawing. Nothing for a plan |

### 7. 2D and 3D animation

Characters, living worlds and animated films, drawn in code without image or video AI.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Character Rig Guide](plugins/video/skills/open-video-studio/library/2d-character-rig-animation) | How to build a layered 2D puppet with poses, faces and joints, by calesthio | A character who appears in many shots or episodes | Nothing |
| [3D Studio](plugins/video/skills/open-video-studio/library/3d-studio) | 3D films in Blender: talking puppets, claymation, products and names in built places | Short 3D stories, clay comedy, product turntables and name reveals | Blender or pip install bpy, Python, Node, Playwright and ffmpeg; 130 MB for voices |
| [Animated Documentary](plugins/video/skills/open-video-studio/library/animated-documentary) | Cartoon true stories of 3 to 12 minutes with layered sets, by generalizingai | Longer true stories and history with a narrator, in wide format | Node, Remotion, ffmpeg; ElevenLabs |
| [Motion Feel](plugins/video/skills/open-video-studio/library/animation-principles) | Timing, easing and the twelve principles for any tool, by iart.ai | Fixing motion that looks stiff, floaty or cheap | Nothing |
| [Animation Studio](plugins/video/skills/open-video-studio/library/animation-studio) | Designs and draws rich 2D films in code: characters, living worlds, light, sound | Turning any subject, even a plain object, into a small animated film with a full world | Node, Playwright, ffmpeg; Python and numpy for sound |
| [CharAI People](plugins/video/skills/open-video-studio/library/charai) | Side-view people and animals who walk, talk, hug and lip sync, by riponcm | Scenes with people talking, walking or touching, with bodies that move correctly | Node, Chrome, ffmpeg |
| [Cinema Studio](plugins/video/skills/open-video-studio/library/cinema-studio) | Films real-looking 3D people who act, talk and touch, from a written screenplay | Dramas, epics, myths and dialogue scenes, from a 30-second reel to a 30-minute film | Node, Playwright and ffmpeg; 110 MB for bodies and drawing |
| [Ten Looks in Code](plugins/video/skills/open-video-studio/library/code-animation) | Ten rich looks such as clay, paper, woodblock and oil paint, by krisuuu2 | Short films and loops with a strong handmade look | Node, Chrome, ffmpeg; Blender for some looks |
| [Scene Library](plugins/video/skills/open-video-studio/library/scene-library) | Ready templates, characters and places that turn a prompt into an animated film in minutes | Quick animated videos: storytellers, talking characters, hosts, explainers, adverts, greetings, kids stories | Nothing to preview; Node, Playwright and ffmpeg for a video; 130 MB for voices |
| [Story Animator](plugins/video/skills/open-video-studio/library/story-animator) | Narrated 2D stories for children, fables and festivals, by Deenu Khan | Gentle stories for children with a narrator, about a minute long | Node, Remotion, ffmpeg; ElevenLabs |
| [Three.js Studio](plugins/video/skills/open-video-studio/library/three-studio) | Real 3D films in the browser, with light, shadow and your own 3D models in code | Any story or template in 3D without Blender, and a product, a toy or a hero of your own as a 3D model | Node, Playwright and ffmpeg for a video file. A browser is enough to watch |

### 8. Whole video in a ready style

One skill that makes the complete video in its own look.

| Skill | What it does | Best for | Needs |
| --- | --- | --- | --- |
| [Cinematic Film Engine](plugins/video/skills/open-video-studio/library/cinematic-film) | One camera glides over a board of photos, maps, documents and numbers, timed to the voice | Longer or special documentaries, launches and explainers that need their own scene code | Python, skia-python and ffmpeg |
| [C++ 3D Films](plugins/video/skills/open-video-studio/library/cpp-3d-films) | Find a 3D look among 630, use the closest ready 3D style, or build your own shot in C++ | Rare 3D looks: wet neon streets, felt, glass, engraving, puppets, liquid metal, and 3D without a graphics card | Python to search. For an own shot: a C++20 compiler, ffmpeg and a 55 MB download |
| [Documentary Studio](plugins/video/skills/open-video-studio/library/documentary-studio) | True stories on a board of photos, maps, papers and numbers, with an acted voice | History, crime, biographies, science facts, launches and family memories | Python, Node, Playwright and ffmpeg; 130 MB for voices |
| [Explainer Studio](plugins/video/skills/open-video-studio/library/explainer-studio) | 3D and motion-graphics explainers from 132 templates, with Explainer Video | How things work, maps, charts, science, business, and product or app launches | Node, Chrome, ffmpeg, Python; a 20 MB download from the project |
| [Gita Universe](plugins/video/skills/open-video-studio/library/gita-universe) | Directed films of the Gita and the Mahabharata, where everyone talks, thinks and feels | Devotional and mythology channels, series, reels and long films, in English and Hindi | Node, Playwright and ffmpeg to save films; a browser is enough to play them |
| [GrowKaz Cutout Tales](plugins/video/skills/open-video-studio/library/growkaz-cutout-tales) | Narrated 2D cutout story scenes, drawn in code and rendered to MP4 | Narrated explainers and life stories with no image or video AI | Python, pycairo, ffmpeg |
| [Product Launch](plugins/video/skills/open-video-studio/library/product-launch) | Launch videos for something new: teaser, film of the day, demo and follow-ups, with a voice | Apps, objects, drinks, books, courses, shops, podcasts, open projects and new versions, by a small team or one person | The true facts about the product. Photos and a logo help. Films need Node and Chromium |
| [Ramayana Universe](plugins/video/skills/open-video-studio/library/ramayana-universe) | Cinematic films of the whole Ramayana: over 150 people, animals, armies and 32 places | Reels of 30 seconds to 3 minutes, a series, or a directed film of 15 to 30 minutes, in Hindi or English | Node, Playwright and ffmpeg; the Cinema Studio |
| [Red Thread True Stories](plugins/video/skills/open-video-studio/library/red-thread-stories) | Checked true stories in a black block-print look, led by one red object | True and historical stories with one strong object, in vertical format | Python, Pillow, numpy, ffmpeg; pictures or clips from any tool |
| [Tech Horror Reels](plugins/video/skills/open-video-studio/library/tech-horror-reels) | Hindi and Hinglish horror series in a dark stitched-cloth 3D style, drawn in code | Ghost stories told in parts, with talking faces, lip sync, captions and horror sound | Node 22, Chrome, ffmpeg, Python; a recorded or generated voice |

### 9. Create your own skill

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
- **Skills about a tool, such as WanGP or Explainer Studio:** an issue lists what changed, so our skill can be updated to match.
- **Skills made here:** updated through pull requests.

The check stops and asks a person if a source changes its licence. The exact versions in use are in [upstreams.json](upstreams.json). Updating this plugin does not update tools on your computer, such as WanGP.

## Credits

Skills from other projects are included under the MIT licence, or Apache 2.0 for CharAI, with their licence files. We add source details and a menu entry, and leave the instructions unchanged.

| Skills | By | Source |
| --- | --- | --- |
| Storycraft | Murisixz | [storycraft](https://github.com/Murisixz/storycraft) |
| Cinematic Director | wangzhang-wu | [DirectorSKILL](https://github.com/wuwangzhang1216/DirectorSKILL) |
| Story and Shots, Camera and Look, Same Character Every Shot, Video Prompt Writer, Tool Chooser, Muse Video 2 Guide, Dialogue and Mix, Join and Export, Quality Check, Edit Real Footage | Smarty (svenkatreddy) | [universal-video-skills](https://github.com/svenkatreddy/universal-video-skills) |
| Khazix Writer, Deep Research | 数字生命卡兹克 (Khazix) | [khazix-skills](https://github.com/KKKKhazix/khazix-skills) |
| Mirli Voice Story, Mirli Sound Effects | Mirli contributors | [soundbox](https://github.com/mirli-ai/soundbox) |
| CharAI People | riponcm | [CharAI](https://github.com/riponcm/CharAI) |
| Ten Looks in Code | krisuuu2 | [code-animation-skill](https://github.com/krisuuu2/code-animation-skill) |
| Animated Documentary | generalizingai | [claude-animated-documentary-skill](https://github.com/generalizingai/claude-animated-documentary-skill) |
| Story Animator | Deenu Khan | [story-animator](https://github.com/deenukhan/story-animator) |
| Character Rig Guide | calesthio | [generative-media-skills](https://github.com/calesthio/generative-media-skills) |
| First 3 Seconds | Ootto | [claude-virality-skill](https://github.com/Ootto-AI/claude-virality-skill) |
| 100 Hook Formulas | Roman Knox | [viral-hooks-skill](https://github.com/rediumvex/viral-hooks-skill) |
| Hook Master | Liam Johnston | [hook-master-skill](https://github.com/Liamrjohnston/hook-master-skill) |
| Story That Holds | Artem Novitckii | [content-skills](https://github.com/artemnovitckii/content-skills) |
| Cinematic Film Engine | exploraX (Moh4696) | [cinematic-skill](https://github.com/Moh4696/cinematic-skill) |
| Keep Them Watching | Saif Alrefay | [retention-story-scripting](https://github.com/SaifMHAlrefay/retention-story-scripting) |
| Motion Feel | iart.ai | [motion-skills](https://github.com/iart-ai/motion-skills) |
| The eleven Three.js guides in Three.js Studio | CloudAI-X | [threejs-skills](https://github.com/cloudai-x/threejs-skills) |
| GrowKaz Cutout Tales | Grow With Kaz | This repo |

Hook Engine is our own. Its panel of viewers, ranked changes, second line and pattern sheet began with ideas from Hook Master by Liam Johnston (MIT).

WanGP and Explainer Studio are our own guides to other projects: [WanGP](https://github.com/deepbeepmeep/WanGP) by deepbeepmeep, and [Explainer Video](https://github.com/doorlessai/explainer-video) by Crazy Mei (MIT). Their code is not in this repo. Claude downloads it from the project when you agree.

C++ 3D Films is our guide to [C++ 3D Styles](https://github.com/petergpt/cpp-3d-styles) by petergpt and contributors (MIT). Its list of 630 looks comes from there. The 22 3D styles of the Scene Library, such as clay, felt and candy glass, were built after studying its recipes. The program that draws them is our own.

The hook and story method in the Scene Library was also shaped by reading [youtube-agent-skill](https://github.com/Jakeschincariol/youtube-agent-skill) and [instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) by Jakeschincariol, and [storytelling-skills](https://github.com/yaxeen/storytelling-skills) by yaxeen (all MIT). Its words and code are our own.

Some skills go by a simpler name in the menu. Story Reel Writer adapts its five-beat method from FXJ Studio's free guide, The Story Reel Formula. The language list in Voice Studio comes from [OmniVoice](https://github.com/k2-fsa/OmniVoice).

Documentary Studio draws with the Cinematic Film Engine. Its coastlines come from [Natural Earth](https://www.naturalearthdata.com), which is in the public domain. The Sanskrit text of the Bhagavad Gita in the Scene Library comes from the [Vedic Scriptures API](https://github.com/vedicscriptures) (MIT). 3D Studio runs [Blender](https://www.blender.org), which you install yourself.

## Contribute

New skills and fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), start from the [template](template/my-video-skill), and open a pull request to `dev`.

```
open-video-skills/
├── .claude-plugin/marketplace.json     tells Claude which plugin is here
├── plugins/video/                      the plugin you install
│   └── skills/open-video-studio/       the one skill people see
│       ├── SKILL.md                    how the studio works
│       ├── categories.json             types of work
│       ├── catalog.json                good skills that are not included
│       ├── companions.json             skills shown only to people who have them
│       ├── references/
│       │   ├── stages.md               what each stage takes, makes and checks
│       │   ├── menu.md                 built automatically
│       │   └── catalog.md              built automatically
│       └── library/                    the skills inside the studio
│           ├── voice-studio/           languages, voices and captions
│           ├── animation-studio/       2D films drawn in code
│           ├── documentary-studio/     true stories on a board of photos and maps
│           ├── 3d-studio/              3D films in Blender
│           ├── three-studio/           real 3D in the browser, with your own models
│           ├── final-cut/              builds the finished video
│           └── your-skill/
│               ├── GUIDE.md            how the skill works
│               └── menu.json           what it is best for, its limits and its actions
├── media/                              pictures for this page
├── template/my-video-skill/            copy this to start a new skill
├── scripts/validate.py                 checks everything and builds the lists
├── scripts/sync_upstreams.py           pulls new versions from other projects
└── upstreams.json                      where copied and watched skills come from
```

Skills can include scripts that run on your computer. Read a skill before you use it, especially after an update.

## Licence

[MIT](LICENSE), unless a skill's folder names another licence. Voices, models and tools that the skills use have their own licences.
