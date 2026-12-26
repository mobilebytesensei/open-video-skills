---
name: thumbnail-and-cover
description: Makes a thumbnail for YouTube and a cover for Shorts, Reels and TikTok, drawn from the film's own characters and places with a few big words. Use when the user asks for a thumbnail, cover, cover frame or poster for a video, or when a video gets few clicks.
license: MIT
metadata:
  author: mobilebytesensei
---

# Thumbnail and Cover

A picture that a person understands in half a second on a small phone: one face, one feeling, a few big words.

## Requirements

- For a film of the Scene Library: Node and Playwright, the same as for the film.
- For any other video: `ffmpeg` to take frames, or an image tool of the user's choice.
- Without file access: write the plan (step 2), and give a prompt for an image tool.

## Workflow

1. **Find the moment.** Read the script. Take the question that the film opens, from its script or `hooks.json` (see [`hook-engine`](../hook-engine/GUIDE.md)). Choose the moment just before the answer, with the strongest face. Never the ending.
2. **Write three plans,** each in one line: who, which face, where, which words. The words are two to four, and they do not repeat the title: title "Why does the sky turn red?", words "Not the sun".
   - The camera level of `../hook-engine/references/levels.md` shows ways to keep something out of the picture. Plan A: a face and a question. Plan B: a face and the thing that is wrong. Plan C: two things against each other.
   - Recommend one.
3. **Draw it from the film:**

   ```bash
   node scripts/cover.mjs film.json --words "One match left" --shot 3 --out covers
   ```

   Without `--shot` it takes the strongest shot, and never the last one. `--who`, `--face`, `--second`, `--side left`, `--light sunset`, `--colour "#ff5f6d"` and `--shapes wide,vertical,square` change it. The files are `wide.png` (1920 x 1080, YouTube), `vertical.png` (1080 x 1920, covers) and `small.png`.
4. **Look at `small.png`.** It shows the covers as small as in a list. Can you read every word? Do you see the feeling? Is a face covered? If not, use fewer words, another face or the other side, and draw it again.
5. **Give two versions** when the user wants to test. Change one thing only, the words or the face, or nobody learns anything from the test.
6. **For filmed or other videos:** take ten frames with `ffmpeg`, choose the one with the clearest face, and add the words in the user's tool. Leave the lower right corner of a YouTube thumbnail free: the length of the video is shown there.

## Safe areas

- **YouTube:** keep words out of the lower right corner.
- **Reels, Shorts, TikTok:** the grid of a profile cuts the top and the bottom. Keep the face and the words in the middle two thirds, away from the lower quarter, where the caption is.

## Never

- A thing or a person that is not in the film. A shocked face for a calm film.
- A real person's face without their permission, a logo or a known character.
- Blood, injuries, or a child in danger as bait.
- More than five words.
