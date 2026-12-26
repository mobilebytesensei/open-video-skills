# Directing and animating

## Tell it without words

Someone wants something, meets a problem, tries, and something changes. In the first two seconds show movement or a question. Put the turning point at about two thirds. Hold the last picture long enough to feel it.

## Camera

| Move | Use it for |
| --- | --- |
| Slow push in | A growing feeling, a decision |
| Pull back | Showing the place, being alone, a reveal |
| Follow | A journey. Let the hero lead, with the camera slightly behind |
| Tilt or crane | Size, or an opening that travels from sky to stage |
| Hold | Acting and jokes. Stillness makes the next move stronger |
| Small shake | One heavy hit, fading within half a second |

- One move for each beat, with a reason. Ease in and out.
- Pull back slightly before a big push in. It works like a breath.
- Keep the hero's direction of travel the same through the film unless the story turns.
- Leave space in front of the face, in the direction it looks.
- In vertical video, keep faces between about 15% and 70% of the height, clear of titles and buttons.

For what joins the shots, where to be quiet, and how sound meets the picture, read `motion-rules.md`.

## The twelve principles in this kit

| Principle | What to do | With |
| --- | --- | --- |
| Squash and stretch | Stretch at speed, squash on contact, keep the volume | `hop`, scale x by `1 / Math.sqrt(squash)` |
| Anticipation | Move the opposite way first, for 4 to 10 frames | `ease.anticipate`, `hop` |
| Staging | One idea at a time, clear silhouette, light on the action | Camera, light, calm background |
| Pose to pose | Set the story poses, then the frames between | `keys` |
| Follow-through and overlap | Loose parts arrive late, pass the stop, then settle | `ring` at each stop |
| Slow in and slow out | More frames near a pose, fewer in the middle | `ease.inOut`, `ease.sine` |
| Arcs | Hands, heads and jumps travel in curves | `hop`, a sine added to one axis |
| Secondary action | A small action that supports the main one | Blink, swinging arm, adjusting a hat |
| Timing | Fewer frames feel light or fast, more feel heavy or calm | One table of beat times |
| Exaggeration | Push the pose past real, then check that it still reads | Lean, squash, eye size |
| Solid drawing | Weight, volume, one light, thicker lines below | `form`, `shadow` |
| Appeal | Clear shapes, uneven details, something to like | Character design |

## Starting times

At 24 frames per second. Change them until they feel right.

| Action | Seconds |
| --- | --- |
| Blink | 0.15 to 0.2 |
| Eyes move before the head | 0.08 to 0.12 |
| Head turn | 0.25 to 0.4 |
| Crouch before a jump | 0.2 to 0.4 |
| Hit | 0.05 to 0.1, then a hold of 0.1 to 0.2 |
| Settle after a stop | 0.4 to 1 |
| Hold on a strong pose | 0.5 to 1 |
| Reaction after a surprise | 0.15 to 0.3 late |

## Acting

- **Eyes first**, then head, then body. The audience looks where the character looks.
- **Think, then act.** Show the idea arriving: a glance, a blink, a small lift, then the action.
- **Nothing is fully still.** Breathing, a shifting weight, a small look around.
- **Never move both sides the same.** Offset hands, eyelids and brows by a few frames.
- **Listeners act too.** Their reaction often tells more than the action.

## Common faults

| It looks | Usual reason | Fix |
| --- | --- | --- |
| Robotic | Everything starts and stops together | Offset parts by 2 to 5 frames |
| Floaty | Even timing, slow landings | Faster fall, sharp contact, squash, dust |
| Stiff | No anticipation or settling | Add both, and lean the body |
| Empty | Objects placed on a gradient | Add the middle layer, contact shadows and reactions |
| Busy | Every detail has equal contrast | Lower contrast away from the action |
| Pasted on | Character ignores the scene's light | Match rim, shade and ground shadow |
| Washed out | Too much glow | Halve the glow, keep the darkest darks |
