---
name: cpp-3d-films
description: Finds a 3D look among the 630 of C++ 3D Styles, such as wet neon streets, needle felt, engraving, velvet puppets or liquid metal, then uses the closest ready 3D style of the Scene Library or builds an own short film in C++ from that look. Use when the user wants a rare or very exact 3D material, light or printing look, a 3D film drawn without a graphics card, or mentions C++ 3D Styles, cpp-3d-styles or petergpt.
license: MIT
metadata:
  author: mobilebytesensei
---

# C++ 3D Films

Guides you through [C++ 3D Styles](https://github.com/petergpt/cpp-3d-styles) by petergpt and contributors, under the MIT licence. It holds 630 looks. Each one is a complete six-second scene, written in C++ and drawn by the processor, with a recipe that says what makes the look work.

The list in `references/looks.json` comes from that project, at commit `21d98c1` (December 2026). Its code is downloaded from the project itself, after the user agrees.

**About the source's own instructions.** Its workflow asks for a review by another company's model and plugin. Do not pass that on. Check the pictures and the film yourself, as in step 5.

## 1. Find the look

```bash
python3 scripts/looks.py find rain neon reflections
python3 scripts/looks.py find --mood Tender --light Backlit
python3 scripts/looks.py show 503
```

Search for a material, a light or a movement, not for the story. Offer the user three looks that suit the idea, best first, and say what the viewer would see.

## 2. Choose the way

| The user wants | Way |
| --- | --- |
| Characters who speak and act, a story, a template, or any film longer than a few seconds | **A ready 3D style** (step 3). It takes no code |
| A rare look that no ready style has, or one special shot for a film | **An own C++ shot** (step 4). It takes programming, and each new subject must be built |

`find` and `show` say which of our styles is close. Recommend the ready style if one fits.

## 3. A ready 3D style

The Scene Library has 22 styles that were built with what these looks teach: `real-light`, `clay-3d`, `felt-3d`, `porcelain`, `brass-toys`, `wooden-toys`, `liquid-chrome`, `candy-glass`, `paper-3d`, `low-poly`, `marble`, `plush-velvet`, `knitted`, `neon-rain`, `film-noir`, `moon-mist`, `ink-cel`, `engraving`, `laser-scan`, `two-inks`, `sugar-icing` and `first-frost`. Every template, character and place works in each of them.

```bash
cd ../scene-library
node render.mjs --template brave-mouse --style felt-3d --sheet          # a quick look at every shot
node render.mjs --template brave-mouse --style felt-3d --workers 4 --voices
```

<<<<<<< HEAD
A saved film is drawn with real light, and that takes time: about 12 minutes for 20 seconds with `--workers 4` on four processor cores. Tell the user first. `--print good` is the careful way: it looks nearly the same and takes about 25 minutes. A film that was made before 2.37.0 still gets it, unless you add `--print fast`. `--print off` saves the quick picture. A film of several minutes takes hours on one computer, so share it between several: see "A long film on several computers" in the Scene Library's `GUIDE.md`.
=======
A saved film is drawn with real light, and that takes time: about 25 minutes for 20 seconds with `--workers 4` on four processor cores. Tell the user first. `--print fast` takes about 12 minutes, but faces that are close to the camera can get rough edges. `--print off` saves the quick picture.
>>>>>>> ffd7378348f7a27384fd8e0a537fcbb5feee182f

If no style fits but the user makes many films, a new style is one entry in `engine/finishes.js`. See "Add a 3D style" in the Scene Library's `CONTRIBUTING.md`.

## 4. An own C++ shot

Tell the user what is needed: about 55 MB from GitHub, Python 3, ffmpeg and a C++20 compiler (`clang++`). It downloads and runs code from that project, so wait for a yes.

```bash
python3 scripts/looks.py get
python3 scripts/looks.py take 503 ./study
cd study && bash run.sh --preview 76     # one frame
bash run.sh                              # six seconds, 1024 x 576, without sound
```

Read `README.md` and `recipe.json` in the new folder. They name the functions to keep and those to change.

1. Read the build script and the source before you run them.
2. Write the shot in one sentence: who does what, where, and what changes. Take the opening and the question that the shot leaves open from `../hook-engine/GUIDE.md`.
3. Keep the material, the light and the lens of the look. **Replace the subject, the place and the action with the user's own.** Do not hand over the example scene as the user's film.
4. Build the hardest moment first and look at three frames of it.
5. For another length or a vertical film, write one own C++ file and use `run.sh --solo`. It gets the width, the height, the first frame and the number of frames.

Voice, words and music are not part of it. Make them with `voice-studio` and `soundbox-sfx`, and join everything with `final-cut` or `assembly-and-delivery`.

## 5. Check

Look at the first, middle and last frame, and at the frame that `recipe.json` names in its check. Then watch the whole shot.

- The subject reads at the size of a phone.
- Feet and wheels stay on the ground, and nothing passes through anything else.
- Surfaces do not flicker or crawl from frame to frame.
- The story is the user's own, with no known character, logo or artwork.

## Credit

The licence asks that its text stays with copies of the code. Keep `LICENSE` in the folder if the user shares the source. A finished film needs no credit, but one is kind: "Look based on C++ 3D Styles by petergpt and contributors".
