---
name: cinema-studio
description: Films real-looking 3D people with a camera, in code and without any image or video AI. People have skin, hair, cloth that moves, faces that act, lips that speak, hands that touch, and eyes that look at each other; a director turns a written screenplay into shots; animals, armies, chariots, places, light, lenses, music and nature sounds are included. Use for a drama, an epic, a myth, a scene with dialogue, a cinematic reel of 30 seconds to 3 minutes, or a film of 15 to 30 minutes.
license: MIT
metadata:
  author: mobilebytesensei
---

# Cinema Studio

A film set that is made of code. You write who is there, what they say and how they feel. The studio builds the people and the place, acts the scene, chooses the shots and films them with one lens, as a crew would. Every picture is worked out from the time alone, so two computers can draw two halves of one film.

**A world with its own people comes first.** If the film is from the Ramayana, open `../ramayana-universe/GUIDE.md`: its people, places and films are ready. This guide explains the studio under it, and how to build a new world.

## Make a film

```bash
node setup.mjs                                                  # once, about 110 MB
node render.mjs plan  film.txt --out plan.json                  # reads the screenplay: lines, shots, seconds
node render.mjs sheet film.txt --voices voices --out sheet.jpg  # one picture of every shot
node render.mjs plan  film.txt --voices voices --out plan.json  # again, now with the true length of the voices
node score.mjs  plan.json mix.wav --voices voices               # music, nature, steps, voices
node render.mjs film  film.txt --voices voices --out drawn.mp4 --sound mix.wav
node captions.mjs plan.json drawn.mp4 film.mp4 --title "Title"
```

It needs Node, Playwright with Chromium, and ffmpeg. It draws on the processor, so it is slow: **about 4 seconds for one picture of 720 x 1280 on 4 cores, so 2 minutes of film take about 3 hours.** Tell the user before you start. Finished shots are kept: if it stops, the same command goes on. `--shots 4,7` draws only those again. `--scale 0.4` is good for a trial.

1. **Story.** Take the first seconds from `../hook-engine/GUIDE.md`, the rules for acting, camera, light and cuts from `../film-craft/GUIDE.md`, and the shape of the story from the Scene Library guide. Write the screenplay (below).
2. **Voices.** One recording for every line. The person must hear weight, breath and feeling, because the face can only follow the voice. Use `voice-studio` or an actor; the plain voices are for trials.
3. **Sheet.** Look at every picture of the sheet before you draw the film. Look for a hand in front of a face, a person who hides another, two pictures that look the same, a face that does not fit the words.
4. **Draw, mix, write the words.** Then watch the whole film once with sound.

## The screenplay

It has the same form as in the Scene Library, so one text can become a drawn film or this one.

```text
title: The Sandals
language: en

# The refusal | raga-grief
== chitrakuta | sunset | leaves
@ rama 32 sit-low, bharata 68 walk
+ campfire 50
BHARATA (crying, touch-feet): Come home.
RAMA (thinks, sad): He asks for the one thing I cannot give.
[close bharata push-in]
> bharata sad, rama listen | 2.4
~ Neither of them wanted the throne.
```

| Line | Meaning |
| --- | --- |
| `== place \| time \| air` | A new place, empty. Time: dawn, morning, day, sunset, night, storm. Air: leaves, petals, dust, fireflies |
| `# title \| music` | A new part of the story. The people stay |
| `@ name 32 how` | Who is there and where, from 0 (left) to 100. `-name` leaves |
| `+ thing 50` | A thing in the room |
| `NAME (feeling, action): words` | A line. `thinks` makes it a thought: the lips stay closed |
| `~ words` | The narrator |
| `> name feeling \| 2.4` | Silence. Seconds in which only faces speak. **The best moments of a film are here** |
| `[close name push-in]` | The next shot is this one |
| `! war-drum` | A sound |

`kit/director.js` does the rest. It keeps the camera on one side of two people, shows the room first, goes over the shoulder on the first line of a talk, comes close when a feeling is strong, and cuts to the one who listens when a line is long. Trust it, look at the sheet, and use `[…]` where you want another picture.

## Direct by hand

For the finest film, write `film.js` instead and give every shot yourself. `../ramayana-universe/films/finding-sita.js` is a full example.

- `actors: { sita: { cast, moves } }`. A move is `{ at, stand, go, run, turn, look, hands, to, spot, feel, power, lift }`.
- `shots: [{ at, of, size, side, high, over, with, move, by, rack }]`. Sizes: extreme, close, bust, medium, knee, full, wide, far. Moves: push, pull, left, right, up, down, round, follow. `from`, `to`, `look`, `lens` give the camera its own way.
- `things`, `music`, `sounds`, `room` (open, hall, cave, night), `wind`, `look`.

**Poses:** stand, firm, easy, bow, touch, kneel, knees, fall, heels, perch, sit, throne, ground, crouch, archer, lunge, leap, soar, lie, float.
**Hands:** rest, at, namaste, heart, bless, stop, offer, ask, tell, point, up, vow, fist, down, clasp, behind, hips, cover, wipe, chin, reach, hug, lap, carry, bow, draw, nock, staff, mace, sword, shoulder, lift, victory, fly. `to: "rama", spot: "cheekL"` makes a hand touch somebody.
**Feelings:** plain, calm, happy, excited, laughing, proud, tender, hopeful, curious, surprised, sad, crying, desperate, worried, scared, angry, menace, sarcastic, secret, suspense, tired, serious, resolve, devotion, awe, pain, shame, joytears, sleep.

## A new world

1. **People.** `kit/figure.js` makes one from numbers: `body` (male, age, muscle, weight, tall), `skin`, `locks`, `beard`, `wear`. Give each person one thing that is known at once from far away: a colour, a hair line, a way to stand. `../ramayana-universe/cast.js` makes over 150 people from two tables.
2. **Places.** `kit/world.js` has ground, grass, trees, rocks, water, mountains, sky, mist, flames, columns and a city. `make()` in `kit/place.js` builds a whole place from a short description, at any time of day. A universe keeps its list in its own `places.js`; see `../ramayana-universe/places.js`.
3. **Animals and crowds.** `kit/beasts/`: deer, horse, elephant, Jatayu, Garuda, Kabandha, and `crowd.js` with hundreds of figures. `kit/creature.js` lets an animal act, look and speak like a person. `kit/chariot.js` is a chariot with its horses.
4. `films/screenplay.js` of a world says which name is which person and which place.

Every person is dressed: `kit/dress.js` gives a lower cloth, and a blouse to a woman, when a description forgets them. Do not take that away, and make no undressed pictures, also not for tests.

## The voices folder

`lines.json` is a list with one entry for each line, and `<id>.wav` lies beside it. The ids are `n1`, `n2`, … in the order of the screenplay; `plan` lists them.

```json
{ "id": "n1", "seconds": 3.2, "words": [["Come", 0.05, 0.4], ["home.", 0.42, 0.9]], "lips": [[0, 0], [0.4, -0.2]] }
```

`lips` has 30 values a second: how far the mouth is open, and how round it is, from -1 to 1. `node ../scene-library/sound.mjs say lines.json voices/` makes such a folder.

## Limits

- People look real from a little distance and like a very good animated film up close. They are not photographs, so do not present them as real people.
- Never make a real, living person.
- Two people can touch, hold hands and embrace. Wrestling, and carrying a person, are not there yet.
- The music is made by numbers and is quiet and simple. Use a composer for a cinema.

Bodies and faces: MakeHuman data, CC0. Drawing: three.js, MIT. Letters: Tiro Devanagari Hindi, OFL 1.1. Everything is downloaded once with fixed hashes, and nothing needs a paid service.
