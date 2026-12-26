# The kit

```
kit/
├── stage.js          drawing, timing and finish
├── render.mjs        sheet, strip, frame, video
├── sound.py          sounds from cues
├── motion_check.py   measures a finished film
├── page.html         loads the film, no need to change it
└── films/
    ├── starter/      copy this
    ├── key-and-lock/ a full example
    └── one-drop/     one unbroken camera move, a silence, and a loop
```

A film exports three things:

```js
export const settings = { width: 1080, height: 1920, fps: 24, seconds: 12 };
export const cues = [{ t: 0, sound: "day" }, { t: 2.1, sound: "step", volume: 0.8, pan: -0.3 }];
export const draw = (c, t) => { /* draw the picture at second t */ };
```

`c` is a normal canvas 2D context. Its whole API works beside these helpers.

## Timing

| Function | Gives |
| --- | --- |
| `seg(t, from, to, ease)` | 0 to 1 between two times |
| `keys([[time, value, ease], ...], t)` | Keyframes for a number or a list of numbers |
| `hop(t, start, length, [x, y], [x, y], height)` | `x, y, squash, lean, air` with crouch, arc and landing. It leaves at 24% of the length and lands at 80% |
| `ring(t, at, strength, speed, fade)` | A wobble that starts at `at` and dies away |
| `blink(t, seed, every)` | Natural blinks, 0 open to 1 closed |
| `noise(x, seed)`, `hash(n)` | Smooth drift, and fixed random numbers. Use these, never `Math.random` |
| `ease` | `linear, in, out, inOut, sine, back, anticipate, hold` |

## Drawing

| Function | Draws |
| --- | --- |
| `form(c, path, { fill, shade, rim, line, width, light, size, detail })` | A solid shape with a shadow side, a light edge and an outline. `path` is a function that makes the path. `detail` is a function that draws inside it |
| `curve(c, points, closed)`, `oval`, `box` | Paths. Fill or stroke them yourself, or use them in `form` |
| `limb(c, from, to, { upper, lower, bend, width, fill, line })` | An arm or leg that reaches a point. Returns `joint`, `end` and `angle` for the hand or foot |
| `eye(c, x, y, r, { look, lid, wide, smile, iris, line, skin })` | An eye that looks, blinks and smiles |
| `mouth(c, x, y, width, { open, smile, line })` | A mouth |
| `at(c, x, y, turn, sx, sy, draw)` | Moves, turns and scales what is drawn inside |
| `linear`, `radial`, `glow`, `shadow` | Gradients, added light, soft ground shadow |
| `leaf`, `blade`, `cloud`, `fireflies`, `burst` | Nature, and particles from one moment |
| `mix(a, b, k)`, `alpha(hex, a)` | Colours. Give them six-digit hex colours |

## Scene

- `bake(name, w, h, draw, blur)` draws once and returns a picture to reuse. Use it for walls, ground and blurred layers. Leave an empty margin around blurred art, or its edge will look cut.
- `makeView(c, W, H, { x, y, zoom, roll })` returns `layer(depth, draw)`. Draw from far to near.
- `finish(c, W, H, t, { bloom, vignette, grainAmount, tint })` comes last. Use bloom of about 0.05 to 0.1 for day, and up to 0.3 for night.

## Sounds

`sound.py` knows: `night, rain, wind, day` for the whole film, and `step, chirp, snore, hum, creak, whoosh, clank, click, pop, door, shimmer, impact, splash` at one moment. Add `--no-music` for effects only.

The first four can stop early: `{ t: 0, sound: "rain", until: 7.5 }`. `{ t: 7.5, sound: "silence", until: 8.8 }` turns everything off, the music too.

## Faults to avoid

- A path is replaced by the next one. After drawing details, make the path again before `stroke()`.
- To cut a hole in a clip, use `c.clip("evenodd")`.
- Overlapping see-through circles show their edges. Put them in one path and fill once.
- Added light makes faces pale. Keep `glow` and particles behind characters.
- Clamp every radius and scale above zero.
