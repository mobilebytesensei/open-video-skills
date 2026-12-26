---
name: final-cut
description: Builds a finished video from pictures, clips, a voiceover, music, sound effects and captions. Use when the parts of a video are ready and need to be joined, when still pictures should become a moving video, or when captions in any language should be added.
license: MIT
metadata:
  author: mobilebytesensei
---

# Final Cut

Joins everything into one video with `scripts/build.py`. It works for vertical, wide and square video, and writes captions in any script that has a font.

## 1. Gather the parts

Check that each file opens, and note its length and shape. You need pictures or clips in order. Voice, captions, music and sounds are optional. If the voice came from `voice-studio`, use its `voice.wav`, `captions.json` and `timing.json`.

Set each shot's length from the voice: a shot starts when its line starts, and ends when the next shot's line starts. The lengths should add up to the voice length plus about half a second. When to cut, and when to stay, is in "The cut" of `../film-craft/references/craft.md`.

Use only pictures, music and sounds that the user may publish.

## 2. Preview

Write `story.json` as described in `references/story-file.md`. Then make a contact sheet with one frame for each shot:

```bash
pip install pillow numpy
python3 scripts/build.py story.json --sheet sheet.jpg
```

Look at it. Check the order, the cropping, that the captions are readable and spelled correctly, and that they do not cover a face. Show it to the user.

## 3. Build

```bash
python3 scripts/build.py story.json --out final.mp4
```

Long videos take a while, so tell the user before starting. For a quick test, use a smaller `width` and `height`.

## 4. Check

- Play the start, middle and end, or look at frames from each.
- The voice is easy to hear over the music. If not, lower `music_volume`.
- Each picture matches the words being said.
- The length, shape and size suit the place it will be posted.

Deliver the video with the title, description, and any credits its voices, music or clips require.
