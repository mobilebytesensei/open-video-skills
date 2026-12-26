---
name: red-thread-stories
description: Makes short vertical videos that tell a checked true story through one red object, in a black block-print look. Use when the user wants a true story Short or Reel, a history or real-event video, or a block-print or woodcut style story video.
license: MIT
metadata:
  author: mobilebytesensei
---

# Red Thread True Stories

Every video follows one real object: a letter, a key, a ship's bell. The object is the only red thing on screen. Everything else is black ink on warm paper. The viewer follows the red object through the story, and by the end it means something different.

The result is a vertical video, 1080 by 1920, usually 60 seconds.

## 1. Find a story

If the user has no idea yet, offer five. For each, give a working title, the object, and what the object means at the start and at the end.

A story fits when:
- It really happened, and at least two independent sources cover it.
- One physical object is present at the start and at the end.
- Someone makes a choice that cannot be taken back.
- It can be told without naming a private living person. For public figures, stay with what is well documented.

Avoid recent tragedies where a family is still grieving, unless the user has a clear reason and handles it with care.

## 2. Check the facts

Search before writing. Make a fact list:

| Fact | Source | How sure |
| --- | --- | --- |
| What happened, with its date and place | Link or book | Confirmed, disputed or legend |

- Use two sources for the main event, the object and the ending. Sources that copy each other count as one.
- Leave out facts that cannot be confirmed. If a well-known part is a legend, the script says so.
- Never invent a quote, a thought or a number. If search is not available, tell the user and mark each fact as unchecked.

If the object or the ending does not hold up, say so and pick another story.

## 3. Write the script

About 150 words for 60 seconds. Four parts:

1. **The object (0 to 5 seconds).** Show it doing something odd. Do not explain it yet. Find the line with `../hook-engine/references/first-three-seconds.md`, and use only confirmed facts. Light, camera and cuts for every beat come from `../film-craft/GUIDE.md`.
2. **The owner (5 to 20 seconds).** Who had it, and what it meant to them.
3. **The turn (20 to 45 seconds).** The choice, and what it costs. The object is lost, broken, hidden or handed over.
4. **The object again (45 to 60 seconds).** The same thing, now with a different meaning. End on it. Do not state a moral.

Use plain spoken sentences, mostly under 14 words. Name the object at least once in every part. Each part ends on a question that the next one answers. Use dates only when they matter.

Show the script with its fact list, and wait for the user's approval. For another voice or structure, the user can bring a script from a writing skill. Keep the object and the fact check.

## 4. Get the voice

Use the `voice-studio` skill, or let the user record the script or make it with a tool of their choice. Do not copy a real person's voice without their consent. If there is no voice yet, plan with 2.5 words per second and adjust later.

Get caption times from a transcript with word times if a tool is available. Otherwise split the voice length across the sentences by word count, and tell the user that the captions are approximate.

## 5. Make the pictures

Plan one shot for each sentence or clause, usually 2 to 5 seconds each, for 14 to 22 shots in 60 seconds. For each shot, write the line it covers, what is in frame, where the object is, and the camera move.

- Show the object in at least half of the shots, and in the first and last.
- When it is absent, use black and paper only. Its absence should be felt.
- Vary the distance: hands, faces, rooms, landscapes.
- Imply violence with a shadow, an empty chair or a dropped object. Do not show it.

Read `references/picture-guide.md` for the look and the prompt pattern. Pictures can come from any image or video tool, from the user's own drawings, or from public domain images. Check that the user may use each one.

## 6. Build the video

The video is built by the `final-cut` skill in this same plugin, whose folder sits beside this one. Write `story.json` beside the pictures, as described in `../final-cut/references/story-file.md`, with `"look": "print"`. Then run:

```bash
pip install pillow numpy
python3 ../final-cut/scripts/build.py story.json --sheet sheet.jpg
python3 ../final-cut/scripts/build.py story.json --out story.mp4
```

Use the full path to `build.py` when the pictures are in another folder. The first command makes a contact sheet with one frame for each shot. Look at it before the full build. The script gives every picture the same ink, paper and red, moves the camera in small steps like stop motion, adds the captions, and mixes the voice and music.

## 7. Check and deliver

Fix any failure before delivery:
- Is the object the only red thing, and easy to spot on a phone?
- Does the first shot make sense without sound?
- Do the captions match the voice, and stay clear of the object?
- Is every claim in the script in the fact list?
- Does the last shot show the object?

Deliver the video, a title, a short description that names the sources, and any facts marked disputed or legend.
