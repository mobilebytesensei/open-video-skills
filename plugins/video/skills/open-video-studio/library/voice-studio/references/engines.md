# Setting up the engines

All of them need Python and ffmpeg. Use a separate Python environment for each engine, because their packages can clash. The voice models download the first time.

## Kokoro

Small and quick, and runs without a graphics card.

```bash
pip install kokoro-onnx soundfile
python3 scripts/voice.py setup-kokoro     # downloads about 350 MB once
python3 scripts/voice.py voices hi        # voices for a language
```

Its model is under Apache 2.0. It has no voice samples and no emotion control beyond pace and pauses.

## Chatterbox

```bash
pip install chatterbox-tts
```

Languages: Arabic, Chinese, Danish, Dutch, English, Finnish, French, German, Greek, Hebrew, Hindi, Italian, Japanese, Korean, Malay, Norwegian, Polish, Portuguese, Russian, Spanish, Swahili, Swedish and Turkish.

Its code and models are under the MIT licence. Every file it makes carries an inaudible mark that shows it is synthetic. The project is archived, so new problems will not be fixed. It runs without a graphics card, but slowly.

## OmniVoice

```bash
pip install torch torchaudio
pip install omnivoice
```

Install the PyTorch version that matches the graphics card. The code is under Apache 2.0, but the voice model is under CC BY-NC, so it is not for videos that earn money. Check https://huggingface.co/k2-fsa/OmniVoice in case that has changed.

It is strongest when matching a voice sample. Some languages were trained on only a few hours of speech.

## More choices

- **Mirli:** a free desktop app with many voice, music and sound models. See the `soundbox-voice-story` and `soundbox-sfx` skills.
- **IndicF5:** https://github.com/AI4Bharat/IndicF5 covers 11 Indian languages and needs a voice sample and its text. Make the lines with it, then join them with the `files` engine.

Speech from any other tool works the same way: save one file for each line and use `files`.
