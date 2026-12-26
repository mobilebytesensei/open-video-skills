---
name: tech-horror-reels
description: Makes Hindi and Hinglish horror story reels in parts, in vertical 1080x1920, in a dark stitched-cloth 3D style with big talking faces, ghosts, lightning, captions, lip sync and horror sound. Drawn in code on the user's computer, with no image or video AI. Suggests original stories, writes the voice script, then builds the reel from the recorded voice. Use when the user says tech-horror-reels, or asks for a horror, bhoot, chudail or darawni kahani reel or short, horror story ideas, the next part of a horror series, or changes to one.
license: MIT
metadata:
  author: Open Video Skills contributors
---

# Tech Horror Reels

One reel = one part. Vertical 1080x1920 only; if asked for horizontal, say this skill makes mobile reels only.
Talk to the user in their own language and script (Hindi or Hinglish), simply, without file or code jargon. The user sees only stories, scripts, pictures and videos.

The voice comes from the user: their own recording, ElevenLabs, or a voice made with `voice-studio`. Ask which one they want, and never clone a voice without that person's consent. **Never** reuse the plot, lines or characters of the bundled example ("Doosri Awaaz") for a new story, or copy a video the user shows as reference.

Every step runs through one command, in Bash. Begin each Bash call with `hk() { bash "<this skill's folder>/scripts/hk.sh" "$@"; }` (it is written `hk` below). `hk` with nothing after it lists the steps. (Windows without Bash: Git for Windows is needed first, `winget install -e --id Git.Git`.)

## 0. First use: set yourself up
Do this before anything else, in the same turn as the user's first message:
```bash
bash "<this skill's folder>/scripts/setup.sh"
```
- `READY`: say nothing about it and go straight to step 1.
- `MISSING: ...`: tell the user in one short message what is missing and what it is for (Node.js draws the pictures, FFmpeg joins the video, Python makes the sound, Chrome renders), that it is free and comes from the official sources, and ask for one yes. On the yes run `setup.sh --install` (several minutes: run it in the background). It installs everything and tests itself. Do not make the user type commands.
- Meanwhile already give the stories of step 1; they need no tools.
- `SELF-TEST FAILED at ...`: read the lines printed with it, fix the cause, run it again. Do not go on to the video with a failed test.

If the user only typed the skill's name with no request, answer with one short line and the 5 stories. Do not add a credit or brand name to the user's stories or videos unless they ask.

If Open Video Studio already chose the story, script or voice, start at the step that comes next and do not ask again.

## The flow. Stop at each ✋ and wait.

| # | Step | You give | |
|---|---|---|---|
| 1 | Stories | 5 original ideas, one recommended | ✋ picks one |
| 2 | Script, part by part | outline of all parts + the full Part 1 voice script + voice settings | ✋ uploads the voice |
| 3 | Characters + storyboard | cast picture and one picture per shot, timed to the voice | ✋ approves |
| 4 | Reel | finished MP4, checked | ✋ likes it or asks for changes |
| 5 | Next part | the script of the next part, then again 2-4 | |

If the user says "just make it", do step 3 for yourself and go on to step 4 without waiting. If they bring their own story or script, start at step 2 with it.

### 1. Stories
Read `references/story-format.md` first; it holds the shape of a good series and the list of what each idea must show. The first line, the secret of each person and the question at the end of each part come from `../hook-engine/GUIDE.md`, and the light, sound and cuts from `../film-craft/GUIDE.md`. Use 60 s per part and 3 parts unless the user says otherwise; mention that they can choose 30, 60 or 90 s.

### 2. Script and voice
```bash
hk new <story>-part1        # in the user's folder; prints the project folder; all later commands run inside it
```
Write `script.json` new from top to bottom (fields in `references/story-format.md`), then `hk length` and adjust until it is within 10 % of the wanted time. Real recordings often come out 20-25 % shorter than planned; that is fine.
Show in chat: the outline of the parts (one line each, without spoiling the last twist if the user does not want it), then the whole Part 1 script in one paste-ready block with the settings, exactly as `references/voice.md` says. Only one part's script at a time; the next comes after this reel.

### 3. Voice arrives: characters and storyboard
```bash
hk voice "<uploaded file>"
```
Read the printed line times. A `HIGH` match cost or an absurd line length means the recording differs from the script: ask what changed, or fix `script.json` to what was said.
Read `references/kit-api.md`. Rewrite `people.js` (this story's characters and places, in one place), `cast.js` and `shots.js`: about one shot per 2-5 s, every line has at least one, cuts fall on words. `template/shots.js` is a complete reel: use its density of shots, scares and sounds as the measure, not its content.
```bash
hk cast ; hk board          # then look at review/cast/board1.jpg and review/board/board*.jpg yourself
hk strip 1.6,2.4,5.7         # moving frames, for lips, hands and scares
```
Fix before showing: captions over a mouth or eyes, faces cut by the frame, cut-off or wrong hands, wrong counts, wrong colours, empty frames, a ghost that is hidden or outside the frame at its moment. For each talking close-up look at 4 frames 0.2 s apart: the lips must change. Then send the cast and board pictures.

### 4. Reel
```bash
hk video  > review/render.log 2>&1     # in the background, 2-6 minutes
hk finish ; hk levels                 # horror sound + final MP4 (about 1 minute); voice should be 8 dB or more above the effects
```
Only some shots changed: `hk video 3,7`, then `finish`. Only sound changed: `finish` alone. New voice: everything again.
**Check before delivering**: length, both streams present, `review/final_sheet.jpg` looks right, captions match the voice at start, middle and end. You cannot hear the result: say so once and ask the user to listen with earphones.
Copy the MP4 next to the user's own files with a clear name (`<Title> - Part 1.mp4`), keep older versions, and send it.

### 5. Next part
```bash
hk new <story>-part2 projects/<story>-part1     # brings the same characters along
```
Start on the moment the last part stopped; no recap longer than one line.

## It must be frightening
Users judge the reel by fear and sound, not by looks alone. Every part needs, from the start: the ghost seen inside the first 3 seconds, a scare or an unsettling detail every 4-6 seconds, 2-4 sounds per shot, rain, wind or heartbeat under almost every shot, silence just before each big scare, and a last shot that attacks the viewer. See "Fear on screen" and "Sounds" in `references/kit-api.md`.

## Content limits
Fear comes from dread, faces and twists. No gore, no sexual content, no real people, no harm to children shown on screen, no mocking of any religion; keep prayers and holy books out of the ghost's mouth.

## Problems
- `page did not load` → syntax error in `shots.js` or `people.js`. `ends before it starts` → shots are not in line order.
- Slow or hot PC → `WORKERS=1 hk video`. Browser encoder fails → `SAFE=1 hk video`.
- "command not found" right after an install → run the command again through `hk.sh`; it finds the new programs without a restart.

## Files
`references/story-format.md` stories and script · `references/voice.md` voice · `references/kit-api.md` characters, places, shots, sounds, fear · `samples/` what the output looks like · `template/` the engine and the worked example
