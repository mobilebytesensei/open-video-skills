// Reads a sentence without a model: who is in it, what they do, and which things it names. Also finds the nearest part for a name that the library does not have.
// The same words always give the same answer. Used by director.js for the simple staging.
import { parts, styled } from "./engine/draw.js"; import { ownOf } from "./engine/own.js";
import { castById } from "./engine/people.js";

// who | words, in the languages that the library speaks best. A word with ! is also a common verb or another thing, so it needs "a", "the", "his" and so on before it.
const PEOPLE = `
grandma|grandma grandmother granny dadi nani दादी नानी abuela
grandpa|grandpa grandfather granddad dada nana दादा दादाजी नाना नानाजी abuelo
mother|mother mom mum mommy maa माँ मां मम्मी madre mamá
father|father dad daddy papa पापा पिता पिताजी padre papá
schoolgirl|schoolgirl
toddler|toddler baby बच्चा bebé
girl|girl daughter sister princess लड़की बेटी बहन niña
boy|boy son brother prince child kid लड़का बेटा भाई niño
woman|woman lady wife औरत महिला पत्नी mujer
man|man! husband neighbour neighbor stranger आदमी पति hombre
farmer|farmer किसान granjero campesino
villager|villager shepherd fisherman woodcutter labourer worker beggar गाँववाला मज़दूर
doctor|doctor nurse डॉक्टर médico doctora
teacher|teacher professor अध्यापक शिक्षक मास्टर maestro maestra profesora
chef|chef cook! baker रसोइया cocinero
coder|coder programmer developer engineer hacker
businesswoman|businesswoman
businessman|businessman boss manager merchant trader shopkeeper banker सेठ व्यापारी jefe
courier|courier postman driver messenger rider डाकिया cartero
artist|artist painter singer musician dancer poet कलाकार pintor
astronaut|astronaut अंतरिक्षयात्री astronauta
hero|hero heroine soldier warrior knight नायक योद्धा héroe
king|king emperor sultan राजा बादशाह rey
hunter|hunter huntsman huntress शिकारी cazador
queen|queen empress रानी reina
student|student pupil छात्र विद्यार्थी estudiante
cat|cat kitten बिल्ली gato
dog|dog puppy कुत्ता कुत्ते perro
rabbit|rabbit hare bunny खरगोश conejo
bear|bear! भालू oso
panda|panda पांडा
fox|fox लोमड़ी zorro
lion|lion lioness शेर सिंह león
tiger|tiger tigress बाघ tigre
elephant|elephant हाथी elefante
monkey|monkey ape बंदर mono!
owl|owl उल्लू búho
penguin|penguin पेंगुइन
parrot|parrot तोता तोते loro
crow|crow! raven कौआ कौवा कौए कौवे cuervo
deer|deer stag fawn हिरण हिरन हिरनी ciervo
tortoise|tortoise turtle कछुआ कछुए tortuga
mouse|mouse mice चूहा चूहे ratón
fish|fish! मछली
bee|bee मधुमक्खी abeja
robot|robot android रोबोट
ghost|ghost spirit भूत चुड़ैल fantasma
`.trim().split("\n").map((l) => { const [id, words] = l.split("|"); return { id, words: words.split(" ") }; });
const VERBS = [
  ["sleep", /\b(?:sle(?:ep|pt|eps|eping)|asleep|snor\w+|nap\w*|dream(?:s|t|ed|ing)?)\b|सो (?:रहा|रही|गया|गई)|सोया|सोता|सोती|dorm\w+/iu], ["run", /\b(?:r[au]n(?:s|ning)?|chas\w+|race[sd]?|racing|fled|flee\w*|escap\w+|rush\w*)\b|दौड़|भाग|corr[ieí]\w+/iu], ["cry", /\b(?:cr(?:y|ies|ied|ying)|we(?:ep|pt|eps|eping)|sob\w*|tears?)\b|रो (?:रहा|रही|पड़ा|पड़ी)|रोया|रोई|llor\w+/iu], ["laugh", /\b(?:laugh\w*|giggl\w+|grin\w*|smil\w+)\b|हँस|हंस|मुस्कुरा|r[ií]e\w*/iu],
  ["eat", /\b(?:eat(?:s|ing)?|ate|eaten|chew\w*|bit|bites?)\b|खा (?:रहा|रही|गया|गई)|खाया|खाता|खाती|com(?:e|ió|ía|en)\b/iu], ["drink", /\b(?:drink(?:s|ing)?|drank|sip\w*)\b|पी (?:रहा|रही)|पिया|पीता|पीती|beb\w+/iu], ["cook", /\b(?:cook(?:s|ed|ing)|bak(?:e[sd]?|ing)|stir\w*)\b|पका|cocin\w+/iu], ["dance", /\b(?:danc\w+)\b|नाच|bail\w+/iu], ["jump", /\b(?:jump\w*|leap\w*|leapt|hop(?:s|ped|ping)?)\b|कूद|salt\w+/iu], ["fly", /\b(?:fl(?:y|ies|ew|ying)|soar\w*)\b|उड़|vol[aó]\w*/iu],
  ["read", /\b(?:read(?:s|ing)?|stud(?:y|ies|ied|ying))\b|पढ़|le(?:e|ía|yó)\b/iu], ["call", /\b(?:phon(?:e[sd]|ing)|telephon\w+)\b|फ़ोन (?:किया|कर)/iu], ["type", /\b(?:typ(?:e[sd]?|ing)|cod(?:e[sd]|ing))\b/iu], ["carry", /\b(?:carr\w+|drag\w*|haul\w*|dug|dig(?:s|ging)?|plough\w*|plow\w*)\b|खोद|उठा/iu], ["hide", /\b(?:hid(?:e|es|den|ing)?)\b|छिप|छुप|escond\w+/iu], ["sneak", /\b(?:sneak\w*|snuck|cre(?:pt|ep\w*)|tiptoe\w*)\b/iu], ["fall", /\b(?:fall(?:s|en|ing)?|fell|tripped|slipped)\b|गिर|cay[óe]\w*/iu],
  ["pray", /\b(?:pray\w*|worship\w*)\b|प्रार्थना|rez\w+/iu], ["bow", /\b(?:bow(?:s|ed|ing))\b/iu], ["throw", /\b(?:thr(?:ow|ew|ows|owing|own)|toss\w*)\b|फेंक/iu], ["give", /\b(?:g[ai]ve(?:s|n)?|giving|hand(?:s|ed) (?:him|her|them|over))\b|दे दिया|दे दी|दिया|dio\b/iu], ["take", /\b(?:t(?:ake|ook|akes|aking)|stole|steal\w*|grab\w*)\b|चुरा|ले लिया|rob[óa]\w*/iu], ["shout", /\b(?:shout\w*|yell\w*|scream\w*|roar\w*)\b|चिल्ला|दहाड़|grit\w+/iu], ["whisper", /\b(?:whisper\w*)\b|फुसफुसा|susurr\w+/iu],
  ["sit", /\b(?:s[ai]t(?:s|ting)?)\b|बैठ|sent\w+/iu], ["think", /\b(?:th(?:ink|ought|inks|inking)|wonder\w*|remember\w*|forgot\w*)\b|सोच|याद|pens\w+/iu], ["scared", /\b(?:afraid|scared|terrified|trembl\w+|fear\w*)\b|डर|miedo/iu], ["surprised", /\b(?:surpris\w+|amazed|shocked|gasp\w*)\b|चौंक|हैरान|sorprend\w+/iu], ["angry", /\b(?:angry|furious|rage)\b|गुस्सा|नाराज़|enojad\w+/iu], ["sad", /\b(?:sad|lonely|alone|miss(?:es|ed)|lost)\b|उदास|दुखी|अकेल|triste/iu], ["cheer", /\b(?:w[io]n(?:s)?|cheer\w*|celebrat\w+|happy)\b|जीत|खुश|feliz/iu],
  ["wave", /\b(?:wav(?:e[sd]?|ing)|greet\w*|hello|goodbye)\b/iu], ["talk", /\b(?:said|says?|sp(?:oke|eak\w*)|talk\w*|told|tells?|ask\w*|answer\w*|repl\w+)\b|कहा|बोल|पूछ|बता|dijo|pregunt\w+/iu], ["walk", /\b(?:walk\w*|w[ea]nt|go(?:es|ing)|came|comes?|arriv\w+|left|wander\w*|travel\w*|return\w*|cross\w*)\b|चल|आया|आई|गया|गई|camin\w+|lleg\w+|fue\b/iu]];
const FACE = { cry: "crying", laugh: "laughing", sad: "sad", scared: "scared", surprised: "surprised", angry: "angry", cheer: "happy", dance: "happy", sleep: "sleepy", shout: "angry", hide: "scared" };
const BEFORE = "(?:the|a|an|one|his|her|their|my|your|our|its|this|that|old|young|little|big|poor|new|every|el|la|un|una|su)", safe = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), edge = (body) => new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${body})(?![\\p{L}\\p{M}\\p{N}])`, "giu");
const word = (w) => { const hard = w.endsWith("!"), v = safe(hard ? w.slice(0, -1) : w), latin = /^[a-z]+$/i.test(v); return `${hard ? `${BEFORE}\\s+(?:[\\p{L}]+\\s+)?` : ""}${v}${latin ? "(?:'s|s|es)?" : ""}`; };
let table; const people = () => (table ||= PEOPLE.map((p) => ({ id: p.id, test: edge(p.words.map(word).join("|")) })));
// Things worth showing when a sentence names them. They need "a", "the" and so on, because many are also other words.
const NOT_A_THING = new Set(["balance", "cards", "money", "light", "sign", "stand"]);
let things; const props = () => (things ||= parts().props.filter((p) => /^[a-z]{3,}$/.test(p) && !NOT_A_THING.has(p)).map((id) => ({ id, test: edge(`${BEFORE}\\s+(?:[\\p{L}]+\\s+){0,2}?${id}s?${id === "net" ? "(?!\\s+(?:profit|worth|result|income|loss|gain|weight|salary|pay|zero))" : ""}`) })));
/** What somebody does in a sentence: the first thing after their name, or else in the whole sentence. Gives { action, face }. */
export const doing = (text) => { let best = null; for (const [action, test] of VERBS) { const at = String(text).search(test); if (at >= 0 && (!best || at < best.at)) best = { at, action }; } return best ? { action: best.action, face: FACE[best.action] || "normal" } : null; };
// A title is not a second person: "the lion, king of the jungle", "King Lion", "जंगल का राजा शेर", "a mother bear".
const TITLES = ["king", "queen", "hero", "businessman", "teacher"], KIN = ["mother", "father", "grandma", "grandpa", "girl", "boy", "toddler", "woman", "man"], ANIMAL = new Set(["cat", "dog", "rabbit", "bear", "panda", "fox", "lion", "tiger", "elephant", "monkey", "owl", "penguin", "parrot", "mouse", "fish", "bee", "deer", "crow", "tortoise", "robot", "ghost"]);
const untitled = (found, say) => found.filter((f, i) => {
  const title = TITLES.includes(f.who), next = found[i + 1], last = found[i - 1], after = say.slice(f.end), until = next ? say.slice(f.end, next.at) : "", since = last ? say.slice(last.end, f.at) : ""; if (!title && !KIN.includes(f.who)) return true; const animal = (o) => o && ANIMAL.has(o.who);
  if (animal(next) && /^\s+$/.test(until)) { const latin = /[a-z]$/i.test(say.slice(f.at, f.end)); if (latin || (title && (/(?:का|के|की)\s+$/u.test(say.slice(0, f.at)) || !/^\s+(?:को|से|पर|का|की|के)(?=\s)/u.test(say.slice(next.end))))) return false; }
  if (!title) return true; if (next && /^\s+of\s+(?:the\s+|this\s+|all\s+(?:the\s+)?)?\p{L}+\s*(?:,\s*(?:the|a|an)?|(?:was|is)\s+(?:the|a|an))\s+$/iu.test(until)) return false;
  return !(last && ((/^\s*(?:,|is|was)\s*(?:the|a|an|our|their)?\s+$/iu.test(since) && /^\s+of\b/i.test(after)) || /^\s*,?\s*(?:[\p{L}\p{M}]+\s+)?[\p{L}\p{M}]+\s+(?:का|के|की)\s+$/u.test(since)));
});
/**
 * Who and what a sentence names. `own` is { name: who } for the film's own characters and cast, and is looked at first.
 * Gives { people: [{ who, action, face }], props: [id] }, in the order of the sentence, at most three people and two things.
 */
export const reading = (text, own = {}) => {
  const say = String(text).replace(/\*/g, ""), found = []; const add = (who, test) => { test.lastIndex = 0; const m = test.exec(say); const kin = m && ANIMAL.has(who) ? found.findIndex((f) => KIN.includes(f.who) && f.at >= m.index && f.end < m.index + m[0].length) : -1; if (kin >= 0) found.splice(kin, 1); if (m && !found.some((f) => f.who === who || (m.index < f.end && m.index + m[0].length > f.at))) found.push({ who, at: m.index, end: m.index + m[0].length }); };
  for (const [name, who] of Object.entries(own).sort((a, b) => b[0].length - a[0].length)) if (name.trim().length > 1) add(who, edge(`${safe(name.trim())}(?:'s)?`)); for (const p of people()) add(p.id, p.test);
  found.sort((a, b) => a.at - b.at); const real = untitled(found, say), list = real.slice(0, 3), named = list.map((f, i) => { const after = doing(say.slice(f.end, real[i + 1]?.at ?? say.length)); return { who: f.who, ...(after || (list.length === 1 && doing(say)) || { action: "idle", face: "normal" }) }; });
  const seen = props().flatMap((p) => { p.test.lastIndex = 0; const m = p.test.exec(say); return m ? [{ id: p.id, at: m.index }] : []; }).sort((a, b) => a.at - b.at).map((p) => p.id); return { people: named, props: [...new Set(seen)].slice(0, 2) };
};
/** Does a sentence go on about the people of the one before? */
export const goesOn = (text) => /^(?:and\s+|but\s+|then\s+|so\s+)?(?:he|she|they|it|his|her|their)\b|^(?:और\s+|लेकिन\s+|फिर\s+)?(?:वह|वो|वे|उसने|उसकी|उसका|उसके|उन्होंने|उसे)(?=\s)|^(?:él|ella|ellos)\b/iu.test(String(text).replace(/\*/g, "").trim());

// ---- The nearest part ----
const NEAR = { character: [
  ["deer rabbit monkey", /deer|fawn|gazelle|antelope|reindeer|moose|elk|हिरण|हिरन|ciervo/iu], ["rabbit monkey dog", /goat|sheep|lamb|squirrel|kangaroo|बकरी|भेड़|oveja|cabra/iu], ["dog elephant bear", /horse|donkey|cow|bull|ox|buffalo|camel|zebra|giraffe|pony|mule|wolf|jackal|hyena|घोड़|गधा|गाय|बैल|भैंस|ऊँट|ऊंट|भेड़िया|सियार|caballo|vaca|burro|lobo/iu], ["bear elephant panda", /pig|boar|hippo|rhino|gorilla|सूअर|cerdo/iu], ["tiger lion cat", /leopard|cheetah|panther|jaguar|puma|चीता|तेंदुआ/iu], ["crow parrot owl", /crow|raven|rook|jackdaw|कौआ|कौवा|cuervo/iu], ["parrot owl penguin", /bird|sparrow|pigeon|dove|eagle|hawk|vulture|peacock|swan|duck|goose|hen|chicken|rooster|cock\b|कौआ|कौवा|चिड़िया|मोर|कबूतर|मुर्ग|बाज|हंस|pájaro|gallina|águila/iu], ["tortoise mouse rabbit", /turtle|tortoise|terrapin|कछुआ|tortuga/iu], ["mouse rabbit cat", /rat|hamster|mole|hedgehog|mongoose|lizard|snake|frog|toad|crocodile|alligator|dinosaur|dragon|साँप|सांप|मेंढक|मगरमच्छ|नेवला|serpiente|rana/iu], ["fish bluefish penguin", /shark|whale|dolphin|octopus|crab|seal|prawn|jellyfish|मगर|शार्क|केकड़|tiburón|ballena/iu], ["bee mouse parrot", /ant|fly|spider|butterfly|mosquito|insect|bug|beetle|worm|चींटी|मच्छर|मक्खी|मकड़ी|तितली|hormiga|mosca|araña|mariposa/iu],
  ["robot laptop phone", /machine|computer|drone|droid|cyborg|alien/iu], ["ghost owl robot", /vampire|zombie|witch|demon|monster|djinn|genie|skeleton|राक्षस|जिन्न|bruja|monstruo/iu], ["leafling sprout meadow", /tree|plant|flower|leaf|seed|पेड़|पौधा|फूल|árbol|flor/iu], ["doctor teacher woman", /nurse|dentist|vet|scientist|नर्स/iu], ["hero courier man", /police(?:wo)?(?:man)?|inspector|cop|guard|soldier|fire ?(?:man|fighter)|detective|पुलिस|सिपाही|policía/iu], ["king queen businessman", /emperor|minister|president|noble|मंत्री/iu], ["grandpa grandma villager", /old|elder|priest|monk|saint|sage|wizard|पंडित|साधु|बाबा/iu], ["girl boy schoolgirl", /child|kid|girl|boy|twin|teen|बच्च/iu], ["mother woman businesswoman", /aunt|wife|mrs|miss|lady|didi|bhabhi|चाची|मौसी|दीदी|tía/iu], ["father man businessman", /uncle|husband|mr\b|bhai|चाचा|मामा|tío/iu]],
  world: [["riverbank beach island", /lake|pond|river|waterfall|canal|नदी|तालाब|झील/iu], ["mountainroad snow meadow", /hill|mountain|valley|cliff|पहाड़/iu], ["castle courtroom weddinghall", /palace|fort|throne|kingdom|महल|क़िला|किला/iu], ["livingroom bedroom kitchen", /home|house|flat|apartment|hut|घर|झोपड़ी|casa/iu], ["cafe restaurant teastall", /bar|pub|diner|canteen|dhaba|ढाबा/iu], ["market shop street", /mall|store|bazaar|supermarket|बाज़ार/iu], ["office bank newsroom", /desk|company|startup|दफ़्तर/iu], ["cave corridor haunted", /tunnel|basement|cellar|dungeon|sewer|mine|गुफ़ा/iu], ["haunted meadow forest", /graveyard|cemetery|grave|crypt|श्मशान/iu], ["traffic street mountainroad", /highway|motorway|bridge|parking|सड़क/iu], ["airport station busstop", /port|harbour|harbor|terminal|dock/iu], ["policestation corridor courtroom", /prison|jail|cell|जेल/iu], ["space clouds circuit", /planet|mars|galaxy|spaceship|spacecraft/iu], ["arena stage cricketground", /stadium|circus|concert|theatre|theater|ring/iu], ["wheatfield farm ploughedfield", /field|barn|orchard|garden|खेत|बाग/iu]],
  look: [["madhubani warli paper", /folk|mithila|tribal/iu], ["miniature", /mughal|rajput|persian/iu], ["inkwash", /watercolou?r|sumi|brush/iu], ["woodblock", /ukiyo|print/iu], ["blueprint", /technical|schematic/iu], ["popup paper", /pop-?up|storybook/iu], ["blocky pixel", /voxel|block|minecraft/iu], ["spotlight", /noir|dark/iu], ["paper", /collage|cut-?out|origami/iu], ["comic", /manga|pop ?art|graphic/iu], ["pixel", /8-?bit|16-?bit|retro|game|voxel/iu], ["doodle", /sketch|pencil|chalk|crayon|line|draw|whiteboard|ink/iu], ["clay", /plasticine|stop ?motion|claymation|3d|toy/iu], ["shadow", /silhouette|puppet|noir/iu]], prop: [] };
const DEFAULT = { character: ["villager", "man", "woman", "student", "coder", "artist"], world: ["meadow"], look: ["cartoon"], prop: [""] };
/** The nearest part of the same kind for a name that is not in the library: an animal for an animal, a person for a person. `taken` are parts to leave out if another one fits. */
export const nearest = (kind, name, taken = new Set()) => { const p = parts(), have = new Set({ character: p.characters, world: p.worlds, look: p.looks, prop: p.props }[kind].map((v) => v.id || v)), low = String(name).toLowerCase().trim(), tight = low.replace(/[^\p{L}\p{M}\p{N}]/gu, ""), pick = (l) => l.find((v) => have.has(v) && !taken.has(v)) || l.find((v) => have.has(v)); if (have.has(tight)) return tight;
  if (kind === "world") { const label = p.worlds.find((w) => new RegExp(`(?<!\\p{L})${safe(low)}(?!\\p{L})`, "iu").test(w.label)); if (label) return label.id; } if (kind === "prop") return p.props.find((v) => v.length > 3 && (tight.endsWith(v) || (tight.length > 3 && v.endsWith(tight)))) || ""; if (kind === "character") { const hit = reading(`the ${low}`).people[0]; if (hit) return pick([hit.who, ...DEFAULT.character]); }
  const near = NEAR[kind].find(([, test]) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${test.source})(?:e?s)?(?![a-z])`, "iu").test(low))?.[0].split(" "); return pick(near || DEFAULT[kind]) || DEFAULT[kind][0]; };
/**
 * A package with only parts that the library has, and what was missing: { series, change, missing: [{ kind, name, usedInstead }] }. Every missing name gets the nearest part.
 */
export const missingIn = ({ series, change, template, script, prompt } = {}) => {
  series = styled(series); change = styled(change);
  const p = parts(), missing = [], have = { character: new Set([...p.characters.map((c) => c.id), ...Object.keys(series?.characters || {}), ...Object.keys(ownOf(change?.own))]), world: new Set([...Object.keys(series?.places || {}), ...p.worlds.map((w) => w.id)]), look: new Set(p.looks.map((l) => l.id)) }, taken = new Set(Object.values(series?.cast || {})), fix = (kind, name) => { if (!name || typeof name !== "string" || have[kind].has(name) || (kind === "character" && castById(name))) return name; const old = missing.find((m) => m.kind === kind && m.name === name.toLowerCase()); if (old) return old.usedInstead; const usedInstead = nearest(kind, name, taken); if (kind === "character") taken.add(usedInstead); missing.push({ kind, name: name.toLowerCase().slice(0, 40), usedInstead }); return usedInstead; };
  const good = series && { ...series, ...(series.cast && { cast: Object.fromEntries(Object.entries(series.cast).map(([n, w]) => [n, fix("character", w)])) }), ...(series.homes && { homes: series.homes.map((w) => fix("world", w)) }), ...(series.look && { look: fix("look", series.look) }) }, next = change && { ...change, ...(change.hero && { hero: fix("character", change.hero) }), ...(change.host && { host: fix("character", change.host) }), ...(change.characters && { characters: Object.fromEntries(Object.entries(change.characters).map(([role, w]) => [role, fix("character", w)])) }), ...(change.place && { place: fix("world", change.place) }), ...(change.look && { look: template && !script && !prompt && p.designs.some((d) => d.id === change.look) ? change.look : fix("look", change.look) }) };
  return { series: good, change: next, missing };
};
