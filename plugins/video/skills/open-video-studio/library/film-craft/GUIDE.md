---
name: film-craft
description: The one home of filmmaking rules in the studio. Decides story turns, acting, camera, light, place, sound and the cut for any kind of film, drawn, 3D, filmed or generated, and finds why a scene looks flat. Use when shots, scenes or prompts are planned, when a film looks amateur, and whenever another skill needs a rule about the picture.
license: MIT
metadata:
  author: mobilebytesensei
---

# Film Craft

The same moment can be a list of facts or a film. The difference is a few decisions, and they are the same for a cartoon, a 3D film, a documentary and a generated clip. **Every skill of this studio takes these decisions from here.** Do not ask the user whether they want this. Do it, and show the result with the work.

[references/craft.md](references/craft.md) has the rules for each craft, with a weak and a strong example, a test, and how it is spoiled. Read only the crafts that the job needs. What opens a question and keeps it open is in `../hook-engine/GUIDE.md`.

| The job | Read |
| --- | --- |
| A whole film | Story first, then the rest in order |
| A shot list or prompts for clips | Camera, light, place, acting |
| People who talk | Acting, camera, the cut |
| Finished clips that need an edit | The cut, sound |
| "It looks flat" or "it looks like AI" | The check below |

## For every scene, in this order

1. **What changes here?** One sentence: "At the start she trusts him, and at the end she does not." No change means no scene.
2. **What do they want, and what do they hide?** For each person in it. Then find one small thing that they do and that gives it away.
3. **Where is it, and what works against them there?** Three exact things that can be seen or touched.
4. **Where is the peak?** One shot. It gets the closest frame, the strongest light and the longest time. Everything before it is held back.
5. **Choose the shots.** Each has one subject, one job, one frame and at most one movement. Start from the table "From a feeling to a picture", and leave it when the story asks for more.
6. **What do we hear?** The sound of the place, the one sound that matters, and where it is silent.
7. **How does it hand over?** The last picture of this scene and the first of the next belong together.

Write it in one line for each shot: `size, angle | who does what | light from where | camera and why | sound | what it leaves open`.

## The check

Look at one frame of each shot, side by side, without sound.

- Can you tell the story from these pictures alone?
- Is the first thing you see in each picture the thing that matters?
- Are two neighbours nearly the same picture? Change the size, the angle or the subject.
- Does the light change when the story turns?
- Does somebody listen, think or decide in a picture, and not only talk?
- Is there one picture that people would remember tomorrow? If not, the peak is missing.

Name the weakest shot, say which craft it lacks, and change only that. Then look again.

## Go deeper

These skills come from other makers. Use them for their detail, and check the result against this page.

- Lenses, moves and light in words that video models know: `../cinematic-direction/GUIDE.md`
- A full director's book, coverage and continuity: `../cinematic-director/GUIDE.md`
- Plot, people and dialogue in long stories: `../storycraft/GUIDE.md`
- Weight, timing and poses for drawn people: `../animation-principles/GUIDE.md`

## In an app

`scene-library` puts these rules into its questions to the model by itself. For a question of your own, `craftRules(["camera", "light"])` gives them as short text. See `HOST.md` there.
