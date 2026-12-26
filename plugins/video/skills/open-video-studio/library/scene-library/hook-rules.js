// The one home of our hook rules: what a hook is on each level, from a whole universe down to one shot, and the words about it that every question to the model uses.
// director.js, writer.js and story.js take their hook rules from here, and hook-engine/references/levels.md is made from LEVELS and SHOTS by build.mjs. Do not write hook rules anywhere else.
// The kinds of first line with their examples are in engine/hooks.js. Ideas that came from Hook Master by Liam Johnston (MIT) are named in hook-engine/GUIDE.md.
import { plain, scoreLine } from "./engine/draw.js";

const wordsOf = (v) => plain(String(v ?? "")).toLowerCase().match(/[\p{L}\p{M}\p{N}'’]+/gu) || [];

/**
 * A hook is a question that the viewer carries, and not only a first line. Big questions live long and small ones live for seconds, and each small one feeds a bigger one.
 * asks: the kind of question. lives: how long it stays open. find: where to look for it. ways: ways to open it. weak and strong: the same idea twice. test: what must be true. never: how it is spoiled.
 */
export const LEVELS = [
  { id: "universe", label: "Universe", asks: "What is wrong in this world?", lives: "Until the very last film. Each series brings one part of the answer", find: "The rule that everybody in this world follows, and nobody explains", ways: ["A rule with a reason that people have forgotten", "Something that is missing, and nobody speaks of it", "A place where nobody goes", "A price that everybody pays, for something good"], weak: "A magic village full of friendly people.", strong: "In this village every house has one chair too many. Nobody sits on it.", test: "You could tell ten different stories in it, and each would touch the same question.", never: "A long explanation of the world. Show the rule at work, and let somebody break it." },
  { id: "channel", label: "Channel", asks: "Why must I come back?", lives: "For ever. Each film pays a little", find: "What the viewer gets every time and nowhere else, said as one sentence with a doubt in it", ways: ["The same promise with a new danger each time", "One person who is always wrong in the same way, until the day they are not", "A count that goes on from film to film", "A small thing at the end that people wait for"], weak: "Funny animal stories every day.", strong: "Every evening somebody brings a broken thing to this shop, and lies about how it broke.", test: "After two films a viewer can say what the third will give, and not how.", never: "\"Follow for more\". The reason to come back is in the film, not in a request." },
  { id: "series", label: "Series", asks: "What is the big secret?", lives: "Until the last episode. It gets bigger or changes its meaning in every one", find: "The one fact that would change what the first episode meant", ways: ["Somebody innocent is blamed, and only the viewer knows", "Two people look for the same thing for opposite reasons", "A clock that runs through all episodes", "The helper has a reason to hide something"], weak: "Will they find the treasure?", strong: "The map to the treasure is in his dead father's writing. The ink is still wet.", test: "You know the answer now, before episode 1 is written. Three clues to it can already be shown.", never: "A secret that nobody has thought out yet. Viewers feel it, and the end cannot repair it." },
  { id: "character", label: "Character", asks: "What do they hide, and what do they want?", lives: "Over several episodes, one small crack at a time", find: "The place where what they say and what they do are different", ways: ["A habit with no reason given", "A small thing that they never let anybody touch", "Brave about everything, except one ordinary thing", "They help, and do not want to be thanked or asked", "They want one thing aloud, and the opposite in secret"], weak: "Meera is kind, and she repairs clocks.", strong: "Meera repairs every clock in town. Her own watch has stopped, and nobody may touch it.", test: "It is seen in something that they do, and a viewer could make a first guess.", never: "Somebody who explains their own secret, or a sad past told all at once." },
  { id: "episode", label: "Episode", asks: "What happened here?", lives: "From the first three seconds to the end of the film. The end answers it, and leaves a new one if there is a next film", find: "The strangest true second of the story, which is seldom its beginning", ways: ["A strange habit, with no reason given", "A small number that hurts", "A rule, and somebody who breaks it", "A choice that looks foolish", "Somebody is late, and there is danger", "A line from the middle of a quarrel"], weak: "Today I will tell you about my father's bicycle.", strong: "Papa said the bicycle was stolen. Four years later I found the thief.", test: "A stranger who has seen no other film understands the question, and can almost guess the answer.", never: "An answer that is kept back for part 2 when this film promised it." },
  { id: "chapter", label: "Chapter", asks: "What does this part find out, and what does it cost?", lives: "One part of a long film, one to three minutes. Its last seconds open the next part", find: "The one thing that is different when this part is over", ways: ["The answer of the last part turns out to be only half of it", "Somebody new who wants the opposite", "The plan works, and that is the problem", "The film stops at a small thing from its first minute, which now means something else", "The viewer learns it before the person in the film does"], weak: "Chapter 2: More about the river.", strong: "The river has a name on every map. On the oldest one, somebody has scratched it out.", test: "Its last line makes a viewer want the next part, and its first line makes sense to somebody who looked away for a minute.", never: "A summary of what was just shown, or a part that could be left out and nobody would miss it." },
  { id: "scene", label: "Scene", asks: "What will go wrong now?", lives: "Until the next scene, which answers it with a bigger question", find: "What one person in the scene knows, and another does not", ways: ["The viewer knows, and the character does not", "A plan, said aloud, that cannot work", "Somebody stops in the middle of a sentence", "A door, a phone or a letter, and nobody dares", "The one who wins this scene loses something for it"], weak: "They talk about the plan and leave.", strong: "\"Nobody has seen us,\" he says. Behind him, a curtain moves.", test: "If the film stopped after this scene, somebody would complain.", never: "A scene that ends when everything is calm and said." },
  { id: "camera", label: "Camera, light and sound", asks: "What is just outside the picture?", lives: "One shot. The next one shows it", find: "What the picture could show, and does not show yet", ways: [], weak: "A wide picture that shows everybody and everything at once.", strong: "First her face, as she stops smiling. Then what she saw.", test: "Without the words, a viewer still wants the next picture.", never: "A trick in every shot. A quiet picture before it makes it work." },
];

/** Ways to shoot a question. make: how to do it with the fields of a recipe. */
export const SHOTS = [
  { id: "face-first", label: "The face before the thing", how: "Show the face of the one who sees it, and what it is only in the next shot", make: "framing close and a strong face, the thing in the next shot" },
  { id: "part-only", label: "Only a part", how: "A hand, a shadow or the edge of the thing. The rest stays out of the picture", make: "framing extreme or over, focus on the prop, light night or spooky" },
  { id: "sound-first", label: "The sound before the picture", how: "It is heard before it is seen, and somebody turns the head", make: "one sound such as knock, step, creak or bell, look left or right, then a cut" },
  { id: "wrong-detail", label: "One thing is wrong", how: "An ordinary wide picture with one thing that does not belong. Nobody speaks about it", make: "framing wide, camera hold, the prop at the back" },
  { id: "look-away", label: "A look out of the picture", how: "Somebody stops talking and looks at something that we cannot see", make: "look left or right on the last line, framing medium, then a cut" },
  { id: "creep-in", label: "Closer without a sound", how: "The camera comes slowly closer to somebody who has not noticed yet", make: "camera push-in, framing medium, no sound" },
  { id: "pull-out", label: "Not what you thought", how: "Begin close, and move out until the picture means something else", make: "camera pull-back, framing close, a cut to wide" },
  { id: "thing-returns", label: "The same thing, changed", how: "An object from earlier, in the same place and the same framing, but not as it was", make: "the same prop and framing as before, with another level, light or place" },
  { id: "empty-place", label: "The empty place", how: "The place where somebody always was, without them", make: "the same place and camera as before, that person not in cast" },
  { id: "light-turns", label: "The light knows first", how: "The light changes before anything happens, and nobody reacts yet", make: "the same place in another light, camera hold" },
  { id: "stay", label: "One second too long", how: "After the strong line nobody moves and nothing cuts", make: "camera hold, one second more than the line needs, the listener's face" },
  { id: "plain", label: "Plain", how: "Show it simply. For answers, for tender moments and for rest between two questions", make: "framing auto, camera hold or scene" },
];
const shotLines = (list = SHOTS) => list.map((s) => `${s.id}: ${s.how} (${s.make})`).join("\n");
export const shotsText = (ids) => shotLines(SHOTS.filter((s) => ids.includes(s.id)));

/** The scenes and the people, for the question that completes a story. */
export const SCENE_RULES = `The first line opens one question. Every scene has to hand the viewer to the next one.
- asks: at the end of each beat, the exact question in the viewer's head, in the viewer's words. "Who has the key?" is a question. "What happens next?" is not. Each beat answers the question before it, and opens a bigger or a different one. The beat that answers the first line leaves asks empty. After it comes at most one short beat, only when something stays open for a next film.
- shot: how the picture keeps the question open, from WAYS TO SHOOT. Choose what suits the moment, and not the same one twice in a row. An answer or a tender moment is plain.
- hides: what each person keeps back from the others, or from themselves. shows: the small thing that they do and that gives it away. Nobody explains their own secret. In a true story take both only from what was told, and leave them empty when you do not know.
- opens: questions that stay open after this film, only when it is part of a series or the teller wants more films. Each has its answer now, before anybody films it. The question of the first line is never one of them.
- closes: the ids of the questions from earlier films that this one answers. Empty when there are none.`;

/** The scenes and the camera, for the question that directs a whole film. */
export const CAMERA_RULES = `- EVERY SHOT LEAVES SOMETHING OPEN until the next one shows it. Know what the viewer wants to see now, and give it one shot later. Ways to do it:
${shotLines(SHOTS.filter((s) => s.id !== "plain")).split("\n").map((l) => `  ${l}`).join("\n")}
  Use three or four in a film, never the same one twice in a row, with plain shots between them. The answer itself is shown plainly.
- PEOPLE HOOK TOO. Whoever carries the film keeps something back, and one small thing that they do gives it away. Show that thing early, and do not explain it.`;

/** The opening, for the question that directs a whole film. */
export const OPENING_FILM = `- HOOK. The first three seconds decide everything. A viewer must think: I have to know what happens next. Work like this:
  1. In drafts, write six first lines for this idea, each from a different kind of hook. Start from the strangest true thing in the story, not from its beginning.
  2. Throw out every line that could happen to anyone on an ordinary day. "You are five minutes late" is weak, because everybody is late sometimes. "Tomorrow's newspaper says I die at 9:14. It is 9:09" is strong: it is impossible, exact, and has a price.
  3. Keep the line that has the most of these: something impossible or forbidden, something to lose, one exact detail, and a question that nobody can answer yet. It must be clear at once what it is about. At most 14 words, said by someone, with a strong feeling.
  4. Build the first shot from three things at once: open.event, something that happens on the screen before a word is understood; the spoken line; and open.words, two to five big words that a person without sound can read. The words sharpen the line and never repeat it.
  5. open.event suits the line. peek plays shot number open.shot first for a moment and rewinds, so use it when a later shot is shocking to see, and make that shot worth it. Otherwise open.shot is 0.
  6. The first line is a promise. The end keeps it, with an answer that is better than the viewer's guess. Never open with something that the film does not show or explain.
  The second line already begins to pay back the promise of the first, with a proof, a step or a picture of the result. Facts keep their true size: an average is not one case.
  Every kind of film gets this opening: an explainer, a quiz, news and a comparison too. A chart that quietly appears is not an opening. open.event is "none" and hook is "none" only for prayers, lullabies and grief.
  An explainer opens with what the viewer loses, gets wrong or never saw, and says "you" where it is true. Not "What happens when you pay by phone", but "The money left your phone. The shop does not have it yet. So where is it?"
  In Hindi, write the line as a person would say it aloud to a friend, short and with the verb early, never as a translation.`;

/** Other first lines for a script that is already written. */
export const OPENING_SCRIPT = `The first three seconds decide whether a viewer stays. A strong first line is impossible or forbidden, has something to lose, one exact detail, and a question that nobody can answer yet. At most 14 words, easy to say aloud. It must be true to the script and never promise what the script does not show.`;
/** The opening, for the question that writes the words of any kind of film. */
export const OPENING_WORDS = `- The first three seconds decide. A stranger must think: I have to know what happens next. A first line is exact, strange or costly, and at most 16 words. It is a promise, and the end keeps it.
- Every kind of film needs this, an explainer, a quiz and the news too. Do not name the subject first. Start with what the viewer loses, gets wrong, was never told, or cannot explain. Weak: "What happens when you pay by phone". Strong: "The money left your phone. The shop does not have it yet. So *where* is it?" Weak: "The five highest mountains". Strong: "The highest mountain is not the most *dangerous*. Number two is worse." It must be true.
- Write six first lines, each from another side: a loss, a mistake that everybody makes, an impossible fact, a secret, a danger, a question with no answer yet. Drop each one that could open a hundred other films. Use the strongest.
- Under every strong opening is a contrast: what the viewer believes now, and what this film shows. Find it first. Then choose the way in that fits: what will soon change for the viewer; a test and its surprising result; how to get something without the part they hate; why it happens, and it is not the usual guess; a habit that is wrong, and what works.
- People stay for an answer that they can almost guess. Name the thing, so that they can guess, and hold back one part of it. Fog fails: "You will not believe this". So does a summary: "How a watch paid for my fees". Between them: "My father stopped wearing his watch the day I got into college."
- For each of the six, ask what a viewer now wants to know, in the viewer's words. If the answer is only "what is this about?", write another line.
- Read the first line as a tired stranger who hears it once. It fails if the subject comes late, if it can mean two things, if it is about the maker and not the viewer, or if it only says what everybody expects.
- The very next line starts to pay the promise back, with a proof, a step or a picture of the result. No greeting, no history, no "before we start" in between. Each small answer opens the next question. The full answer comes in the last third, and it always comes: a film that keeps it back feels like a trick.
- A fact stays its true size: an average is not one case, "many" is not "all", and a number that nobody gave you is not in the film.
- The big words at the start are two to four words that make somebody without sound stop. They add to the first line and share no word with it: "WHERE IS IT?", "DO NOT OPEN IT".
- In Hindi, the first line sounds like a friend who cannot wait to tell you. "आपका AC ठंड *बनाता ही नहीं*।" Not "AC कैसे काम करता है".`;

/** The opening, for the question that completes a story. */
export const OPENING_STORY = `People stay for an answer that they can almost guess. So a first line gives enough to form a guess, and holds back one thing. Too little is fog: "You will not believe what happened". Too much is a summary: "How my father sold his watch for my fees".
- Look for the opening in the strangest true second of the story, which is seldom its beginning.
- Write six first lines, each from another side: an impossible fact, a loss, a wrong belief, a secret, a clock, a line that somebody says in the middle of it. At most 14 words, and people say two or three words in a second, so the strange part comes in the first eight. The person, thing or place is named, so that a stranger knows at once what it is about.
- For each, write the question that it puts into the viewer's head, in the viewer's words. If you cannot, or if the question is only "what is this about?", the line fails. Write another.
- big: two to four words for people without sound. They add to the line and share no word with it.
- event: what happens on the screen before a word is understood.
- Choose the strongest as best. It must be true to the story, and the end must answer it.
- next: the line that is said straight after, at most 20 words. It gives a small answer or a proof, and opens a bigger question. People leave here when they meet a greeting, a name, what happened years before, an explanation, or the first line in other words. Go straight on: what was found, what was said, what it cost.
- answer: how the end answers this line. If the end does not, the line is a trick. Write another.
- Then feed the question. A small answer comes within the first ten seconds and opens a bigger question. The full answer comes in the last third, and it always comes.`;

/** A greeting or a warm-up. The list in engine/hooks.js also catches the beginning of a longer word, such as "His" and "Hidden", so those are let through here. */
const LONGER_WORD = /^\W*(hi|hey|hello|hola|welcome|today (we|i))(?=[\p{L}\p{M}])/iu;
const greets = (line) => !scoreLine(line).checks[1].ok && !LONGER_WORD.test(plain(String(line)));

/**
 * Films that need more than the general rules, because a wrong line does harm there: somebody pays money for it, or prays with it.
 * kinds: the types of film that it is for. ways: how such a film opens, with a weak and a strong line, the same in Hindi, and what may happen on the screen. never: what the check below looks for, and what only a person can see.
 */
export const KIND_HOOKS = [
  { id: "launch", label: "A product launch or an advert", kinds: ["launch", "product-launch", "product"], about: "The viewer does not care about the product yet. They care about their own day, so the first line is about that, and the name comes after somebody wants the thing. The question is: could that be over?",
    ways: [
      { id: "old-way", how: "The trouble as it looks today, before the product has a name", weak: "Managing your bills is hard.", strong: "Nine tabs. Three passwords. One bill.", hi: "नौ टैब। तीन पासवर्ड। एक बिल।", event: "freeze" },
      { id: "at-work", how: "The thing does its work in the first picture, and nobody says what it is", weak: "Our app writes reports for you.", strong: "Nobody touched the keyboard. The report is ready.", hi: "किसी ने कीबोर्ड छुआ नहीं। रिपोर्ट तैयार है।", event: "zoom" },
      { id: "counted", how: "A small cost of every day, counted. The number comes from the maker", weak: "Save time every day.", strong: "You wrote the same address again today. Why?", hi: "वही पता आज फिर लिखा। क्यों?", event: "countdown" },
      { id: "missing", how: "Something that belongs there is not there, and that is the idea", weak: "A kettle with a modern design.", strong: "This kettle has no button. Look again.", hi: "इस केतली में बटन नहीं है। फिर से देखिए।", event: "spotlight" },
      { id: "one-evening", how: "One person, one exact moment, and what they could not do before", weak: "Perfect for small shops.", strong: "It is eleven at night. Her shop is closed, and it still answers.", hi: "रात के ग्यारह बजे हैं। दुकान बंद है, फिर भी जवाब दे रही है।", event: "spotlight" },
      { id: "thrown-away", how: "What the makers refused to accept, when it is true", weak: "Made with passion and care.", strong: "Eleven of these went into the bin. This one closed.", hi: "ग्यारह फेंक दिए। यह वाला बंद हुआ।", event: "fall" }],
    rules: ["Show the thing in the first third. The name is said when somebody already wants it, and once more at the end.", "Every claim, price, number and date comes from the maker. What is missing stays out.", "One action at the end, once."],
    never: "\"Introducing ...\", \"revolutionary\", \"the best in the world\", an offer that is not real, a customer who does not exist, or another brand put down." },
  { id: "sacred", label: "A story that is holy to people", kinds: ["devotional", "scripture"], about: "The people who watch know the end and love it. So the question is never whether, but how it felt, and what it asks of me. A film like this may open quietly. A human moment holds people better than thunder.",
    ways: [
      { id: "human-moment", how: "Somebody great in a small human moment", weak: "Arjuna was a mighty warrior.", strong: "The greatest archer of his time puts his bow down.", hi: "अपने समय का सबसे बड़ा धनुर्धर धनुष नीचे रख देता है।", event: "none" },
      { id: "their-question", how: "The question that somebody in the story asks, in simple words", weak: "Today we learn about duty.", strong: "\"These are my teachers. How can I fight them?\"", hi: "\"ये मेरे गुरु हैं। इनसे कैसे लड़ूँ?\"", event: "none" },
      { id: "given-word", how: "A promise, and what it will cost", weak: "The king loved his son very much.", strong: "The king gave his word long ago. Today it takes his son from him.", hi: "राजा ने कभी एक वचन दिया था। आज वही वचन बेटे को दूर ले जाएगा।", event: "none" },
      { id: "stillness", how: "The moment before, when nobody moves", weak: "A great war began.", strong: "Two armies stand ready. Between them, one chariot stops.", hi: "दो सेनाएँ तैयार खड़ी हैं। बीच में एक रथ रुकता है।", event: "spotlight" },
      { id: "your-day", how: "The same question in the viewer's own day", weak: "This verse will change your life.", strong: "You did your best, and it still went wrong. Someone asked about that long ago.", hi: "पूरी मेहनत की, फिर भी हार मिली। यही सवाल बहुत पहले किसी ने पूछा था।", event: "none" },
      { id: "verse-first", how: "One line of the verse, exact and with its place, then one plain question", weak: "A powerful mantra you must hear.", strong: "Gita, chapter 2, verse 47. Why does it speak of work, and not of the prize?", hi: "गीता, अध्याय 2, श्लोक 47। इसमें काम की बात है, फल की क्यों नहीं?", event: "none" }],
    rules: ["Say which text it comes from, or \"it is told\". Traditions differ.", "Holy persons speak little, and only what the text gives them. What you add belongs to ordinary people or to the narrator.", "Big words on the screen are calm: a name, a place, one word of the verse."],
    never: "Bait (\"the dark truth about ...\", \"nobody told you\"), a reward or a threat for sharing, a prayer as medicine or as a way to get rich, one faith against another, or street jokes about what is holy." },
];
/** The entry for a type of film, or undefined. */
export const kindHooksOf = (kind) => KIND_HOOKS.find((m) => m.kinds.includes(kind));
/** Its rules as text for a question to the model, or "". It is short on purpose: the check in code finds the rest, and costs nothing. */
export const kindRules = (kind) => { const m = kindHooksOf(kind); return m ? `THE OPENING OF THIS KIND OF FILM. Where it differs from the general rules, this wins.\n${m.about}\nWays in: ${m.ways.map((w) => `${w.how}: "${w.strong.replace(/^"|"$/g, "")}"`).join("; ")}.\n${m.rules.map((r) => `- ${r}`).join("\n")}\n- Never: ${m.never}` : ""; };

const claim = (re, why) => ({ re, why, given: true }), bad = (re, why) => ({ re, why });
/** given: fine when the maker said it. first: only wrong in the first line. */
const KIND_CHECKS = {
  launch: [
    { re: /\b(introducing|presenting|say hello to|we(['’]re| are) (so |very |super )?(excited|proud|thrilled|happy) to|proud to (announce|present))\b|(पेश है|पेश हैं|पेश करते हैं|पेश कर रहे हैं|हमें .{0,20}(गर्व|ख़ुशी|खुशी))/iu, why: "It announces the product before anybody wants it. Start with the viewer's day, or show the thing at work.", first: true },
    bad(/\b(revolutionary|game[- ]?chang\w+|cutting[- ]edge|next[- ](level|gen(eration)?)|state[- ]of[- ]the[- ]art|world[- ]class|seamless(ly)?|innovative|unleash\w*|supercharge\w*|effortless(ly)?)\b|क्रांतिकारी|गेम[- ]?चेंजर|विश्व ?स्तरीय|अत्याधुनिक/iu, "\"$\" says nothing that a viewer can see. Say what the thing does."),
    claim(/\b((best|fastest|cheapest|smartest|safest|easiest|first)[^.!?]{0,25} in (the world|india|the market)|(the )?world['’]s (best|first|fastest|smartest|cheapest|safest|easiest|most \w+)|number one|no\. ?1|guaranteed?)\b|#1\b|(दुनिया|भारत|देश|बाज़ार|बाजार) (का|की|के|में) (पहल[ाीे]|सबसे \p{L}\p{M}*)|नंबर (वन|1|एक)|गारंटी/iu, "\"$\" is a claim, and the request does not make it. Leave it out, or show what the thing does."),
    claim(/\b(only today|today only|last chance|ends tonight|while stocks last|only \d+ left)\b|(सिर्फ़|सिर्फ|केवल) आज|आख़िरी मौक़ा|आखिरी मौका/iu, "\"$\" is pressure, and the request does not say it."),
    claim(/[₹$€£] ?\d[\d,.]*|\d[\d,.]* ?(%|percent\b|रुपये|रुपए|प्रतिशत|फ़ीसदी)/iu, "\"$\" is not in the request. A price or a share comes from the maker, or stays out.")],
  sacred: [
    bad(/\b(shocking|exposed|dark (secret|truth|side)|nobody (told|tells) you|no one (told|tells) you|they (hid|hide|don['’]t want you)|you won['’]t believe|mind[- ]?blowing|insane)\b|काला सच|काली सच्चाई|पर्दाफ़ाश|पर्दाफाश|सनसनी|चौंका(ने|न)? (वाल|दे|जा)|(कोई|किसी ने) नहीं (बतात[ाीे]|बताएग[ाीे]|बताया|बताई|बताए)|होश उड़|यक़ीन नहीं (होगा|करेंगे)|यकीन नहीं (होगा|करेंगे)/iu, "\"$\" is bait. People pray with this story. Open with a human moment or a question from the story."),
    bad(/\b(share|like|forward|comment|type|send)\b[^.!?]{0,60}\b(luck|bless(ed|ings?)|miracle|good news|within \d+|or (else|you))|\b(don['’]t|do not) (ignore|scroll|skip)\b|(इग्नोर|अनदेखा|स्क्रॉल) (मत|न |ना )|(शेयर|लाइक|कमेंट|फ़ॉरवर्ड|फॉरवर्ड)[^।!?]{0,60}(मिलेग|कृपा|वरना|नहीं तो|शुभ समाचार|ख़ुशख़बरी|खुशखबरी)/iu, "A reward or a threat for sharing. Faith is not a trade: leave it out."),
    bad(/\b(cures?|heals?|gets? rid of) (cancer|diabetes|(any|every|all) (disease|illness|pain)|your (disease|illness))|\b(make|makes|become|get) (you )?(rich|a millionaire)\b|(हर|सारे|सभी) (रोग|बीमारी|बीमारियाँ)[^।!?]{0,20}(ठीक|दूर|ख़त्म|खत्म)|धन की (वर्षा|बारिश)|(सुनते|देखते|बोलते) ही[^।!?]{0,30}(मिलेग|पूरी हो|दूर हो)/iu, "It promises health or money for a prayer. Tell what the story says, and promise nothing."),
    bad(/\b(only true|only real|better than (any|every) other) (god|religion|faith|version)\b|एकमात्र सच्च/iu, "It puts one faith or one telling above another. Traditions differ."),
    bad(/\b(savage|swag|badass|gangster|epic fail|beast mode|like a boss)\b|स्वैग|भौकाल|बवाल/iu, "\"$\" is a street joke on what is holy to people. Say it plainly.")],
};
/** What a line of such a film must not say: [text]. given is what the maker wrote or proved: with it, claims and prices that are not in it are found too. first: it is the first line. No model is needed. */
export const kindLineFaults = (line, { kind = "", given, first = false } = {}) => {
  const m = kindHooksOf(kind), text = plain(String(line ?? "")), flat = (v) => String(v).toLowerCase().replace(/[\s,]+/g, ""), known = given === undefined ? null : flat(plain(String(given))); if (!m || !text) return [];
  return KIND_CHECKS[m.id].flatMap((c) => { if (c.first && !first) return []; const all = [...text.matchAll(new RegExp(c.re.source, "giu"))].map((v) => v[0].trim()), hit = c.given ? known !== null && all.find((v) => !known.includes(flat(v).replace(/[.]+$/, ""))) : all[0]; return hit ? [c.why.replace("$", hit)] : []; });
};

/** Kinds of film that may open quietly. */
export const QUIET = ["devotional", "greeting"];
/** The languages in which scoreLine() knows the words for danger, loss and questions. */
const SCORED = ["en", "hi", "es", "fr"];
/**
 * What is clearly wrong with a first line: [text]. Empty means that nothing is broken, not that the line is good. Only a reader can say that.
 * `words` are the big words on the screen. `tested`: viewers have judged the line, so the list of strong words does not count. That list is short, above all in Hindi.
 */
export const hookFaults = (line, { words = "", language = "en", kind = "", tested = false } = {}) => {
  const own = [...kindLineFaults(line, { kind, first: true }), ...kindLineFaults(words, { kind })]; if (QUIET.includes(kind)) return own; const n = wordsOf(line).length, out = own; if (!n) return ["There is no first line."];
  const score = scoreLine(line).score + (LONGER_WORD.test(plain(String(line))) ? 8 : 0), said = new Set(wordsOf(line).filter((w) => w.length > 2)), big = wordsOf(words).filter((w) => w.length > 2);
  if (n > 20) out.push(`The first line has ${n} words. Say it in 14 or fewer, with the strange part in the first three seconds.`);
  if (greets(line)) out.push("The first line is a greeting or a warm-up. Start where something is already wrong.");
  if (!tested && SCORED.includes(String(language).slice(0, 2).toLowerCase()) && score <= 20) out.push("Nothing in the first line is at risk, exact or unexplained, so a stranger has no reason to stay. Name one exact thing, and leave one thing open.");
  if (big.length && big.every((w) => said.has(w))) out.push("The big words repeat the first line. Show what the voice does not say.");
  return out;
};

/** Talk that keeps people from the answer. The second line is where most of it hides. */
const DELAY = /before we (start|begin|get into)|let me (introduce|explain)|my name is|welcome (back )?to|(follow|subscribe|like) (for|to|and|my|this|the channel)|in (this|today['’]s) video|stay (tuned|till|until)|watch (till|until) the end|शुरू करने से पहले|मेरा नाम|इस वीडियो में|आज (के|की) (इस )?(वीडियो|कहानी)|(फ़ॉलो|फॉलो|सब्सक्राइब|लाइक) (कर|ज़रूर|जरूर)|अंत तक (देख|बने)|वीडियो (को )?(पूरा|अंत तक)/iu;
/** What is clearly wrong with the line straight after the first one: [text]. Empty means that nothing is broken, not that the line is good. */
export const nextFaults = (next, first = "", { kind = "" } = {}) => {
  const out = kindLineFaults(next, { kind }); if (QUIET.includes(kind)) return out; const w = wordsOf(next); if (!w.length) return ["There is no line after the first one. Write what is said next: a small answer that opens a bigger question."];
  const said = new Set(wordsOf(first)), long = w.filter((v) => v.length > 2);
  if (w.length > 25) out.push(`The second line has ${w.length} words. Say it in 20 or fewer, or people leave before the small answer.`);
  if (DELAY.test(plain(String(next))) || greets(next)) out.push("The second line keeps people waiting: a greeting, a name, a request to follow or talk about the video. Give the small answer instead.");
  if (long.length > 2 && long.filter((v) => said.has(v)).length / long.length > 0.75) out.push("The second line says the first one again. Add something new.");
  return out;
};
