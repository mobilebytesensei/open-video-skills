---
name: voice-studio
description: Chooses the language, voice and emotion for a story, then makes the voiceover and captions. Use for narration, character voices, voiceovers in any language, free alternatives to ElevenLabs, matching a voice sample, or timing captions to a recording.
license: MIT
metadata:
  author: mobilebytesensei
---

# Voice Studio

Turns an approved script into `voice.wav` with captions, in any language. `scripts/voice.py` does the work.

## 1. Choose the language

Suggest about six languages that suit the audience and the story, with the best first and a reason. Then offer the full list, or let the user type any language in their own words.

```bash
python3 scripts/voice.py languages tamil     # search by name or code
python3 scripts/voice.py languages --all     # the full list
```

The list shows which engines speak each language and how much speech the widest one learned from, which hints at quality:

- **Strong:** 1,000 hours or more
- **Good:** 50 to 1,000 hours
- **Limited:** under 50 hours. Always let a native speaker check it

Accept any spelling, script or dialect. Match it to the nearest entry and say which one you chose. For mixed speech such as Hinglish, write each word in the script it is normally written in, choose the main language, and test one line first.

If a language is not in the list, say so. The user can record it, and everything else still works.

## 2. Choose the engine

| Engine | Best for | Languages | Voice sample | Needs | Videos that earn money |
| --- | --- | --- | --- | --- | --- |
| Connected ElevenLabs tools | Most polished and emotional | 90 or more in its newest model | Yes | An account and credits | Depends on the plan |
| `kokoro` | Free narration on any computer | English, Hindi, Spanish, French, Italian, Portuguese | No, ready voices only | Python | Yes |
| `chatterbox` | Free voices with emotion, or from a sample | 23 | Yes | A graphics card is best | Yes |
| `omnivoice` | Languages that no other engine covers | 646 | Yes | A graphics card is best | **No** |
| `files` | The user's recording, or speech from any other tool | Every language | Not needed | A recording | Depends on its source |

Recommend one, and say why. Ask whether the video will earn money, including through ads. If it will, do not use `omnivoice`: its voice model is licensed for non-commercial use only. Chatterbox works, but its makers stopped updating it in August 2026.

Read `references/engines.md` before setting one up. For ElevenLabs, use the connected tools and list its real voices. Never invent a voice name, and state the credits before spending them.

## 3. Choose the voice and emotion

Suggest from the story, not at random. For each speaker, give three options with a reason: age, pitch, pace and mood.

| Story | Usually suits |
| --- | --- |
| Horror, mystery | Low and close, slow, with long pauses |
| Sad or true story | Warm and plain, a little slow, never acted |
| Children's story | Bright and playful, with clear pauses |
| Business, explainer | Clear and confident, medium pace |
| Comedy | Quick and dry, with a pause before the joke |
| Devotional, history | Calm and deep, unhurried |

Mark an emotion for each line: `neutral`, `calm`, `warm`, `sad`, `tense`, `scared`, `excited`, `angry` or `serious`. Change it only where the story turns. Kokoro and OmniVoice change only the pace and pauses, so tell the user when a story needs stronger acting.

## 4. Test before making it all

Make one or two lines with each of the top voices. Send them, and let the user pick. Check names, numbers and foreign words. Fix a wrong word by spelling it the way it sounds.

## 5. Make the voice

Write `voice.json` as described in `references/voice-file.md`, then run:

```bash
python3 scripts/voice.py make voice.json --out 2-voice
```

It makes each line, then joins them into `voice.wav` and writes `captions.json` and `captions.srt`. Run it again after a change, and it remakes only the lines that changed.

Caption times come from the length of each line and its words, so they are close but not exact. For exact word timing, use a transcription tool.

## 6. Check

Listen to all of it, or ask the user to. Check that every line is there, nothing is repeated or cut, the pace fits, and the length suits the video. Then hand over `voice.wav`, `captions.json`, and the engine and voice names for the credits.

## Use a voice sample

The user can attach a sample of a voice to match.

1. **Ask whose voice it is.** Use it only if it is the user's own voice, or that person agreed to this use. Do not copy a celebrity, a politician, or anyone who has not agreed, even as a joke.
2. Ask for 5 to 15 seconds of one person speaking clearly, with no music or echo, in the language of the video if possible. A sample in another language can leave an accent.
3. Choose `chatterbox`, `omnivoice` or a connected tool, and set `"consent": true` for that voice only after the user confirms.
4. Make one test line and let the user compare.

Keep the sample in the project folder. Do not upload it to an online service without saying which one.

## Use a recording

If the user records the script themselves, use the `files` engine: one file for each line, or one file for the whole script. This gives the most natural result and works in every language.
