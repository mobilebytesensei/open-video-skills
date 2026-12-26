---
name: localise-a-film
description: Brings a finished film into another language with the same timing, and with jokes, names, numbers and customs that work for the new audience. Use when the user wants a video in another language, a Hindi, Tamil, Spanish or English version, a dub, translated captions, or one channel in several languages.
license: MIT
metadata:
  author: mobilebytesensei
---

# Localise a Film

The new version should feel as if it was written in that language. The story, the shots and the timing stay. The words are written again.

## What to ask for

The script or `film.json`, the new language, the country or region, and whether the voice is new or only the captions. If the user named a language and no region, choose the biggest one and say so.

## Workflow

For a film of the Scene Library, such as a `film.json`, the shots, the acting and the camera stay in the file, and only the words are new. An app does this with one small question: `inLanguage()` in `../scene-library/HOST.md`. The steps below say what good words are, for you and for the check afterwards.

1. **Understand before you translate.** For each line note in a few words what it does: a joke, a threat, a clue, a fact, love. Mark what cannot be carried over: wordplay, rhymes, idioms, food, festivals, school systems, money, units, gestures.
2. **Make a small list of names and terms** that stay the same in every line: names, places, titles, the word for the main thing. Write each name as people of that language write it, and add how it is said if a voice could get it wrong.
3. **Write each line again** in the new language, from what it does and not from its words.
   - **Length:** the new line fits the time of the old one. Read it aloud. Hindi, Spanish and German usually need more time than English: say less, and do not speak faster. If a line is over the time by more than a tenth, cut a thought.
   - **A joke** becomes another joke that does the same work in the same place.
   - **How people address each other:** tu, tum or aap; tú or usted. Decide it once for each pair, and keep it.
   - **Spoken language,** not the language of a newspaper. Keep English words that people really use.
   - **Mark the stressed word** again. It is often another one.
   - **Numbers, money, dates and units** in the form of the region. Convert a price only when the point is the size and not the price. Keep the sums right.
   - **The first two lines** are not translated. Keep the question that they open, and write them new with `../hook-engine/references/first-three-seconds.md`. The clues and the answer must still fit it.
4. **The words in the picture:** titles, signs, lists, labels, the thumbnail. They need their own, shorter version. Check that they fit.
5. **Check the culture.** A gesture, a colour, an animal, a god or a joke about a region can mean something else there. Tell the user about each one that you changed.
6. **Put it back.** In a film of the Scene Library: change `language`, `caption`, `talk`, `elements`, `scene.options` and `title`. Leave ids, places, actions and colours. Use a font of that script, or `"font": "auto"`. Then run `node render.mjs film.json --lint`, and `--timing` for both versions: a shot that got more than 20 percent longer needs shorter words. Choose a voice of the language with `voice-studio`.
7. **Check it backwards.** Translate your new lines back in a plain way, and compare what they do with the first list. Read the new version without looking at the old one: does any line sound translated?

Deliver a table with the old line, the new line and a note where something changed on purpose, then the finished file. Then write the title and caption in the new language with `publish-kit`, from the start and not as a translation.

## Be honest

If you are not strong in the language or the dialect, say so, and ask for a native speaker to read it before it is published. Always suggest this for prayers, poems, medicine and law.

## Never

- Somebody else's film without their permission.
- A real person's voice copied into another language without their consent.
- Facts changed to please an audience.
- Verses of a holy text in your own translation without saying so. Use a known translation that may be used, and name it.
