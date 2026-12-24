# The voice file

`voice.json` lists the voices and lines. File paths are relative to it.

```json
{
  "engine": "kokoro",
  "language": "hi",
  "earns_money": true,
  "voices": {
    "narrator": { "voice": "hf_alpha" }
  },
  "lines": [
    { "speaker": "narrator", "text": "एक लाल चाबी थी।", "emotion": "calm" },
    { "speaker": "narrator", "text": "वह किसी ताले को नहीं खोलती थी।", "emotion": "tense", "pause": 0.9 }
  ]
}
```

| Setting | Meaning |
| --- | --- |
| `engine` | `kokoro`, `chatterbox`, `omnivoice` or `files` |
| `language` | A code from `voice.py languages`, such as `hi`, `en` or `ta` |
| `earns_money` | Required, `true` or `false`. OmniVoice stops if it is `true` |
| `voices` | One entry for each speaker |
| `lines` | Each has `speaker` and `text`. Optional: `emotion`, `speed`, and `pause` in seconds after the line |

A speaker's voice can have:

| Setting | Engines | Meaning |
| --- | --- | --- |
| `voice` | `kokoro` | A ready voice, from `voice.py voices hi` |
| `sample` | `chatterbox`, `omnivoice` | A recording of the voice to match |
| `sample_text` | `omnivoice` | What is said in the sample. This improves the match |
| `consent` | both | Must be `true` to use a sample: the speaker agreed |

A speaker without a `sample` gets the engine's own voice. With OmniVoice, that voice can change from line to line, so use a sample for longer scripts.

With `files`, each line needs a `file`:

```json
{ "speaker": "me", "text": "What is said here", "file": "recordings/01.m4a" }
```
