# The first three seconds

Every video from this studio passes this page: a story, an explainer, a quiz, an advert, the news. Only prayers, lullabies and grief may open quietly.

The test: **does a stranger have a question in their head that they want answered, and could they almost guess the answer?**

## Why people stay

Dopamine is often called the pleasure chemical. Researchers describe it more as the chemical of *wanting*. What holds a viewer is the wait for an answer, not the answer. Here is what studies found, and what it means for a first line.

| Found | So |
| --- | --- |
| "Wanting" and "liking" are separate in the brain, and dopamine drives wanting [1] | Make them want an answer. A beautiful picture alone is only liked |
| While people waited for the answer to a question that they were curious about, reward areas were more active. When the answer came, they were not [2] | Open the question before you give anything |
| Curiosity was strongest when people were about half sure of the answer [3] | Give enough to form a guess. Hold back one part |
| In 8,977 headline tests, more detail helped the vague ones and hurt the detailed ones [4] | Neither fog nor summary |
| Answers that were better than expected were remembered better [5] | The end must beat the viewer's guess |
| Readers liked a story least when nothing was at stake. Without its ending, they hardly called it a story [6] | Put something at risk early, and always pay it off |
| In 46,605 TikTok openings, curiosity and urgency did better than instructions in most subjects. The best length depended on the subject [7] | There is no magic sentence. Test your own |

Be careful with this. The brain studies are small, with 19 people each in [2] and [3], used quiz questions, and measured blood flow, not dopamine itself. The headline tests are from one website that was known for such headlines, from 2013 to 2015. [7] is a preprint that was not reviewed. They point the same way, but **none of them proves that a video will be watched to the end, and nobody can promise that**.

## Write it

1. **Find the strangest true second.** Go through the finished story and mark the moment that makes no sense alone. It is seldom at the beginning.
2. **Write six lines, each from another side:** an impossible fact, a loss, a wrong belief, a secret, a clock, a line from the middle of a quarrel. For more ways in, use `HOOKS` in `scene-library/engine/hooks.js` or the formulas in `viral-hooks`, or the [pattern sheet](pattern-sheet.md) of the channel.
3. **Under each, write the viewer's question,** in the viewer's words. "Who was the thief?" is a question. "What is this about?" is not: cross that line out.
4. **Set the gap.** Name the person or thing, and hide one part.

   | Fog | Gap | Summary |
   | --- | --- | --- |
   | You will not believe what my father did. | Papa said the bicycle was stolen. Four years later I found the thief. | My father sold his bicycle to pay my fees. |
   | This changed everything about sleep. | Your brain takes out the rubbish at night. Skip one night, and look what stays. | Sleep helps the brain to remove waste. |

5. **Say it aloud.** At most 14 words, and the part that makes people wonder is heard within three seconds: people say two or three words in a second. If the line has two sentences, the first one is already strange, and the big words carry the rest. The strongest word comes last. In Hindi, it sounds like a friend who cannot wait to tell you.

## Build the three seconds

Three things happen at once, and each adds something:

- **Seen:** something moves in the first frame, before a word is understood. Not a logo, a title card or a slow fade.
- **Heard:** the line, with a strong feeling. No greeting, no name, no "in this video".
- **Read:** two to four big words for people without sound. They share no word with the line. Line: "Four years later I found the thief." Big words: "HE WAS AT HOME".

## The second line

The first line makes a promise. The next one to three sentences decide whether the viewer believes it. Write down what the first line promised, then what comes next, with its time. Everything between the two that does not serve the promise is a **dead stretch**: a greeting, a name, "it began years ago", an explanation, the first line again in other words. Cut it, or move it behind the first small answer.

Then choose one move:

| What the viewer thinks now | The move | After "Papa said the bicycle was stolen. Four years later I found the thief." |
| --- | --- | --- |
| "Prove it" | Show the thing | "This is the receipt. Look at the name." |
| "I know this one" | Turn the guess around | "It was nobody from our street. It was nobody I could be angry with." |
| "And then?" | One step closer | "He opened the door, and he was wearing Papa's shoes." |
| "Does it matter?" | Say the price | "Papa had walked eleven kilometres every day since then." |

It adds something new, has at most 20 words, is true to the film, and opens a bigger question. Its picture is another one than the first.

## Keep them after it

- **By ten seconds,** give a small answer that opens a bigger question. A hook without a second step only moves the exit.
- **Every four to six seconds,** something new: a turn, a place, a closer face.
- **Open the next question before you close the last one.**
- **In the last third,** the full answer. It beats the guess, and the clues were there.
- **The last line** gives the first one a new meaning, so people want to see it again.

## The check

A video does not go on to the voice until each answer is yes:

- [ ] A stranger knows at once who or what it is about.
- [ ] I can write down the question in their head, and it is not "what is this about?".
- [ ] They could make a guess, and it would be wrong or only half right.
- [ ] This line could not open a hundred other videos.
- [ ] It is true to the video. No fact is bigger than it is.
- [ ] It works without sound, and it works without the picture.
- [ ] The second line pays something back at once. No dead stretch comes before it.
- [ ] A small answer comes by ten seconds, and the full one always comes.
- [ ] At least 5 of 8 points from the [six viewers](viewers.md).

`hookFaults()` and `nextFaults()` in `scene-library/hook-rules.js` find what is plainly broken: a greeting, a line that is too long, big words that repeat it. They cannot hear whether a line is good. You can.

## Never

- A promise that the video does not keep. People leave, and do not come back.
- Made-up numbers, fake secrets, "doctors hate this", or fear without a way out.
- A real person's pain as bait.
- An answer kept back for "part 2" when the title promised it now.

## After posting

Only the audience can tell. Compare the share of people who stayed past the first seconds with your own earlier videos, change the opening and nothing else, and try again. `results-to-next-episode` does this with you.

## Sources

1. Berridge and Robinson, 2016, [Liking, Wanting and the Incentive-Sensitization Theory of Addiction](https://pmc.ncbi.nlm.nih.gov/articles/PMC5171207)
2. Gruber, Gelman and Ranganath, 2014, [States of Curiosity Modulate Hippocampus-Dependent Learning via the Dopaminergic Circuit](https://pmc.ncbi.nlm.nih.gov/articles/PMC4252494)
3. Kang and others, 2009, [The Wick in the Candle of Learning](https://www.cmu.edu/dietrich/sds/docs/loewenstein/WickCandleLearning.pdf)
4. Aubin Le Quéré and Matias, 2025, [When curiosity gaps backfire](https://pmc.ncbi.nlm.nih.gov/articles/PMC11704130/)
5. Marvin and Shohamy, 2016, [Curiosity and Reward](https://shohamylab.zuckermaninstitute.columbia.edu/sites/default/files/2017-02/Curiosity.pdf)
6. Brewer and Lichtenstein, 1981, read in [a summary by the University of Alberta](https://sites.ualberta.ca/~dmiall/694Empirical/Brewer_Lichtenstein_1981.htm)
7. Mishra, 2025, [The Science of the First Three Seconds](https://sciety.org/articles/activity/10.31235/osf.io/rj2mz_v1), read as a summary
