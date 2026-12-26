---
name: three-studio
description: Makes real 3D films in the browser with Three.js, with solid characters, places and props, real light and shadows, and 3D models written in code. Use for a 3D cartoon without Blender, for turning a film or a template into 3D, for a product or a hero as a 3D model, or for any question about Three.js in a video.
license: MIT
metadata:
  author: mobilebytesensei
---

# Three.js Studio

The Scene Library has a 3D stage. The style **Real 3D** (`"look": "real3d"`) plays any recipe on it: every template, character, place, prop and action. Voices, captions, framings and music stay the same. It needs no Blender, no models and no video AI.

| Wish | Way |
| --- | --- |
| A story, a lesson or an advert in 3D | [Make a film in Real 3D](#make-a-film-in-real-3d) |
| Your own product, toy or hero as a 3D model | [Bring your own model](#bring-your-own-model) |
| Puppets in clay, soft shadows like in a studio, 3D names | `3d-studio`, which uses Blender and takes longer |
| A web page, a game or something else in Three.js | [Which guide to read](#which-guide-to-read) |

## Make a film in Real 3D

Work in the folder `scene-library`. Take the opening, what the characters hide and the question of each shot from `../hook-engine/GUIDE.md`, the acting, camera and light from `../film-craft/GUIDE.md`, and follow the `GUIDE.md` of the Scene Library for the story and the recipe. Then:

```bash
node render.mjs --template lost-star --style real3d --sheet          # look at every shot first
node render.mjs --template lost-star --style real3d --out film.mp4   # then the film; --workers 4 is faster
node render.mjs film.json --sheet                                    # your own recipe, with "look": "real3d"
```

1. **Pick what 3D does well.** Depth, light and shadow. Use `sunset` or `night` with a `lamp`, a `diya` or a `campfire`. Put a prop at `front` and one at `back`, so the camera has something to pass.
2. **Move the camera.** `push-in`, `follow` and the pans show the depth. `hold` hides it.
3. **Come close.** Faces have real eyes, lids and brows. Use the framings `close` and `medium` for a feeling.
4. **Look at the sheet.** Nobody is cut off, nobody stands inside a prop, hands hold the right thing, and words are easy to read.
5. **Say how long it takes.** A computer without a graphics card needs about half a second to one second for each picture of a tall film in full size, and a film has 30 pictures a second. In a browser with a graphics card it plays at once.

How each part becomes solid:

| Part | In Real 3D |
| --- | --- |
| People and animals | A built body with joints, from the same description as the flat drawing: hair, hat, clothes, glasses, ears, tail. Your own characters too |
| The family of Sheru Bhai: small, tall and wild | Full models with the faces, sizes and clothes of the drawings. A film whose `made.release` is older than 2.36.0 keeps the blown-up bodies it was made with |
| Things with a face, characters from packs | Their own drawing, blown up like a cushion on every frame, so that the face and the acting stay |
| Props | Their own drawing, blown up. Lamps and fires give light |
| Trees | Built trees: round, pine and palm |
| Places | Painted layers at their real distance, on a floor that takes shadows |
| Explainers, charts, words | Flat, as before |

Without WebGL the film is drawn flat with soft shapes, and it still plays.

## Bring your own model

A character or a prop of a pack can bring its own body: `solid(kit)`. Everything else stays: the recipe, the voice, the acting, the camera. `example/` is a pack with a prop and a character, and a film that uses both. Copy it.

```bash
node render.mjs ../three-studio/example/film.json --pack ../three-studio/example --sheet
```

- **A prop:** `solid(kit)` returns a group that stands on y 0. A chair is about 170 units high.
- **A character:** `solid(kit)` returns `{ root, set(pose, flip), head, hands }`. It stands on y 0, looks to +z, and a person is about 285 high. `set` gets the pose on every frame: `open` (mouth, 0 to 1), `smile`, `lid` (1 is shut), `look` ([x, y]), `left` and `right` (hands, -1 to 1), `step` (a walk, 0 to 1), `glad`, `brow`, `time`. `hands` are two groups, left and right on the screen: a prop that is held appears there.
- **`kit`** has `T` (Three.js), `mat(colour, part)`, `ball`, `block` (a box with soft edges), `turned` (a round shape from a side line), `tube`, `cone`, `dome`, `mesh`, `group` and `sheet` (a drawing as a texture).
- **`part`** says what a material is: `skin`, `fur`, `hair`, `cloth`, `eye`, `mouth`, `metal`, `glass`, `wood`, `leaf`, `prop` or `light`. It sets how shiny it is, and other styles use it.
- **Keep `draw` too.** It is the flat drawing for every other style.
- **Only the time.** No `Math.random`, no `Date`, no clock and no memory of the frame before. A film is saved by several browsers at once, and each must draw the same picture. `hash(n)` gives a fixed "random" number.
- Build once in `solid`, and only move things in `set`. New shapes on every frame are slow.

`T` is a cut-down copy of Three.js 0.188.0 with the shapes and materials that the stage needs. A model file (glTF) or another shader needs the whole package: `npm install three`, and your own page.

**Your own page as a film:** draw one frame for a given time with `renderer.render`, never with `requestAnimationFrame`. Set `preserveDrawingBuffer: true`. Step the time by 1/30, take the canvas as a picture each time, and join the pictures with ffmpeg. `browser.mjs` in the Scene Library opens a hidden browser for this.

## Which guide to read

`references/threejs/` holds eleven guides for Three.js r188 by CloudAI-X (MIT). They are long, so open only what you need:

| Question | Guide |
| --- | --- |
| Scene, camera, renderer, sizes | `fundamentals.md` |
| Shapes, points, many copies of one thing | `geometry.md` |
| Colour, shine, glass, cloth | `materials.md` |
| Lamps, shadows, light from a picture | `lighting.md` |
| Pictures on a surface, sharpness, colour space | `textures.md` |
| Bones, clips, blending two movements | `animation.md` |
| Your own GLSL or TSL | `shaders.md` |
| Glow, depth of field, outlines | `postprocessing.md` |
| glTF, fonts, light files | `loaders.md` |
| Making a model file small | `asset-pipeline.md` |
| Too slow, memory that grows | `performance.md` |

Where a guide moves things by a clock, use the time of the film instead. The project has more guides, for games, headsets, React and export: [threejs-skills](https://github.com/cloudai-x/threejs-skills). They are not included, because a film does not need them.

What matters most for a film:

- A colour picture needs `texture.colorSpace = SRGBColorSpace`. Without it, colours look pale.
- A lamp from far away needs an intensity of about 3 for white to look white.
- Keep the number of lamps the same during a film. A new lamp builds every material again and stops the picture for a moment.
- Black lines on lit surfaces are shadow acne. Raise `shadow.normalBias` a little before `shadow.bias`.
- Free what you no longer show: `dispose()` for shapes, materials and textures.

## Rights

Build your own shapes. A model from the web has its own licence, so check that the user may publish it, and name its maker. Do not rebuild a known character, a logo or a real person.
