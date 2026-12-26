# Write it like a film, and it is shot like a film

## The screenplay

```
title: The first arrow
language: en
music: raga-war
format: wide
coverage: cinema

# A doubt at dawn | raga-peace
== gita-chariot-deck | morning
@ krishna 33 listen, arjuna 66 hold-bow
! horses
// 1.28
ARJUNA (sad, wait 1): Krishna… my hands are *cold*.
KRISHNA (thinks, tender): Let him speak.
> arjuna drop-bow, krishna listen | 4
[close krishna push-in]
KRISHNA (calm): Look at me, Arjuna.
```

| You write | You get |
| --- | --- |
| `== place \| light \| effect` | A new place. Light: day, morning, sunset, night, storm, winter |
| `@ who 33 action face` | Who is there, and where they stand from 0 to 100. `@ -who` sends one away |
| `+ thing 70 back` | A thing. `+ none` clears them |
| `NAME (feeling, action): words` | A spoken line, with moving lips and a listener who listens |
| `NAME (thinks, feeling): words` | A thought. The mouth stays closed, the voice is near and soft, and nobody else reacts |
| `NAME (voice, feeling): words` | The voice over a picture in which this person is not. For memories and examples |
| `(wait 2)`, `(loud 90)`, `(react cry)` | Silence before the line, power, and what the listener does |
| `> who action \| 4` | Something happens without words |
| `~ words` | The narrator. Use little: a film shows |
| `* scene \| 9 \| {…}` | A drawn scene |
| `! sound` | A sound in the next shot |
| `[close who push-in]` | Your own shot for the next line. Without it the camera directs itself |
| `# Title \| music` | A chapter |

Stars stress a word. `…` is a breath. `node screenplay.mjs --names` lists every name.

## What `coverage` does for you

It cuts the talk as an editor would: the place first, then the speaker, closer when a line is strong, over a shoulder when two people face each other, the listener's face at the end of a hard sentence, and wide again when it is over.. Take over with `[…]` for the three or four shots of a film that matter most, and leave the rest.

## How a scene works

1. **Somebody wants something, and somebody is in the way.** In the Gita, Arjuna wants to be told that he may leave. Krishna doesn't tell him.
2. **One line, one thought.** Five to fourteen words. If you can cut a word, cut it.
3. **The listener has the scene too.** Give them a thought, a look or a silence.
4. **Silence before the hardest line,** not after it: `wait 1`.
5. **Show the teaching.** When Krishna speaks of anger, go to the court and see Duryodhana. Talk on the chariot for at most a minute and a half, then go somewhere.
6. **Change the light with the heart.** Morning for hope, sunset for grief, storm for danger, night for secrets.
7. **One great picture for each chapter.** In chapter 11 the Universal Form comes after two minutes of quiet, or it is only noise.

## Feelings

Voice: calm, tender, proud, sad, crying, worried, scared, desperate, angry, menace, curious, hopeful, surprised, shocked, suspense, secret, laughing, happy, sly, tired. The face follows the voice. In `@` and `>` write the face yourself: `karna look-far sad`.

Movements of this world: hold-bow, draw-bow, drop-bow, blow-conch, bless, teach, meditate, sit-low, speak-low, despair, touch-feet, reins, swing-sword, swing-mace, shoulder-mace, raise-discus, arms-folded, listen, reveal, look-far, write, play-flute, lift-high, throw-dice, namaste, pray, bow, plead, cry.

## Drawn scenes

| Scene | Options |
| --- | --- |
| `universal-form` | `stage`: rise, full, time, gentle. `arjuna`: false hides him |
| `palm-leaf-verse` | `lines` (up to 4), `meaning`, `place` |
| `conch-call` | `people`: up to 6 with `who`, `name`, `back` |
| `soldier-wheel` | `who`, `title`, `enter`: false |
| `soul-journey` | `people`: 2 to 6 |
| `epic-family` | `title`, `rows` of `{ who, name, of }`, `mark` |
| `two-sides` | `left` and `right`, each with `title`, `people` and `note` |
| `divine-sight` | `who`, `listener`, `shows` with `world`, `light`, `cast` |

`"caption"` is said by the narrator. With `"by": "krishna"` he says it.

## Look before you show

- Two people closer than 25 to each other cover each other in wide films. In vertical films use one or two people in a shot: at 34 and 68.
- No smile in a sad scene: `namaste` and `bless` are friendly movements, so give a face.
- Read all lines aloud. Then read only the lines of one person. Do they sound like one person?
- Cover the words with your hand. Do the pictures still tell it?
