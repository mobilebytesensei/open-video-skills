---
name: results-to-next-episode
description: Reads the results of published videos (views, watched past three seconds, average watched, finished, shares) and says what to change in the next one. That can be the hook, the middle, the length, the ending, the title or the template. Use when the user shares analytics, asks "why did this flop", "what should I post next" or "how do I get more views".
license: MIT
metadata:
  author: mobilebytesensei
---

# Results to Next Episode

A few rows of numbers in, one change for the next video out. One, so that the next result teaches something.

## What to ask for

The results of the last five to twenty videos of the same channel, as a table, a file, screenshots or a connected account. Useful columns: title, views, length, percent who stayed past the first seconds, average percent watched, percent who saw the end, shares, days since posting. Ask for the scripts or first lines of the best and the weakest one. Take what they have: three columns are enough to begin.

## Workflow

1. **Compare the channel with itself.** Numbers of other channels say little. With files, save `results.csv` and run `python3 scripts/compare.py results.csv`. Add a column such as `hook`, `kind` or `template`: the script compares the groups, too.
2. **Find where people are lost.** Go from the top, and stop at the first weak place, because everything after it is weak for that reason:

   | Weak place | What it means | What to change |
   | --- | --- | --- |
   | It is hardly shown | The platform has not found its audience yet, or it is young | Title and first words, the same subject again. Wait three days before you judge |
   | Shown, but not opened (long videos) | Title and thumbnail | `thumbnail-and-cover`, `publish-kit` |
   | Many leave in the first 3 seconds | The first picture or the first line | `hook-engine`: its six viewers and three changes. For more ideas, `virality` and `viral-hooks` |
   | They stay, then leave in the middle | No new question, or a part that repeats | `hook-engine` for the question of each scene, `retention-story-scripting`: a turn every few seconds, cut the slowest third |
   | They leave just before the end | The end is announced, or comes too late | Cut the goodbye. End on the answer |
   | They see the end, but nobody shares | Nice, but not useful or moving | One line that people want to send to somebody. A stronger last line |

3. **Look at the best and the weakest video** side by side: first line, first picture, length, subject, feeling. Say what is different. Then say how sure you are. Two videos are a hint, and five of the same kind are a pattern.
4. **Decide one change** for the next video, and say what you expect: "The first line names what is lost. I expect more people to stay past three seconds, from 58 to about 65 percent." Everything else stays the same.
5. **Give the next three videos:** one more of what worked, one with the change, one small new try. For each: the title, the first line, the length, the template or skill.
6. **Write it down** in `results.md`: date, what was tried, what was expected, what happened. Read it first the next time. When three videos of the channel point the same way, add the pattern to the sheet in `../hook-engine/references/pattern-sheet.md` style, as `patterns.md` in the user's project.

## Be honest

- Views jump by chance. Never explain one good or bad video as if you knew the reason.
- If the numbers do not show it, say "I cannot see that from these numbers", and say which number would help.
- Do not promise views, followers or money.
- The weekday, the hour and the hashtags rarely explain a big difference. Look at the first three seconds first.
