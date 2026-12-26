// The first three seconds, and the shape of the story after them. The method draws on open hook and story skills; the guide names them.
// No check can promise views: words can be told apart from bad ones, but nobody can read a hit from the text alone.
import { FEELINGS, plain } from "./feelings.js";
// id | name | how it works | weak line | strong line | big words on the screen
export const HOOKS = `
impossible|Impossible event|Something that cannot happen, has happened|My phone rang at night.|The phone rang. It has been dead for nine years.|DEAD PHONE. RINGING.
death|A clock on a life|An exact time, and what ends then|We must hurry.|Tomorrow's newspaper says I die at 9:14. It is 9:09.|5 MINUTES LEFT
wrongperson|Not who they say|Someone is not who they should be|Mum came home.|Mum is calling me from the kitchen. She is also standing right next to me.|WHICH ONE?
rule|One rule, broken|A strange rule, and the moment it breaks|Do not go upstairs.|Grandma had one rule: count the stairs. Tonight there is one more.|14 STAIRS. NOT 13.
confession|Confession|Someone admits what they should never say|I made a mistake.|I am the reason nobody in this town sleeps.|IT WAS ME
midscene|Middle of the disaster|The worst second first, no explanation|Today was a bad day.|Do not cut the blue one. That is my heart.|DO NOT CUT
found|A thing that should not exist|An object with an impossible detail|I found an old photo.|This photo is from 1921. That is me, second from the left.|1921. THAT IS ME.
price|What it cost|An exact loss from one small act|I lost money online.|One reply cost my father eleven lakh rupees. It said "Hi, Papa".|"HI, PAPA"
flip|Belief turned over|The thing everyone does is the problem|Look in the mirror.|You have never seen your own face. Only pictures of it.|NEVER. NOT ONCE.
accuse|Straight at the viewer|One precise thing about the person watching|Hello everyone.|Something saw your face today before anyone who loves you did.|IT SAW YOU FIRST
choice|Hard choice|Two things to love, and only one can stay|It was a hard decision.|The boat holds one. My brother can swim. My dog can not.|ONLY ONE SEAT
secret|The secret in the room|The viewer knows, and the character does not|She has a secret.|Everyone at this birthday knows. Except the birthday girl.|SHE DOES NOT KNOW
smallbig|Tiny cause, huge end|A small object, and the damage|A funny thing happened.|This biscuit ended a forty-year friendship.|ONE BISCUIT
reverse|Told from the end|The result first, and it makes no sense yet|Let me tell you a story.|I got the job because I set the office on fire.|FIRE = HIRED
missing|Something is gone|Something that is always there is not|It was dark outside.|The sun did not come up today. Nobody else has noticed.|NO SUNRISE
bargain|A deal|An offer that is far too good|I met a stranger.|He offered me ten million for my shadow. I said yes.|SOLD: MY SHADOW
overheard|Overheard|A line that you were not meant to hear|They were talking.|"Do it before she wakes up." That was my own voice.|MY OWN VOICE
insult|Two against each other|A fight that has already begun|They did not agree.|You ate my homework? I AM your homework.|IT TALKS
count|Counting down|Numbers that shrink|There were many of us.|There were six of us in the lift. Now I count seven.|6... 7.
promise|Exact promise|What they get, in how long, and why it is odd|In this video I explain money.|In 30 seconds you will never look at a 100 rupee note the same way.|LOOK AT IT AGAIN
question|A question with teeth|A real question that they cannot answer|Do you know about black holes?|What if you are already falling into one?|ALREADY FALLING
test|Proof on the spot|Something the viewer can try right now|This is interesting.|Hold your breath. This story ends before you have to breathe.|HOLD YOUR BREATH
villain|The villain talks first|The wrong one tells it, and has a point|He was a bad man.|They call me the monster. Ask them what they buried.|ASK THEM
loop|The end is the start|The last line makes the first mean something else|The end.|And that is why you must never open the door.|NEVER OPEN IT`.trim().split("\n").map((l) => { const [id, label, how, weak, example, words] = l.split("|"); return { id, label, how, weak, example, words }; });
// id | name | when to use it | beats: what happens (feeling, camera, light)
export const STORIES = `
flash|Worst moment first|Danger, crime, mistakes, horror|The worst second, without an explanation (shocked, shake) > back to when all was well, one odd detail (calm, crane-down) > the small wrong step (curious, push-in) > it gets worse twice, and each time it costs more (worried, then scared, speaker) > the worst second again, now understood (shocked, push-in) > what nobody saw (secret, speaker, night to sunrise)
therefore|But, therefore|Most stories|A want, and what stands in the way (plain, push-in) > BUT something goes wrong (surprised, speaker) > THEREFORE a risky choice (hopeful, follow) > BUT it makes things worse (worried, shake) > THEREFORE the thing they feared most (scared or sad, speaker) > the answer that was there from the start (tender, pull-back)
clock|Running out of time|Races, rescues, exams, deliveries|The deadline and what ends then (desperate, push-in) > first try, minutes lost (worried, follow) > help that is not help (angry, speaker) > one minute left and a choice (desperate, shake) > the last second (shocked, push-in) > what the hurry was hiding (tender, pull-back)
secret|The secret|Family, love, mystery|A secret is named, not told (secret, speaker) > the first clue points to the wrong person (curious, push-in) > the second clue breaks that idea (surprised, speaker) > someone asks for silence (menace or tender, speaker) > the secret (shocked, push-in) > why it was kept (crying or tender, pull-back)
three|Three tries|Children, comedy, brands|A problem that is funny because it is serious (sly, push-in) > first try fails (laughing, follow) > second try fails worse (surprised, shake) > the quiet one says something simple (calm, speaker) > third try works, for the wrong reason (excited, pull-back) > a last joke that calls back the first line (sly, speaker)
wrong|Everything you know is wrong|Explainers, facts, science|The belief, and that it is false (sly, speaker) > why everyone believes it (calm, push-in) > the thing that does not fit (curious, push-in) > what really happens, shown with one object (excited, crane-up) > what that means for the viewer tonight (suspense, speaker) > the first line again, true this time (proud, pull-back)
letter|To someone who is gone|Loss, thanks, parents, soldiers|One sentence to someone who cannot answer (tender, speaker) > an ordinary thing they did (happy, push-in) > the day it stopped (sad, pull-back) > what was never said (crying, speaker) > a sign, an object, a habit that stayed (hopeful, push-in) > the ordinary thing, done by the teller now (tender, crane-up)
villain|From the other side|Myths, ghosts, animals, objects|The feared one speaks (menace, speaker) > what people say (sly, push-in) > what really happened (sad, crane-down) > the moment it could have gone right (hopeful, push-in) > what people did instead (angry, speaker) > the viewer must decide who the monster was (secret, speaker)
argue|Two who cannot agree|Comedy, products, products as characters|The fight has already begun (angry, speaker) > each one has a point (sly, speaker) > a third thing goes wrong because they fight (surprised, shake) > they need each other for a minute (worried, speaker) > peace, almost (tender, push-in) > the fight starts again over something smaller (laughing, pull-back)
test|I tried it|Challenges, products, habits|The result first, and it is odd (surprised, speaker) > the rules (plain, push-in) > day one goes badly (laughing, follow) > the point where I wanted to stop (tired, speaker) > what changed (excited, push-in) > would I do it again (sly, speaker)`.trim().split("\n").map((l) => { const [id, label, best, beats] = l.split("|"); return { id, label, best, beats: beats.split(" > ") }; });

const any = (list) => new RegExp(`(?:^|[^\\p{L}])(?:${list})(?=$|[^\\p{L}])`, "iu"), count = (v) => (v.match(/[\p{L}\p{M}\p{N}'’]+/gu) || []).length;
const GREETING = /^\W*(hi|hello|hey|welcome|namaste|नमस्ते|दोस्तों|hola|bonjour|good (morning|evening)|in this video|today (we|i)|this is a story|let me tell|my name is|once upon a time|एक बार की बात|did you know)(?![\p{L}\p{M}])/iu;
const STAKE = any("die|dies|dead|death|kill\\w*|lost?|lose|gone|steal|stole|stolen|cost|broke|broken|burn\\w*|fire|blood|bur(?:y|ied)|grave|trapped|falling|never|last|only one|ended?|quit|fired|war|enemy|liar|lied|cheat\\w*|secret|poison|cut|crash\\w*|drown\\w*|escape|save|eats?|sold|betray\\w*|jail|monster|ghost|afraid|scared|मर\\p{M}*|मौत|खो\\p{M}*|आखिरी|आख़िरी|कब्र|आग|खून|चोर\\p{M}*|धोखा|राज़|भूत|कभी|जेल|बिक\\p{L}*|झूठ\\p{L}*|ख़तर\\p{M}*|खतर\\p{M}*|डर|टूट\\p{M}*|डूब\\p{M}*|ग़ायब|गायब|दुश्मन\\p{M}*|क़र्ज़|कर्ज़|कर्ज|ज़हर|muert\\p{L}*|muri\\p{L}*|perd\\p{L}*|último|última|fuego|secreto|nunca|mort\\p{L}*|perdu|dernier|jamais");
const GAP = any("why|how|who|what|which|where|but|not|nobody|no one|except|until|instead|without|also|already|still|because|should|cannot|can'?t|isn'?t|wasn'?t|impossible|क्यों|कौन|कैसे|क्या|लेकिन|मगर|नहीं|कोई|सिवाय|फिर भी|पर|por qué|quién|cómo|pero|nadie|sin|excepto|pourquoi|qui|mais|personne|sans");
const USUAL = any("late|tired|hungry|bored|monday|woke up|wake up|traffic|weather|coffee|busy|nice day|beautiful day|one day|happy|homework|breakfast|देर|थक\\p{L}*|भूख|सोमवार|एक दिन|tarde|cansad\\p{L}*|lunes|retard|fatigué\\p{L}*");
const EXACT = /\d|"|“|(?:^|[^\p{L}])(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|thousand|million|lakh|crore|grandma|mum|mom|mother|father|papa|brother|sister|teacher|boss|king|phone|door|photo|letter|key|box|voice|shadow|kitchen|stairs|mirror|grave|एक|दो|तीन|चार|पाँच|दस|सौ|हज़ार|लाख|करोड़|माँ|पापा|दादी|नानी|भाई|बहन|फ़ोन|फोन|दरवाज़ा|दरवाजा|तस्वीर|चिट्ठी|चाबी|आवाज़|परछाई|आईना|madre|padre|puerta|teléfono|foto|carta|voz|mère|père|porte|lettre|voix)(?=$|[^\p{L}])/iu;
const STATIC = new Set(["", "none"]);
/** How strong a first line is on its own, from 0 to 60, with the reasons. */
export const scoreLine = (line) => {
  const text = plain(line), n = count(text), start = text.split(/\s+/).slice(0, 7).join(" "), stake = STAKE.test(text), gap = GAP.test(text) || /[?？؟…]/.test(text), exact = EXACT.test(text), usual = USUAL.test(text) && !(stake && gap);
  const rows = [
    [n > 0 && n <= 14 ? 8 : n <= 20 ? 3 : 0, 8, "Said in about three seconds", "Cut the first line to 14 words or fewer."],
    [n && !GREETING.test(text) ? 8 : 0, 8, "No greeting and no warm-up", "Delete the greeting. Start where it is already going wrong."],
    [stake ? 14 : 0, 14, "Something is wrong or can be lost", "Say what goes wrong or what can be lost, not only what happens."],
    [gap ? 12 : 0, 12, "It leaves a question that needs an answer", "Leave one thing impossible, missing or unexplained."],
    [exact ? 9 : 0, 9, "One exact detail: a number, a person, an object", "Swap a general word for an exact one: a time, a name, a thing in the room."],
    [n && !usual ? 9 : 0, 9, "It does not happen to everybody", "This happens to everyone, so nobody needs to know more. Add what makes it impossible."]];
  return { score: rows.reduce((t, r) => t + r[0], 0), of: 60, checks: rows.map(([got, of, label, fix]) => ({ ok: got > of / 2, got, of, label, fix })) };
};
/** Check a film (from createFilm). Gives { score, of: 100, hook, checks: [{ ok, label, fix }] }. */
export const hookCheck = (film) => {
  const { film: f, lines, starts, settings } = film, first = f.shots[0], opening = lines[0]?.text || plain(first.caption) || "", words = plain(f.open?.words), said = new Set((opening.toLowerCase().match(/[\p{L}\p{M}\p{N}]{3,}/gu) || [])), shown = words.toLowerCase().match(/[\p{L}\p{M}\p{N}]{3,}/gu) || [], same = shown.filter((w) => said.has(w)).length / Math.max(1, shown.length), last = lines.at(-1)?.text || plain(f.shots.at(-1).caption) || "", late = lines.filter((l) => l.t > settings.seconds * 0.3 && l.t < settings.seconds * 0.8), feels = new Set(lines.filter((l) => l.power > 0.4).map((l) => l.feel)), lead = starts[0], line = scoreLine(opening), long = f.mode === "long", longest = Math.max(...f.shots.map((s) => s.seconds / Math.max(1, s.talk.length, (s.cuts?.length || 0) + 1, Math.ceil((s.cast.reduce((n, a) => n + (a.beats?.length || 0), 0) + (s.elements?.length || 0) + 1) / 2))));
  const row = (ok, of, label, fix) => ({ ok: !!ok, got: ok ? of : 0, of, label, fix });
  const checks = [...line.checks,
    row(!STATIC.has(f.open?.event), 8, "Something happens on the screen in the first second", "Choose an opening event, such as a flash-forward, eyes in the dark or a knock on the glass."),
    row(words && count(words) <= 7 && same < 0.75, 7, "Big words add to the spoken line", words ? "Do not repeat the spoken line. Show the sharpest two to five words." : "Add two to five big words that a person can read without sound."),
    row(!lines[0] || lines[0].t - lead <= 0.7, 3, "The first word comes at once", "Start the first line sooner."),
    row(!lines[0] || (lines[0].power >= 0.5 && lines[0].feel !== "plain"), 4, "The first line is said with feeling", "Give the first line a feeling."),
    row(!late.length || late.some((l) => GAP.test(l.text) || STAKE.test(l.text) || /[?!…]/.test(l.text)), 5, "A turn in the middle", "Add a \"but\" or a new question halfway."),
    row(lines.length < 4 || feels.size >= 3, 4, "The feelings change", "Let the feelings move, such as from calm to worried to shocked."),
    row(long ? longest <= 14 : longest <= 6.5, 3, "The picture or the speaker changes often", long ? "Give shots over 14 seconds a cut, a beat or something on the screen." : "Split shots that stay longer than 6 seconds."),
    long ? row(film.chapters?.length >= Math.min(3, Math.floor(settings.seconds / 80)), 3, "Chapters give a long film new beginnings", "Add a chapter about every minute, and open each one with a new question.") : row(settings.seconds <= 60, 3, "Short enough to finish", "Cut it to a minute or less, or set mode to long."),
    row(last && count(last) <= 14, 3, "It ends on one clear line", "End on one short line that answers the first one, or changes what it meant.")];
  return { score: checks.reduce((n, q) => n + q.got, 0), of: checks.reduce((n, q) => n + q.of, 0), hook: line.score, checks };
};
export const feelingName = (id) => FEELINGS[id]?.label || "";
