// The hook library: ways to open a film so that people stay, and a check of the first seconds. No hook can promise that a film goes viral.
// id | name | how it works | example
export const HOOKS = `
question|Open question|Ask what the viewer now needs answered|Why does the moon follow your car?
contradiction|Contradiction|Say something that seems wrong|The laziest cat in town won the race.
midscene|Middle of the action|Start when it is already going wrong|Do not open that door!
stakes|Something to lose|Show what is lost if this fails|One percent left. No charger.
secret|Secret|Promise something hidden|Grandma never told anyone what was in the box.
countdown|Countdown|Put a clock on it|He has ten seconds.
mistake|Costly mistake|Begin with the error|I trusted one message, and lost everything.
wrong|You are doing it wrong|Challenge a habit, kindly|You are brushing your teeth in the wrong order.
impossible|Impossible event|Something that cannot happen, happens|The phone rang. It had no battery.
confession|Confession|A character admits something|I am a ghost, and I am scared of people.
insult|Funny argument|Two characters disagree at once|You call that a dance?
direct|Talk to the viewer|Say you, and mean one person|You, with the thumb. Wait.
choice|Hard choice|Two options, both cost something|Save the cake, or save the cat?
number|Exact number|One surprising and true number|Your heart beats 100,000 times today.
before|Before and after|Show the end first|This tiny seed ate a whole house.
warning|Warning|Stop someone just in time|Never answer the third knock.
overheard|Overheard line|Come in halfway through a talk|So that is why he left.
myth|Broken belief|Name the myth, then break it|Goldfish do not forget in three seconds.
missing|Something missing|Someone or something is gone|The sun did not come up today.
challenge|Challenge|Dare the viewer|Try not to smile until the end.
smallbig|Small thing, big trouble|A tiny cause with a huge result|It started with one biscuit.
stranger|Stranger arrives|Someone who should not be here|There is a penguin in my kitchen.
promise|Clear promise|Say what they get, and soon|In 20 seconds you will know what money is.
loop|Loop|End on the line that starts it again|And that is why I never open the door.`.trim().split("\n").map((l) => { const [id, label, how, example] = l.split("|"); return { id, label, how, example }; });
const GREETING = /^(hi|hello|hey|welcome|namaste|नमस्ते|hola|bonjour|good (morning|evening)|in this video|today (we|i)|my name is|once upon a time)\b/iu, PULL = /[?？؟!！…]|\d|\b(never|why|how|what|who|secret|stop|don'?t|but|only|nobody|last|wrong|lost|not|no|until|if|one|wait|quit|scared|afraid|forgot|gone|breaking|impossible)\b|क्यों|कैसे|कौन|मत|नहीं|कभी|लेकिन|सिर्फ/iu;
/** Check a film (from createFilm) for the things that keep people watching. Gives { score, of, checks: [{ ok, label, fix }] }. */
export const hookCheck = (film) => {
  const { film: f, lines, starts, settings } = film, first = f.shots[0], words = (v) => v.trim().split(/\s+/).filter(Boolean).length, opening = lines[0]?.text || first.caption || "", moves = first.cast.some((a) => ["drop", "pop"].includes(a.enter) || ["run", "scared", "cheer", "dance", "fly", "surprised", "angry"].includes(a.action)) || ["shake", "push-in", "follow", "speaker"].includes(first.camera) || f.hook !== "none", looks = new Set(f.shots.map((s) => `${s.world}/${s.light}`)), longest = Math.max(...f.shots.map((s) => s.seconds / Math.max(1, s.talk.length || 1))), late = lines.filter((l) => l.t > settings.seconds * 0.35 && l.t < settings.seconds * 0.75).some((l) => PULL.test(l.text)), last = lines.at(-1)?.text || f.shots.at(-1).caption || "";
  const checks = [
    [opening && words(opening) <= 10, "The first line is short", "Cut the first line to 10 words or fewer."],
    [PULL.test(opening), "The first line opens a question or a problem", "Start with a question, a surprise or a problem. See the hook library."],
    [opening && !GREETING.test(opening), "No greeting or slow start", "Delete the greeting. Start with the most interesting moment."],
    [moves, "Something moves in the first second", "Let someone drop in, run, or look shocked, or use the punch opening."],
    [lines[0] ? lines[0].t <= 0.7 : true, "Someone speaks, or words appear, at once", "Start the first line sooner."],
    [longest <= 6.5, "The picture or the speaker changes often", "Split shots that stay longer than 6 seconds."],
    [f.shots.length < 3 || looks.size > 1, "The place or the light changes", "Change the world or light once."],
    [late, "A new question or turn in the middle", "Add a \"but\", a surprise or a question halfway."],
    [settings.seconds <= 45, "Short enough to finish", "Cut it to 45 seconds or less, or be sure that every shot is needed."],
    [last && words(last) <= 12, "It ends on one clear line", "End on one short line that answers the opening."],
  ].map(([ok, label, fix]) => ({ ok: !!ok, label, fix }));
  return { score: checks.filter((q) => q.ok).length, of: checks.length, checks };
};
