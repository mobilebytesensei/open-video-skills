# Motion rules

How to make separate shots feel like one film. For any animated or edited video: a story, an explainer, moving type or a product film. The story and the opening come first: see `story-first`, and its `references/first-three-seconds.md`.

These rules are our own. They come from studying what people ask for in the most detailed prompts for films made in code, and from testing on `kit/films/one-drop`. They are craft, not laws. Break one when the story gives you a reason, and know which.

## 1. One sentence before anything else

Write the visual rule of the film in one sentence: what the pictures do, not what they are about.

- Weak: "A film about saving water, modern and dynamic."
- Strong: "We never leave one raindrop, from the cloud to the seed and back."

If a shot does not follow the sentence, change the shot. If three shots do not, change the sentence.

## 2. One thing travels

Choose one object, shape or colour that is in the first picture and the last, and in most between. It keeps its identity and changes its state. The changes tell the story.

| Second | It is | What that means |
| --- | --- | --- |
| 0 | A drop on a cloud | It could stay |
| 5 | Lost in the ground | It seems to be over |
| 12 | On top of a flower | It was for this |

- Give it one strong colour, and use that colour for nothing else.
- It must be recognised at a glance in every state.
- In a film with characters it is often something they hold, lose, break or pass on.

## 3. Every shot becomes the next one

Write in the beat list how each beat leaves. "Cut" is a choice too, but not the default.

| Way | How | Good for |
| --- | --- | --- |
| Follow | The camera goes with the thing that travels | Journeys, cause and effect |
| Become | One shape turns into another | Ideas, numbers, products |
| Pass through | We go into a window, a letter, an eye, a screen | Memory, "inside", scale |
| Cover | Something fills the picture, and the next scene is behind it | A change of place or time |
| Match | A cut where size, place and direction stay the same | Then and now, two lives |
| Hard cut | A cut with a sound on it | A joke, a shock, a lie found out |

- What crosses a cut lands on the same place of the screen, at the same size and speed.
- A plain fade says "time has passed". Use it only for that.
- Conversation needs normal cuts between faces. Do not force this table on it.

## 4. Fast, slow, quiet

- **Change the speed.** Three beats of the same length in a row feel like a list. Follow two short ones with a long one.
- **Read, then move.** Words and faces hold still until they are understood. Only then may they turn, fly or change.
- **Quiet before the peak.** Take away movement, light and sound for about a second before the strongest moment. Less than half a second is easily missed. Do it once in a film, because the second time is a habit.
- **Stillness is chosen, never left over.** In a fast film nothing stands still for over half a second by accident. In a sad or tender one, a long still picture may be the best shot. The test: could you say why it is still?
- **Leave late, arrive soft.** Gather, go, slow down before the stop. Nothing moves at one speed, except rain, wheels and clocks.

## 5. The camera has a reason

- Two or three kinds of camera move in a film, each with a meaning. Example: down is losing, up is hoping, still is waiting.
- Never zoom in and straight out again. It cancels itself.
- Let the camera follow the average of the subject's path, from a moment before to a moment after. It then eases by itself. See `camera` in `one-drop`.
- If the camera turns or dives, the words being read do not.

## 6. Words on the screen

- One thought at a time. The old words are gone before the new ones arrive.
- Give an important word a job: it is the weight, the door, the floor. Then the picture says it too.
- Words come in reading order, by phrase, not letter by letter.
- The film makes sense with the sound off, and also with the eyes closed if it has a voice.

## 7. Sound belongs to something we see

- Every sound has a cause in the picture. Place its loudest point on the moment of contact, not the start of the file.
- Everything we see hit, open, land or break makes a sound. A shot change alone does not need one.
- The same kind of thing has the same kind of sound. Bigger, nearer and heavier are lower and louder.
- Music is quieter than the voice. Effects are never louder than the moment deserves.
- **Silence is a sound.** Stop the rain, the music and the room together, and let one small click end it.
- With music, find its beats first and put arrivals on them. Start the move a little earlier, so that it lands in time.

## 8. Say what is forbidden

A look is made by what is left out. Write five things that this film may not have, chosen for this film. Good candidates: sparks and glow without a source, shaking without a hit, bouncing on everything, gradients in place of a place, spinning for no reason, words over faces, a second strong colour.

Every "no" needs a "do this instead". "No flash at the change" is half a rule. "The dark soil covers the picture" is a whole one.

## 9. The last picture

- It is the best picture of the film. Hold it long enough to feel it, one to two seconds.
- For a loop, position, speed, light and sound all come back to the start. Use movements that repeat a whole number of times in the film.
- A loop suits a short film whose end changes how we see its start. A story that is over should end.

## Plan it on half a page

Before drawing, show the user:

1. The sentence from rule 1, and what travels
2. The beat list, with the column "becomes the next beat by"
3. The quiet moment: when, and what breaks it
4. What the film may not have, and what it does instead

## Check it

Look first, then measure. Make a sheet and ask: can I point at the travelling thing in each picture within a second? Then run:

```bash
python3 motion_check.py out/my-film-with-sound.mp4 --loop
```

| It reports | Ask |
| --- | --- |
| Still for over 0.5 s | Did I choose this? |
| A jump or cut | Is it a cut I planned? If not, look at the strip. Often a light, a size or a layer changes in one frame |
| Silent part | Is it the quiet moment, and only that? |
| A cue you may not hear | Is it too quiet, or covered by another? |
| Loop difference | Is it no larger than a normal step? |

On `one-drop` it found a blue light that switched on in one frame when the drop touched the seed. The sheet had not shown it.

The numbers cannot say if the film is good. Watch it once with the sound off and once without looking, and fix the weakest moment first.
