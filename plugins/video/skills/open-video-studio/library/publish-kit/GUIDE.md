---
name: publish-kit
description: Writes everything that goes with a finished video, in the language of the video. That is a title, description, caption, first comment and hashtags for YouTube, Shorts, Instagram Reels, TikTok, Facebook, Threads and X. Use when a video is done and the user asks for a title, caption, description, hashtags, keywords, "what do I write under it" or help with posting.
license: MIT
metadata:
  author: mobilebytesensei
---

# Publish Kit

One finished film in, the words for every platform out. The words make a promise that the film keeps.

## What to ask for

The film, its script or its `film.json`. If the user did not say, ask in one message, with a suggestion for each:

- Where will it be posted? Suggest the platforms that fit its shape and length.
- What should people do after it? Watch the next part, write a comment, order, or nothing.

## Workflow

1. **Say the film in one sentence:** who wants what, and what is in the way. If you only have a topic, ask for the script. Never invent a detail, a number or a result.
2. **Write five titles** for YouTube, each from a different side: the question that the film answers, the strangest true detail, the moment before the turn, the person, and the plain search words. Recommend one, and say why in half a line.
   - The first 40 characters carry the meaning.
   - It opens the question of the film and never gives the answer. The question is the episode hook from [`hook-engine`](../hook-engine/GUIDE.md): take it from the script or `hooks.json`, and do not make up another one.
   - Say it aloud. If nobody would say it to a friend, write it again.
3. **Write the first line of the caption.** It is not the title again: it adds the reason to watch, or a second question. About 100 characters are seen before "more".
4. **Write one version for each platform.** Use `references/platform-limits.md`.
   - **YouTube Shorts and video:** a description of 2 to 4 lines with the words that people search for, then sources, then credits. Long videos get chapters with times: take them from `chapters` and `node render.mjs film.json --timing`.
   - **Instagram, TikTok, Facebook:** the first line, one more line, one question that people can answer in three words, then the hashtags.
   - **Threads and X:** one thought that is good without the video.
5. **Hashtags:** three to five. One for the subject, one for the kind of film, one for the audience or the language. No tag that has nothing to do with the film.
6. **First comment:** a question about the film, or the source. It is posted by the user.
7. **Check.** With files, save `kit.json` as `scripts/check_kit.py` describes it, and run `python3 scripts/check_kit.py kit.json`. Without files, count the letters of each title yourself and compare them with the limits.
8. **Hand it over** as one block for each platform, ready to copy. List what the user still has to do: facts to check, the AI label, the made-for-kids setting. `platform-rules-check` goes through those.

## In Hindi and other languages

- Write the title in the language in which people of that audience search. In India that is often a mix: "Black Hole के अंदर क्या है?". Offer both when you are not sure.
- YouTube counts the description in bytes, and a Hindi letter takes three. Keep it under about 1,600 letters.
- Hashtags can be in the script of the language. Use one or two of them, and one in English.

## Never

- An answer from `hooks.json` in a title, a caption or a comment.
- A title about something that is not in the film. A result, a price or a promise of health or money that the film does not prove.
- "You won't believe", "shocking", "gone wrong", or a row of emojis in place of a reason.
- Names of brands or people as hashtags when they are not in the film.
- Posting by yourself. The user posts, or says yes to the exact text and place first.
