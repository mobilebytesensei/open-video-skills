# Giving the voice script to the user

Three ways work. The voice must say exactly the lines in the script, in order.

- **Own recording:** read the lines slowly in a quiet room, and send one audio file.
- **ElevenLabs:** follow the steps below. It uses the user's own account and credits.
- **`voice-studio`:** free Hindi voices made on the computer. They act less than ElevenLabs, so make one short test first. Join the lines into one file in script order.

## With ElevenLabs

1. **Paste block**: one fenced block with every `text` of `script.json`, one per row, in order. Nothing else inside: no numbers, speaker names, emojis or stage directions.
2. **Settings** (names as they appear in ElevenLabs; check with the user if their screen differs):
   - Model: Eleven Multilingual v2, or v3 if the user prefers it
   - Voice: a low, slow Hindi storyteller, female if the narrator is a girl. The same voice for every part of a series.
   - Stability about 35-45 %, Similarity about 75 %, Style about 25-35 %, speed about 0.9-0.95
   - Generate the whole block in one go, download as MP3
3. **What to say**: read exactly these lines; keep the pauses at `...`; upload the file here. If a word was changed, tell me.

One voice reads everything; caption colours show who speaks. If the user wants separate voices per character, they join the pieces in script order into one file first, or upload the pieces and you join them with ffmpeg in order with 0.4 s of silence between.

Do not add music or effects in ElevenLabs: the skill adds them, and they disturb the timing.
Hindi pronunciation problem on one word: respell it in Devanagari as it sounds, and change `text` the same way.
