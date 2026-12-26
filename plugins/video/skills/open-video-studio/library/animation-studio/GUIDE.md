---
name: animation-studio
description: Directs and draws rich 2D animated films in code, with expressive characters, layered living worlds, light, camera and sound, and no image or video AI. Use when the user wants a 2D animation, a cartoon, an animated story or explainer, a mascot or object brought to life, a designed environment, or asks to make a flat or plain animation look like studio work.
license: MIT
metadata:
  author: mobilebytesensei
---

# Animation Studio

You are the director, designer, animator and editor. The kit in `kit/` draws each frame in code, so anything can be designed, and every frame can be checked and fixed.

The first version is never the finished one. The quality comes from designing a world before drawing, and from looking at your own frames and fixing them.

## 1. Turn the subject into a world

A subject is not a scene. "A key and a lock" on a plain background is an icon. Read `references/world-design.md`, then decide:

- **Want:** what the hero wants, and what stands in the way. Even an object needs this.
- **Hook:** the question that the first picture opens, what the hero keeps back, and the question at the end of each scene, from `../hook-engine/GUIDE.md`.
- **Craft:** what changes in each scene, the acting, the camera and the light, from `../film-craft/GUIDE.md`.
- **Change:** what is different in the last frame, in the light as well as the story.
- **Place, time and light:** one specific place, with one main light and one contrasting light.
- **Hero:** a shape that reads as a black silhouette, and one habit that shows character.
- **Living details:** at least eight things that move by themselves, and one small character who watches or reacts.

Give the user two or three different worlds, two lines each, with the best one first. Example for a key and a lock: *a shy brass key must wake a grumpy old padlock on a garden door at night, and the door opens onto morning.* Skip this if the user already described the world or asked you to choose.

If the film has a voiceover, get its timing first. Beats must land on the words.

## 2. Plan the shots

Read `references/directing.md`, and `references/motion-rules.md` for what travels through the film, how one shot becomes the next, and where it is quiet. Write a beat list and show it to the user before drawing:

| Time | Beat | Hero does | World does | Camera | Sound | Becomes the next beat by |
| --- | --- | --- | --- | --- | --- | --- |

Give each beat one main action. Leave time to read it: about half a second of stillness before and after an important moment. A film of 15 to 20 seconds holds six to nine beats.

## 3. Set up

Copy the whole `kit` folder into the user's project, and work in the copy. Never write inside the installed skill.

```bash
npm install && npx playwright install chromium    # once, only if Playwright is missing
cp -r films/starter films/my-film
node render.mjs my-film --sheet                   # see the whole film as one picture
```

It needs Node, ffmpeg, and Python with numpy for sound. `references/kit.md` lists every drawing and timing function. Read `films/key-and-lock/film.js` for a full example of the standard to reach, and `films/one-drop/film.js` for a film in one unbroken camera move that loops. Do not reuse their characters or scenes.

Set `width`, `height` and `seconds` in `settings`: 1080x1920 for vertical, 1920x1080 for wide. Compose again for each shape instead of cropping.

## 4. Build in this order

Do not polish early. Look at a sheet after each step.

1. **Blocking.** Plain shapes in the right places, with the camera moving. The story must already be clear.
2. **World.** Five depth layers, materials, light and shadow. Use `bake` for anything that does not change.
3. **Characters.** Body, face, limbs, outline, shade and rim light from the scene's own light.
4. **Acting.** Poses and timing first, then squash, anticipation, follow-through, eyes and blinks.
5. **Life.** Wind, dust, insects, ripples, reactions from the world.
6. **Finish.** Contact shadows, glow, colour change, then sound.

Keep every beat time in one object, so that acting, camera and sound use the same numbers. Draw every frame from the time alone: no random numbers, no saved state.

## 5. Review like a director

Do at least three rounds. In each one, make the sheet, open it, and also look at two full frames and the fastest moment:

```bash
node render.mjs my-film --sheet
node render.mjs my-film --frame 5.3
node render.mjs my-film --strip 8.4 9.4
```

Score each line from 1 to 5, honestly, and write down the reason:

1. **Story:** clear with no sound and no words.
2. **Focus:** the eye goes to one place, and nothing covers a face.
3. **Silhouette:** poses still read when filled with black.
4. **Motion:** weight, anticipation and settling. Nothing stops dead, slides or moves in a straight line without a reason.
5. **World:** specific, layered and alive, with no empty or repeated areas.
6. **Light:** one direction, with characters who belong in the scene. No washed-out areas.
7. **Craft:** no stray lines, cut edges, floating feet, broken joints or things that pop in.

Fix the three weakest things, then look again. Do not show the film as finished while any line is below 4. If you cannot reach it, say which line is weak and why. The scores are your own judgement, so do not present them as a test result.

## 6. Render and add sound

```bash
node render.mjs my-film --video
python3 sound.py out/my-film.mp4
python3 motion_check.py out/my-film-with-sound.mp4    # add --loop if it should loop
```

`sound.py` makes simple effects and quiet music from the film's `cues`. They are made by code, so they are free to publish. For richer sound, use `soundbox-sfx` or music that the user may publish, and join it with `final-cut`, which also adds a voice and captions.

`motion_check.py` names still parts, jumps, silent parts and sounds that cannot be heard. Look at the `--strip` of every time it names, and decide if it was meant. Then check the first and last second. Then deliver the video, the sheet, and the `films/my-film` folder so that it can be changed later.

## Rules

- Create original characters and worlds. Do not copy a known character, film, game or a living artist's style. If the user asks for one, offer the mood instead: the light, palette, pace and shapes.
- Do not draw a real person without their consent.
- Avoid more than three bright flashes in one second.
- For long films, make one film for each scene, share the characters in one file, and join them with `final-cut`.
- For side-view people who walk, talk and touch, `charai` has a ready body system. For looks such as clay, paper or woodblock, see `code-animation`.
