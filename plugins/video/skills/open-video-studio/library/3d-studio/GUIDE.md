---
name: 3d-studio
description: Makes 3D films in Blender from one small recipe, with puppet characters who act and speak with moving lips, built places such as a corridor, a neon street, a forest or the Moon, real light, weather, products and 3D names. Use for 3D animation, claymation, talking 3D characters, product turntables, logo reveals, or when the user mentions Blender.
license: MIT
metadata:
  author: mobilebytesensei
---

# 3D Studio

`film3d.py` builds everything from simple shapes in code, so it needs no models and no image or video AI. The voices of `scene-library` move the lips, and the feeling of each line moves the face, the hands, the listener and the camera.

## Make a film

```bash
pip install bpy                                                 # or install Blender 4.4 or newer
python3 film3d.py --list
python3 film3d.py --template clay-cookie --stills sheet.jpg     # look first
python3 film3d.py --template clay-cookie --out film.mp4
```

It also needs Node, Playwright and ffmpeg.

**Say how long it will take before you start.** `--stills` prints the seconds for each picture. A film needs 12 pictures a second. Without a graphics card, a 10-second film at 360 by 640 took 6 to 15 minutes on two processor cores. Four times the pixels take about four times as long.

| `--quality` | Use |
| --- | --- |
| `draft` | Flat and quick, to check timing. Needs a screen or graphics driver |
| `fast` | The usual one. Good without a graphics card |
| `good`, `best` | Softer light. Use a graphics card; it is found by itself |

1. Pick the nearest template in `templates.json`. Take the opening, what the characters hide and the question of each shot from `../hook-engine/GUIDE.md`, the acting, camera and light from `../film-craft/GUIDE.md`, and a story shape from the Scene Library guide.
2. Write the recipe, and keep it short: 2 to 4 shots, 8 to 20 seconds.
3. Draw `--stills` and look at every picture: faces lit, nobody cut off, nobody hidden behind another.
4. Show them with the script. After a yes, make the film. Listen to it.

## The recipe

`look` (`toy`, `clay` for stop motion, `noir` for black and white), `accent`, `music`, `language`, `voices` (a voice for a character), and `shots`.

| In a shot | Choices |
| --- | --- |
| `world` | studio, pedestal, corridor, forest, snowforest, campfire, street, moon, island, roof, stairs, stage |
| `light` | day, golden, night, studio, neon, horror, soft |
| `camera` | still, push, pull, orbit, crane, rise, low, follow, speaker, turn (one full turn, for a loop) |
| `cast` | up to three: `{ "who": "bear", "at": [-0.7, 0], "to": [1, 0], "do": "wave", "face": "happy" }` |
| `who` | girl, boy, woman, man, grandma, grandpa, astronaut, detective, cat, bear, fox, rabbit, panda, owl, dog, robot, ghost |
| `say` | `{ "by": 1, "text": "It was *me*.", "feel": "crying", "power": 90 }`. `by` is the place in `cast` |
| `tell` | A line for a narrator: `{ "text", "feel", "power" }` |
| `effect` | snow, rain, embers, confetti, dust |
| others | `title` with 3D letters, `product` (bottle, box, phone, ball), `moon`, `fog`, `colour` for a studio wall, `close` (above 1 is closer), `sounds`, `seconds`, `wait` |

`at` is metres to the right, and metres away. A shot waits until its last line is over.

## When this is not enough

This kit makes stylised films with its own puppets. For realistic scenes, special models, cloth, smoke or a car, work in Blender itself, with a graphics card. These open projects are good guides. They are not included here, so download one only after the user agrees, read a script before you run it, and use the commit named here:

| Project | Use it for |
| --- | --- |
| [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills) at `04fbfe6` (MIT) | Almost any Blender task: 28 guides and 45 checked tools, from rigging and lip shapes to smoke and rendering |
| [mromidev/claude-blender-skills](https://github.com/mromidev/claude-blender-skills) at `567116b` (MIT) | Three realistic films step by step: a night drone flight, a forest road, a snowy car story |

The shots in a recipe can start such a film: open the scene with `scene3d.py`, save it as a `.blend` file, and continue there. Models from the web have their own licences, so check that the user may publish them.
