---
name: documentary-studio
description: Makes narrated documentary films from one small recipe, with one camera gliding over a board of photos, maps, papers, numbers and stamps, each landing on the spoken word. Use for true stories, history, crime, biographies, science facts, product launches and family memories, in any language that the voices speak, vertical or wide.
license: MIT
metadata:
  author: mobilebytesensei
---

# Documentary Studio

`board.py` turns a recipe into a finished film: a narrator who acts the feelings, a designed board, one camera, sound effects, music and captions. The drawing engine is `cinematic-film` in the next folder. Voices and music come from `scene-library`.

## Make a film

```bash
pip install skia-python numpy pillow
python3 board.py --list
python3 board.py --template eiffel-conman --stills sheet.jpg     # look first
python3 board.py --template eiffel-conman --out film.mp4
python3 board.py film.json --photos my-photos --out film.mp4
```

It also needs Node, Playwright and ffmpeg. The first film downloads the voices, two fonts and the coastlines. A 40-second film takes about 3 to 6 minutes. Tell the user before a long wait.

1. Pick the nearest template in `templates.json`, or start from nothing.
2. **Check the facts first.** For a true story, search for each date, name, number and quote, and keep the source in `sources`. Leave out what you cannot confirm, or say in the narration that it is told differently. Never invent a quote. A paper on the board is a drawing, so say so in the description, and quote only words that were really written.
3. Write the recipe. Take the opening and the question of each beat from `../hook-engine/GUIDE.md`, the light, sound and cuts from `../film-craft/GUIDE.md`, and a story shape from the Scene Library guide.
4. Draw `--stills`, look at every picture, and fix words that are cut off or a board that is empty.
5. Show the script, the sources and the stills. After a yes, make the film. Listen to it.

## The recipe

`format` (vertical, wide), `look`, `accent`, `voice`, `language`, `music`, `grade` (bw, sepia, natural), `map`, and `beats`.

| Look | For |
| --- | --- |
| `wall` | True stories, crime, history |
| `slate`, `charcoal` | War, politics, colour photos |
| `paper` | Family and gentle stories |
| `studio` | Products, brands, explainers |
| `blueprint` | Engineering and science |
| `night` | Space, technology, big numbers |

A **beat** is one spoken line: `{ "say": "One man *paid*.", "feel": "shocked", "power": 90, "show": [...] }`. `gap` is the silence after it. Feelings and marks work as in the Scene Library: stars stress a word, and `…` makes a pause.

`show` lists what lands on the board. Use one main thing, and at most one more:

| Thing | Example |
| --- | --- |
| Big words | `{ "title": "SOLD", "bar": true }` |
| A number that rolls up | `{ "number": 38, "after": " KM", "label": "A DAY" }` |
| A card | `{ "card": "THE FIX", "lines": ["Set the clocks slow"] }` |
| A paper | `{ "paper": ["MINISTRY", "PARIS, 1925"], "quote": "..." }` |
| A picture | `{ "photo": "one", "label": "MY GRANDFATHER" }`, from `one.jpg` in `--photos` |
| A map, or a route | `{ "map": "Paris" }`, `{ "map": ["Madras", "Cambridge"] }`, with `map.places` as `[latitude, longitude]` |
| A closed book, or dots | `{ "ledger": "PAID" }`, `{ "dots": 60 }` |
| A mark on the thing before | `{ "stamp": "Gone" }`, `{ "circle": true }`, `{ "under": true }` |

Add `"on": "word"` to make a thing land when that word is said. The word must be in the line. The first thing of the film is on screen from the first frame, so make it strange.

## Limits

- Words on the board must be in Latin letters. The voice and the captions can be in Hindi, Tamil, Arabic and other scripts.
- Maps show coastlines only, without borders, because borders are disputed in many places.
- Pictures are the user's own, or free ones found with `cinematic-film`, step Images, which records each licence. Write the credits in the description.
- For a film that needs its own layout, use `cinematic-film` directly. The recipe's work folder has a `scene.py` to start from.
