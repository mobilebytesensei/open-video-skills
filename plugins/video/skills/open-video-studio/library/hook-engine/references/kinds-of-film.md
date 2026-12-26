# Launch films, sacred stories and long films

Made by `build.mjs` from `scene-library/hook-rules.js` and `watch.js`. Do not edit it by hand.

## A product launch or an advert

For the types `launch`, `product-launch`, `product`. The viewer does not care about the product yet. They care about their own day, so the first line is about that, and the name comes after somebody wants the thing. The question is: could that be over?

| Way in | Weak | Strong | Hindi | On the screen |
| --- | --- | --- | --- | --- |
| **The trouble as it looks today, before the product has a name** (`old-way`) | Managing your bills is hard. | Nine tabs. Three passwords. One bill. | नौ टैब। तीन पासवर्ड। एक बिल। | `freeze` |
| **The thing does its work in the first picture, and nobody says what it is** (`at-work`) | Our app writes reports for you. | Nobody touched the keyboard. The report is ready. | किसी ने कीबोर्ड छुआ नहीं। रिपोर्ट तैयार है। | `zoom` |
| **A small cost of every day, counted. The number comes from the maker** (`counted`) | Save time every day. | You wrote the same address again today. Why? | वही पता आज फिर लिखा। क्यों? | `countdown` |
| **Something that belongs there is not there, and that is the idea** (`missing`) | A kettle with a modern design. | This kettle has no button. Look again. | इस केतली में बटन नहीं है। फिर से देखिए। | `spotlight` |
| **One person, one exact moment, and what they could not do before** (`one-evening`) | Perfect for small shops. | It is eleven at night. Her shop is closed, and it still answers. | रात के ग्यारह बजे हैं। दुकान बंद है, फिर भी जवाब दे रही है। | `spotlight` |
| **What the makers refused to accept, when it is true** (`thrown-away`) | Made with passion and care. | Eleven of these went into the bin. This one closed. | ग्यारह फेंक दिए। यह वाला बंद हुआ। | `fall` |

- Show the thing in the first third. The name is said when somebody already wants it, and once more at the end.
- Every claim, price, number and date comes from the maker. What is missing stays out.
- One action at the end, once.
- **Never:** "Introducing ...", "revolutionary", "the best in the world", an offer that is not real, a customer who does not exist, or another brand put down.

The examples show the shape. Use the facts of your own film.

## A story that is holy to people

For the types `devotional`, `scripture`. The people who watch know the end and love it. So the question is never whether, but how it felt, and what it asks of me. A film like this may open quietly. A human moment holds people better than thunder.

| Way in | Weak | Strong | Hindi | On the screen |
| --- | --- | --- | --- | --- |
| **Somebody great in a small human moment** (`human-moment`) | Arjuna was a mighty warrior. | The greatest archer of his time puts his bow down. | अपने समय का सबसे बड़ा धनुर्धर धनुष नीचे रख देता है। | `none` |
| **The question that somebody in the story asks, in simple words** (`their-question`) | Today we learn about duty. | "These are my teachers. How can I fight them?" | "ये मेरे गुरु हैं। इनसे कैसे लड़ूँ?" | `none` |
| **A promise, and what it will cost** (`given-word`) | The king loved his son very much. | The king gave his word long ago. Today it takes his son from him. | राजा ने कभी एक वचन दिया था। आज वही वचन बेटे को दूर ले जाएगा। | `none` |
| **The moment before, when nobody moves** (`stillness`) | A great war began. | Two armies stand ready. Between them, one chariot stops. | दो सेनाएँ तैयार खड़ी हैं। बीच में एक रथ रुकता है। | `spotlight` |
| **The same question in the viewer's own day** (`your-day`) | This verse will change your life. | You did your best, and it still went wrong. Someone asked about that long ago. | पूरी मेहनत की, फिर भी हार मिली। यही सवाल बहुत पहले किसी ने पूछा था। | `none` |
| **One line of the verse, exact and with its place, then one plain question** (`verse-first`) | A powerful mantra you must hear. | Gita, chapter 2, verse 47. Why does it speak of work, and not of the prize? | गीता, अध्याय 2, श्लोक 47। इसमें काम की बात है, फल की क्यों नहीं? | `none` |

- Say which text it comes from, or "it is told". Traditions differ.
- Holy persons speak little, and only what the text gives them. What you add belongs to ordinary people or to the narrator.
- Big words on the screen are calm: a name, a place, one word of the verse.
- **Never:** Bait ("the dark truth about ...", "nobody told you"), a reward or a threat for sharing, a prayer as medicine or as a way to get rich, one faith against another, or street jokes about what is holy.

The examples show the shape. Use the facts of your own film.

## Long films

A film over 2.5 minutes has chapters, and each chapter has a question of its own. See the level Chapter in [levels.md](levels.md). What each one can be for:

| Job | What happens | It leaves open |
| --- | --- | --- |
| Opening | Opens the question of the whole film with its strangest second. Gives a first small answer within half a minute | a bigger question than the first line |
| First try | Somebody does the obvious thing. It works a little, and costs something | whether the price is too high |
| Clue | Answers a small question. The answer does not fit what everybody believed | who is wrong |
| A person | Slower. What somebody hides shows its first crack, in something that they do | what they are afraid of |
| Turn | The middle. What the film seemed to be about was only half of it | the first question again, with a new meaning |
| Against | The other side gets its best argument or its strongest moment | whether the viewer still believes the same |
| Rest | One quiet place and few words. Something small from the first chapter comes back, changed | why it came back |
| Price | The lowest moment. Something is lost, or somebody has to choose | whether it was worth it |
| Answer | Answers the first line, better than the viewer's guess. Then it stops soon | Nothing, or the question of the next film |

### Example: fifteen minutes

| Chapter | Time | Job |
| --- | --- | --- |
| 1 | 0:00 to 1:24 | Opening |
| 2 | 1:24 to 3:24 | First try |
| 3 | 3:24 to 5:24 | Clue |
| 4 | 5:24 to 7:24 | Turn |
| 5 | 7:24 to 9:24 | A person |
| 6 | 9:24 to 11:24 | Against |
| 7 | 11:24 to 13:24 | Price |
| 8 | 13:24 to 15:00 | Answer |

Something new comes at least every 20 seconds in the first minute, and every 45 later. These numbers are a judgement, not a law. A quiet picture may stay longer when it is meant.

```bash
node scripts/hooks.mjs plan 1200                    # the chapters of a film of 20 minutes
node scripts/hooks.mjs watch film.json --kind launch  # where nothing new happens, and lines that this kind must not say
```
