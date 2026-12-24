# The story file

`story.json` lists everything the build script needs. File paths are relative to the story file.

```json
{
  "voice": "voice.mp3",
  "music": "music.mp3",
  "red": "#C8281E",
  "font": "fonts/MyFont-Bold.ttf",
  "shots": [
    { "file": "shots/01.png", "seconds": 3.2, "move": "in" },
    { "file": "shots/02.mp4", "seconds": 4.0, "move": "still" }
  ],
  "captions": [
    { "start": 0.0, "end": 2.1, "text": "This key opened nothing" }
  ]
}
```

| Setting | Meaning |
| --- | --- |
| `shots` | Required. Pictures or clips in order, each with its length in seconds |
| `move` | `in`, `out`, `left`, `right`, `up`, `down` or `still`. Default: `in` |
| `voice` | Optional. If it runs longer than the shots, the last shot holds until it ends |
| `music` | Optional. Plays quietly under the voice and fades at the end |
| `captions` | Optional. Keep each to about 6 words |
| `red` | Optional. The colour of the object |
| `look` | Optional. Set to `false` to keep the original colours of the pictures |
| `font` | Optional. Needed for scripts that the default font lacks, such as Hindi or Chinese |
| `width`, `height` | Optional. Default: 1080 and 1920. Use even numbers |

Set `"look": false` inside one shot to leave only that picture unchanged.
