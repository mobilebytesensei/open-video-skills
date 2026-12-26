---
name: gita-universe
description: Makes directed animated films of the Bhagavad Gita, the Mahabharata and Krishna's life, from a 30-second reel to a half-hour film, in which the people talk, think, listen and feel. Has 157 characters, 20 places, 41 things, Indian music, drawn scenes such as the Universal Form, ready films in English and Hindi, and a channel plan. Use for Gita, Krishna, Arjuna, Mahabharata, shlok, devotional and mythology videos, series and channels.
license: MIT
metadata:
  author: mobilebytesensei
---

# Gita Universe

One connected world for a whole channel. You write a screenplay, as for a real film. The library is the cast, the set, the camera, the voices and the orchestra. Everything runs in `../scene-library`, for free, without a key.

This is scripture for many people. Read **Respect** below before you write a line.

## Make a film

```bash
cd ../scene-library
node screenplay.mjs ../gita-universe/films/gita-first-question.txt film.json   # screenplay in, every shot directed
node render.mjs film.json --sheet                                               # look first
node render.mjs film.json --voices --workers 4 --out film.mp4                   # voices, music, sound and picture
node screenplay.mjs --names karna                                               # find a person, a place, a movement
```

1. **Choose the film.** The table below says what fits which length. For a channel, start with [references/channel-plan.md](references/channel-plan.md).
2. **Read the source.** [references/chapters.md](references/chapters.md) has each chapter: the question, the answer, the verse to quote, what to show. Look up the verse itself in a text from [references/sources.md](references/sources.md). Write its number as a note above the line.
3. **Find the opening** and the question of each scene with `../hook-engine/GUIDE.md`. This skill has no hook rules of its own.
4. **Write the screenplay** with [references/directing.md](references/directing.md). Start from the nearest film in `films/`, in the language of the viewer. Write Hindi as Hindi, not as a translation.
5. **Turn it into a film.** The command names each line that has a mistake, and says how many minutes, cuts and seconds each person has.
6. **Look at the sheet, every picture.** Does the face fit the words? Is a head cut off? Is one place on screen for too long? Fix the screenplay, never the JSON.
7. **Show the screenplay, the sheet and the verse numbers.** After a yes, save the film with sound. A half-hour film takes long, so say so first, and save chapter by chapter when it must be quick.

## Which film?

| Length | `coverage` and `format` | Shape | Start from |
| --- | --- | --- | --- |
| 30 to 50 seconds | `reel`, `vertical` | One person, one doubt, one answer | `gita-restless-mind`, `krishna-butter` |
| 40 seconds, real-looking | `vertical` | One moment on the chariot | `gita-the-bow-falls-hi` |
| 40 to 90 seconds | `reel` or `action`, `vertical` | One meeting, or one brave act | `mahabharata-karna`, `mahabharata-abhimanyu` |
| 2 to 3 minutes | `cinema`, `wide` or `vertical` | One scene of the book, with silence in it | `gita-first-question` |
| 15 to 30 minutes | `cinema`, `wide` | Chapters, each with its own place, light and music | `gita-whole`: all 18 chapters, in English. `gita-arjuna-despair-hi`: the question and the way, 12 minutes in Hindi |

`cinema` holds shots longer and shows the place first. `reel` begins close and cuts fast. `action` is for fights. Each film in `films/` that ends in `-hi` is Hindi. Seven of them are also templates of the Scene Library, where a user changes only the words.

## Ways to animate it

The same screenplay plays in every style. Add a line `look: name` at the top.

- **Rich flat drawing**, the default: the one that all films here were checked in.
- **Indian painting:** `miniature`, with the borders of an old court painting, and `madhubani`. Both suit this world very well.
- **Other drawn styles:** `watercolour` for tender films and memories, `ink` for grief and war. `../scene-library/GUIDE.md` lists all. Look at a sheet first, because fine jewels get lost in rough styles.
- **Solid figures with light and shadow**: `real3d`, and the materials of 3D styles. They take longer to save.
- **Drawn scenes** inside any film: the Universal Form, the wheel of soldiers, the call of the conches, a verse on a palm leaf, the journey of the soul, a family tree, two sides, the sight of Sanjaya.

## Film it with real-looking people

`../cinema-studio` films the same screenplays with 3D people, real light and a real lens. Read its `GUIDE.md` first: it explains the setup, the camera and the sound.

```bash
node ../cinema-studio/render.mjs sheet films/gita-the-bow-falls-hi.txt --out sheet.jpg   # one picture of every shot
node check.mjs                                                                          # every person, place and screenplay, without drawing
```

- **Slow, but like a film set:** about 100 seconds of work for each second of film on a small computer. Take it for a reel or one strong scene, and the drawn look for a half-hour film. Say the time before you start.
- **Everybody is in `references/characters.json`:** body, skin, clothes, armour and crown. `cast.js` turns it into figures. A person keeps one face in every film. To change a face, add numbers to `OWN` there.
- **Every place is in `places.js`.** On `gita-chariot-deck` people stand on the chariot, between the two armies, with four white horses in front and Hanuman on the flag.
- **A bow falls by itself** when the one who holds it sinks to the knees, and on the chariot the camera sees it fall.
- **Drawn cards** (a verse, a family tree) become spoken lines, because a real set has no cards.
- Everybody is dressed, in every scene and every test.

## The voices

The voice is the person. Everyone here has a `nature` (how this person speaks, and why) and a `weight`, from a child's 0.1 to Bhishma's 0.95. Weight is not loudness: it is breath, slowness, and a word that is allowed to land. Pride sounds different from dignity: Duryodhana pushes, Karna doesn't need to.

- Give every line a feeling, and the hard ones a silence before them. Read the line aloud as this person before you keep it.
- `node record.mjs --list lines.json --language hi --only gita-first-question-hi` writes each line with `how`, `weight` and `direction`: the notes for an actor, or for a voice model that can act.
- Voices made that way, or real recordings, go in with `node render.mjs film.json --speech folder`. For a better free voice, see `../voice-studio/GUIDE.md`.
- Use your own voice, or one whose owner has agreed. Never copy the voice of an actor from a series or a film.

## The world

- [references/cast.md](references/cast.md): everyone, with who they are. All 157 can speak, think and act, and each has a voice.
- [references/places.md](references/places.md): places, things, music and sounds, and what belongs together.

Keep it one world: the same person always has the same name, face and voice. Do not redesign Krishna for a film. Colours carry meaning: Krishna's people are blue and yellow, the Pandavas cream, saffron and gold, the Kauravas wine and black, the sages bark and ochre.

## Respect

- **Never invent a verse, a number or a quote.** Sanskrit is copied letter by letter from a text. If you are not sure of the number, name only the chapter or the book.
- **Say what is yours.** Thoughts, jokes and joining lines are the writer's. Mark them in the notes, and put into the description: "Retold in our own words".
- **Name the book.** The Gita, the Mahabharata, the Bhagavata Purana and later traditions are different sources, and they differ. Do not call one version the only true one.
- **Krishna shows a way, and never orders.** He answers with love, and at the end he says: "Now do as you wish" (18.63). He does not send anyone to kill. Where a verse says "stand up", he says it as a friend.
- **He speaks little, warmly and plainly.** No slang, no selling, no jokes about any god. Warm humour between a mother and her child is part of the tradition.
- **Nobody is a cartoon villain.** Duryodhana has reasons, Karna has honour, and the blind king loves his sons.
- **War without blood.** Show the bow, the face and the silence after. No wounds, no killing on screen.
- **Do not use it against anybody:** no caste, no faith, no party. The Gita says that the wise see the same in all (5.18).
- Do not promise healing, money or luck. Do not say who may read it.

## Before you publish

Check the film with `../video-qa/GUIDE.md` and `../platform-rules-check/GUIDE.md`. A channel of films that are all alike can lose its income, so each film needs its own scene and its own thought. For titles, covers and hashtags use `../publish-kit/GUIDE.md`.

## Limits

- The voices are free computer voices. They act feelings, but they can't sing a verse. For chanted Sanskrit use a real reciter, with permission.
- The drawn people stand, sit, walk, bow, aim and fight alone. Two people wrestling, or a real cavalry charge, is told with cuts, sound and faces.
- The look is our own. It does not copy a television series, a comic or a temple picture, so do not ask for one of those.
