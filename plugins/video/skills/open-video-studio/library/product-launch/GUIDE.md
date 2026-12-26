---
name: product-launch
description: Makes launch videos for a new product, app, drink, book, course, shop or version, from the true facts to the finished film with a voice. Has 60 templates in English and Hindi for teasers, reveals, demos, prices, founder letters, new versions and funny launches. Use when the user wants a product launch video, launch film, teaser, countdown, reveal, unboxing, app demo, feature announcement, crowdfunding video, Product Hunt video or a plan for launch week.
license: MIT
metadata:
  author: mobilebytesensei
---

# Product Launch

Something new in, launch films out: the teaser, the film of the day, and the ones that follow. Every film shows the real thing, says one true reason to want it, and ends on one button.

The pictures are drawn by [`scene-library`](../scene-library/GUIDE.md), free and on the user's computer. How to write one launch film is in [its launch page](../scene-library/type-skills/launch.md). Read that page before you write a line.

## Requirements

- For the plan and the script: nothing.
- For the film: Node, and Chromium or Playwright. The voices are downloaded once, about 130 MB.
- Useful, never required: a photo of the product with a clear background, screenshots, a logo, one colour.

## Workflow

1. **Fill the brief.** Use [`references/brief.md`](references/brief.md). Take what the user has said already, read their page or readme if they gave one, and ask for the rest in one message, with your guess beside each question. Mark what is missing as missing. **Never fill a gap with an invented fact.**
2. **Say it in one sentence:** "For [who], who [pain], [name] does [one job], so that [what changes]." Show it to the user. If they do not agree with it, no film will help.
3. **Choose the format.** Use [`references/formats.md`](references/formats.md). Recommend one template and name two others, each with half a line why. Look at the pictures of the three in `../scene-library/previews/`.
4. **Find the opening.** Take it from [`hook-engine`](../hook-engine/GUIDE.md), on the level of an episode. The first line is about the viewer, and the product or its shape is in the picture within five seconds. Light, sound and cuts come from [`film-craft`](../film-craft/GUIDE.md).
5. **Write the script** as the launch page says: 60 to 80 words for 20 to 35 seconds. Read it aloud once. Show it to the user with the list of claims, and mark each claim as given by the user, checked, or left out.
6. **Fill the template.** Write every field new, in a file. The keys and the sample of each are in `inputs` of the template in `templates.json`. A line that says the name is in two fields, before and after the name. Then put in the user's own things:

   ```bash
   cd ../scene-library
   node render.mjs --template launch-app-tour --words words.json \
     --picture 2=list.png@0.2 --picture 3=detail.png@0.7 --logo logo.png --accent "#2f8f4e" \
     --save film.json --sheet
   ```

   - **Screenshots:** one for each shot that shows the app, tall for a phone. `2=` is the shot. `@0.2` goes close to that height, 0 is the top and 1 the bottom. Give it always, because the text of a whole screen is too small on a phone. The part that the voice speaks about belongs in the upper half of the picture, above the captions. Without a screenshot of its own, an app shot repeats the one before it.
   - **The product:** one photo with a clear background is enough. It goes into every shot that shows it.
   - **The logo** stands in a corner, and large on the end card. **`--accent`** colours buttons, lights and prices.
   - `film.json` is the whole film. Change shots there, and take out a shot that does not fit the product: a true film of four shots is better than six with an invented one.
7. **Give it a voice.** One narrator for the whole film, with a feeling on every line. A maker who speaks for themselves is stronger than any narrator: offer to record it, and use `--speech`.

   ```bash
   node render.mjs film.json --lint              # what is wrong, and how to repair it
   node render.mjs film.json --sheet             # look at every shot
   node render.mjs film.json --voices --out launch.mp4
   ```

8. **Look and listen.** Watch it once without sound and once without the picture. Both must make sense.
9. **Cut the others from it.** The same film in `wide` for a website and `square` for a feed, a 6 to 10 second one from the first and the last shot, and a cover. Then plan the week with [`references/launch-week.md`](references/launch-week.md), and write the words around the film with [`publish-kit`](../publish-kit/GUIDE.md).

## Check before you deliver

- After five seconds, does a stranger know what it is and who it is for?
- Is there one goal, one button and one address, and do they work today?
- Is every number, price, date and quote in the brief, with who said it?
- Can the text on a drawn or real screen be read on a phone at arm's length?
- Does it still work without sound?
- Is the sample gone? No name, price or `.example` address of a template stays.
- Do drawn screens show only what the product can really do? If the design is not the real one, say "picture of the idea" on the screen.

## Rules

- Never invent a customer, a review, a star rating, an award, a waiting list, a number of users or an old price.
- A deadline or a small number is used only when it is real, and the film says what happens afterwards.
- Name another brand only when every line of the comparison can be proved and the user wants it. A comparison also says where the other one is better.
- No promise about health, money or exams.
- Real people, their faces, voices and quotes only with their permission.
- When somebody is paid to speak, or a voice or person is made by AI, tell the user to say so where the platform asks for it.
- Say honestly what a film can do: it gives a launch a better chance. It does not make a product good.
