# The story file

`story.json` lists everything the build script needs. File paths are relative to the story file.

```json
{
  "width": 1080,
  "height": 1920,
  "voice": "2-voice/voice.wav",
  "captions": "2-voice/captions.json",
  "music": "music.mp3",
  "shots": [
    { "file": "shots/01.png", "seconds": 3.2, "move": "in" },
    { "file": "shots/02.mp4", "seconds": 4.0, "move": "still", "sound": 0.4 }
  ],
  "sounds": [
    { "file": "sounds/door.wav", "at": 3.2, "volume": 0.6 }
  ]
}
```

| Setting | Meaning |
| --- | --- |
| `shots` | Required. Pictures or clips in order, each with its length in seconds |
| `move` | `in`, `out`, `left`, `right`, `up`, `down` or `still`. Default: `in`. Use `still` for clips that already move |
| `sound` | For a clip: the volume of its own sound, such as `0.4`. Left out, the clip is silent |
| `voice` | Optional. If it runs longer than the shots, the last shot holds until it ends |
| `captions` | Optional. A file from `voice-studio`, or a list of `start`, `end` and `text` |
| `music` | Optional. Repeats if short, and fades at the end |
| `music_volume` | Optional. Default: `0.16` |
| `sounds` | Optional. Effects, each with `at` in seconds and a `volume` |
| `width`, `height` | Optional. Default: 1080 and 1920. Use 1920 and 1080 for wide video. Use even numbers |
| `fps` | Optional. Pictures a second. Default: 24, or 12 with the print look |
| `font` | Optional. A bold font file. Without it, the script looks for a font that has every letter |
| `look` | Optional. `plain` keeps the original colours. `print` gives the black block-print look of Red Thread True Stories |
| `red` | Optional, for the print look: the colour of the red object. Default: `#C8281E` |

With the print look, set `"look": "plain"` inside one shot to leave only that picture unchanged.
