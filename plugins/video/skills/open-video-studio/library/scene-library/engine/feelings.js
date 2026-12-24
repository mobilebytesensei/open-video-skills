// Feelings: what each one does to the voice, the face, the hands and the listener, and how a script is read to find them.
// Voice numbers: range (how far the pitch moves), high, slope, end (rise or fall), start, shake, energy, bright, pace, tone (dB of high sounds), grit, air, pause.
export const FEELINGS = Object.fromEntries(`
plain|Plain|says it simply|1 0 0 0 0 0 1 0 1 0 0 0 1|normal|talk|normal
calm|Calm|slow and even|.85 -.03 -.08 -.05 0 0 .96 -.2 .92 -1 0 .05 1.2|normal|talk|normal
happy|Happy|a smile in the voice|1.5 .13 .05 .1 .08 0 1.05 .25 1.06 1 0 0 1|happy|tell|happy
excited|Excited|loud, high and quick|1.85 .24 .05 .14 .1 0 1.14 .6 1.16 2 .05 0 .8|excited|cheer|happy
laughing|Laughing|says it through a laugh|1.7 .2 0 .05 .1 0 1.08 .4 1.08 1 0 .1 .9|excited|laugh|happy
proud|Proud|big, slow and sure|1.35 0 -.12 -.12 .18 0 1.1 .5 .93 1.5 .05 0 1.2|proud|proud|happy
tender|Tender|soft, warm and close|.75 .03 -.12 -.06 0 0 .92 -.6 .85 -4 0 .22 1.3|tender|talk|tender
hopeful|Hopeful|lifts towards the end|1.25 .06 .16 .1 0 0 1 0 .94 0 0 .05 1.1|happy|tell|tender
curious|Curious|leans in, ends high|1.4 .08 .18 .24 0 0 1 .1 .98 0 0 0 1.1|surprised|think|normal
surprised|Surprised|jumps up in pitch|1.95 .2 .22 .4 -.05 0 1.06 .3 1.02 1 0 .05 1.1|surprised|surprised|surprised
shocked|Shocked|breathless, words break apart|1.5 .26 -.1 -.05 .15 .015 1.02 .1 .9 0 0 .3 2.2|surprised|surprised|surprised
suspense|Suspense|low, slow, with long pauses|.6 -.1 -.14 -.08 .05 .005 .95 -.5 .77 -3 0 .18 2.4|worried|lean|worried
secret|Secret|a real whisper|.5 -.05 -.05 0 0 0 .82 -.8 .88 1 0 0 1.5|sly|whisper|surprised
worried|Worried|tight and uneven|1.1 .1 .05 .12 0 .012 .97 -.1 1.03 0 0 .08 1.1|worried|plead|worried
scared|Scared|high, fast and shaking|1.1 .27 .1 .16 0 .042 .97 -.2 1.17 -1 0 .28 1.2|scared|scared|scared
desperate|Desperate|begs, and the voice cracks|1.7 .24 -.1 -.12 .1 .03 1.12 .5 1.04 2 .1 .2 1.4|crying|plead|worried
sad|Sad|low, slow and falling|.42 -.07 -.3 -.1 .18 .014 .9 -.8 .76 -7 0 .12 1.7|sad|sad|sad
crying|Crying|breaks between the words|.95 .11 -.22 -.16 .12 .05 .95 -.5 .8 -4 0 .3 2|crying|cry|sad
angry|Angry|hard, loud and sharp|1.3 -.03 -.3 -.3 .22 0 1.22 1.2 1.03 4.5 .5 0 1.15|angry|stomp|worried
menace|Threatening|quiet, low and cold|.5 -.15 -.14 -.14 0 0 1 .1 .8 -1 .14 .06 2|angry|lean|scared
sly|Sarcastic|stretched, and does not mean it|1.55 -.03 -.16 -.2 .22 0 1 .1 .87 0 0 0 1.3|sly|shrug|normal
tired|Tired|heavy, trails off|.55 -.12 -.26 -.16 .05 0 .88 -.7 .75 -5 0 .28 1.8|sleepy|tired|normal`.trim().split("\n").map((l) => { const [id, label, about, v, face, act, other] = l.split("|"), [range, high, slope, end, start, shake, energy, bright, pace, tone, grit, air, pause] = v.split(" ").map(Number); return [id, { label, about, voice: { range, high, slope, end, start, shake, energy, bright, pace, tone, grit, air, pause, whisper: id === "secret" }, face, act, other }]; }));
// breath: seconds, the pitch of the air from and to, and when it is loudest
/** Sounds without words. In a script: [laughs], [gasps], [sighs], [sobs], [hmm], at the start or the end of a line. */
export const REACTIONS = { laughs: { say: "hˈahahahˌaha", feel: "laughing", pace: 1.25 }, gasps: { breath: [0.34, 900, 2300, 0.75] }, sighs: { breath: [0.95, 1500, 620, 0.16] }, sobs: { say: "ʌhˈʌ, hʌhˈʌ", feel: "crying", pace: 1.05 }, hmm: { say: "hˈmmː", feel: "curious", pace: 0.8 } };
const TAG = /\[(laughs?|gasps?|sighs?|sobs?|cr(?:y|ies)|hmm)\]/giu, tagName = (v) => { const w = v.toLowerCase(); return w.startsWith("cr") ? "sobs" : w === "hmm" ? w : `${w.replace(/s$/, "")}s`; };
/** The words as they are shown: without [laughs] and without the stars of *stressed* words. */
export const plain = (text) => String(text ?? "").replace(TAG, " ").replace(/\*([^*]+)\*/g, "$1").replace(/\s+/g, " ").trim();
/** Read the marks in a line: { text, stress: [word numbers], before, after }. */
export const readMarks = (text) => { const raw = String(text ?? "").trim(), tags = [...raw.matchAll(TAG)], body = raw.replace(TAG, " ").replace(/\s+/g, " ").trim(), stress = []; let open = false; body.split(" ").forEach((w, i) => { const stars = (w.match(/\*/g) || []).length; if (open || stars) stress.push(i); if (stars % 2) open = !open; }); const first = tags.find((m) => m.index < 3), last = tags.find((m) => m !== first); return { text: body.replace(/\*/g, ""), stress, before: first ? tagName(first[1]) : "", after: last ? tagName(last[1]) : "" }; };

// Words that carry a feeling, in several languages. Claude sets the feelings itself; this is for lines typed by hand, and for films made without Claude.
const WORDS = Object.entries({
  happy: "happy|glad|wonderful|yay|hooray|thank you|best day|delicious|खुश|वाह|मज़ा|मजा|शाबाश|धन्यवाद|शुभ|मुबारक|feliz|alegr|gracias|heureu|merci|felice|grazie|obrigad",
  excited: "wow|amazing|incredible|let'?s go|can'?t wait|finally|we won|yes!|कमाल|ज़बरदस्त|जबरदस्त|चलो|आखिरकार|जीत गए|increíble|vamos|por fin|incroyable|allez|incrível|incredibile",
  laughing: "ha ?ha|hehe|lol|so funny|हाहा|हा हा|jaja",
  proud: "i did it|we did it|proud|champion|never gave up|i am the king|गर्व|कर दिखाया|orgullo|fier",
  tender: "my love|my dear|dear |goodnight|good night|little one|sweetheart|i love you|come home|मेरी जान|बेटा|बेटी|मेरे बच्चे|प्यार|शुभ रात्रि|mi amor|cariño|buenas noches|je t'aime|mon amour",
  hopeful: "maybe|one day|we can still|hope|try again|शायद|उम्मीद|एक दिन|फिर से कोशिश|quizás|ojalá|peut-être|un jour",
  sad: "sad|missed|miss (?:you|him|her|them)|gone forever|goodbye|never came|all alone|lonely|passed away|died|last time|i lost|nobody came|दुख|अकेल|याद आ|चला गया|चली गई|नहीं रहे|अलविदा|आख़िरी बार|आखिरी बार|खो दिया|triste|adiós|murió|perdí|perdu|seul|addio|saudade",
  crying: "come back|don'?t leave me|tears|i'?m so sorry|forgive me|मत जाओ|लौट आओ|मुझे माफ|आँसू|आंसू|perdóname|no te vayas|pardonne",
  scared: "help!|run!|run away|behind (?:you|me|us)|don'?t open|do not open|scream|monster|ghost|hide|it'?s here|something moved|भूत|डर|भागो|बचाओ|चीख|पीछे मत|कोई है|miedo|ayuda|corre|fantasma|peur|au secours|fuyez",
  angry: "how dare|enough!|shut up|liar|you lied|hate|stop it|get out|cheated|not fair|झूठ|चुप!|चुप रहो|गुस्सा|निकल जा|धोखा|हिम्मत कैसे|basta|mentir|te odio|cállate|menteur|ça suffit",
  menace: "you will regret|i know what you did|you should not have|i never forget|पछताओगे|मुझे सब पता है|te vas a arrepentir",
  secret: "secret|nobody knows|don'?t tell|shh|between us|quietly|whisper|राज़|राज |किसी को मत|चुपके|कान में|secreto|nadie sabe|no se lo digas|personne ne sait|segreto|segredo",
  surprised: "what\\?!|no way|really\\?|wait[,.!?]|is that|you'?re kidding|क्या\\?!|अरे|सच\\?|रुको|qué\\?!|en serio|espera|quoi|attends|davvero",
  shocked: "impossible|it can'?t be|that'?s me|there was no|oh my god|असंभव|ये नहीं हो सकता|हे भगवान|imposible|dios mío|mon dieu|impossível",
  curious: "why |how |what if|who |i wonder|क्यों|कैसे|कौन|por qué|cómo|pourquoi|comment|perché|por que",
  suspense: "that night|suddenly|slowly|one rule|midnight|until|no one|nobody|the door|footsteps|knock|but then|उस रात|अचानक|तभी|धीरे|आधी रात|दरवाज़|दरवाज|लेकिन|कहते हैं|aquella noche|de repente|medianoche|nadie|cette nuit|soudain|minuit",
  worried: "are you ok|are you sure|careful|worried|what if .*(?:wrong|not)|we are late|चिंता|ध्यान से|ठीक तो|पक्का|cuidado|preocup|attention|inquiet",
  desperate: "please!|please,|i beg|don'?t go|one more chance|प्लीज़|भगवान के लिए|एक मौका|por favor|te lo ruego|s'il te plaît|je t'en prie",
  sly: "oh,? great|of course you|obviously|genius|said nobody|how nice|good luck with that|sure you|वाह रे|बड़े आए|claro que sí|bien sûr",
  tired: "tired|exhausted|sleepy|so long|monday|yawn|थक|नींद|cansad|agotad|fatigué|stanco",
}).map(([id, list]) => [id, new RegExp(`(?:^|[^\\p{L}])(?:${list})`, "giu")]);
const FACE = { happy: "happy", sad: "sad", worried: "worried", angry: "angry", sleepy: "tired" }, ACT = { scared: "scared", cheer: "excited", laugh: "laughing", tired: "tired", sad: "sad", sleep: "tired", surprised: "surprised", angry: "angry", cry: "crying", whisper: "secret", shrug: "sly", proud: "proud", plead: "desperate", stomp: "angry" };
const MUSIC = { horror: "suspense", tense: "suspense", detective: "curious", sad: "sad", calm: "calm", lullaby: "tender", romantic: "tender", devotional: "calm", epic: "proud", happy: "happy", upbeat: "happy", funny: "happy", playful: "happy", festive: "excited", magic: "hopeful", news: "plain", business: "plain", tech: "plain", lofi: "calm" };
/** What a line feels like, from its words and marks: { feel, power } or null when nothing shows it. */
export const feelingOf = (text, { face = "", action = "" } = {}) => {
  const line = ` ${plain(text)} `, score = {}, give = (id, n) => (score[id] = (score[id] || 0) + n), letters = line.replace(/[^A-Z\p{Ll}]/gu, ""), loud = letters.length > 5 && letters.replace(/[^A-Z]/g, "").length / letters.length > 0.6, shouts = (line.match(/!/g) || []).length;
  for (const [id, test] of WORDS) { const n = (line.match(test) || []).length; if (n) give(id, 1.6 + n * 0.5); } if (score.curious) score.curious = /[?？؟]/.test(line) ? score.curious : 0.4; if (/\?!|!\?/.test(line)) give("surprised", 1.5); if (loud) give(score.angry ? "angry" : "excited", 1.5); if (/…|\.\.\./.test(line)) give("suspense", 0.9); if (shouts) { for (const id of ["scared", "angry", "excited", "happy", "desperate"]) if (score[id]) give(id, 0.6); if (!Object.keys(score).length) give("excited", 0.7); } else if (/[?？؟]/.test(line) && !Object.keys(score).length) give("curious", 0.8);
  if (FACE[face]) give(FACE[face], 1.7); if (ACT[action]) give(ACT[action], 1.2); if (score.crying && score.sad) give("crying", 1);
  const [best] = Object.entries(score).sort((a, b) => b[1] - a[1]); return best && best[1] >= 0.7 ? { feel: best[0], power: Math.min(1.15, 0.5 + best[1] * 0.13 + (loud ? 0.15 : 0) + Math.min(2, shouts) * 0.07) } : null;
};
/** Give every line its feeling. What the script says comes first; the rest is read from the words, the scene and the lines before. */
export const feelLines = (lines, film) => {
  const last = {}, base = MUSIC[film.music] || "plain"; return lines.map((l, i) => {
    const known = l.feel && l.feel !== "auto" && FEELINGS[l.feel], found = known ? { feel: l.feel, power: l.power || 0.85 } : feelingOf(l.raw ?? l.text, l), before = last[l.name], place = lines.length > 2 ? i / (lines.length - 1) : 0.5, arc = 0.9 + 0.2 * Math.sin(Math.min(1, place / 0.8) * Math.PI * 0.5) - (place > 0.9 ? 0.05 : 0); // the film grows towards its peak
    const now = found || (before && i - before.i < 4 && before.feel !== "plain" ? { feel: before.feel, power: before.power * 0.55 } : { feel: base, power: 0.45 }); last[l.name] = { ...now, i }; return { ...l, feel: now.feel, power: Math.round(Math.min(1.2, now.power * (known ? 1 : arc)) * 100) / 100, guessed: !known };
  });
};
/** The voice numbers of a feeling, from 0 (plain) to about 1.2 (as much as it takes). */
export const voiceOf = (id, power = 0.8) => { const v = (FEELINGS[id] || FEELINGS.plain).voice, to = (n) => n ** power; return { range: to(v.range), high: v.high * power, slope: v.slope * power, end: v.end * power, start: v.start * power, shake: v.shake * power, energy: to(v.energy), bright: v.bright * power, pace: to(v.pace), tone: v.tone * power, grit: v.grit * power, air: v.air * power, pause: to(v.pause), whisper: v.whisper && power > 0.35 }; };
const VOWEL = /[aeiouyæɑɐɒʌəɚɜɛɪɨɔʊøœɯᵻ]/u, STOP = /[,.!?;:…—]/u;
/** How a line is acted, sound by sound. `list` holds the sounds; `strong` the parts (0 to 1) of the line that are stressed. Gives the two inputs of the opened voice model. */
export const contour = (list, id, power, strong = [], extra = {}) => {
  const v = voiceOf(id, power), n = list.length + 2, feel = new Float32Array(4 * n), set = (row, i, value) => (feel[row * n + i] = value), chance = (i) => { const x = Math.sin(i * 91.7 + n * 7.3) * 43758.5; return x - Math.floor(x); }; let word = 0, lastVowel = -1; list.forEach((c, i) => { if (VOWEL.test(c)) lastVowel = i; });
  for (let q = 0; q < n; q++) { const i = q - 1, c = list[i] || "", p = n > 3 ? Math.min(1, Math.max(0, i / (list.length - 1))) : 0.5, vowel = VOWEL.test(c), inside = strong.some(([a, b]) => p >= a && p <= b), before = strong.some(([a]) => c === " " && a - p >= 0 && a - p < 1.6 / n); if (c === " ") word++;
    let long = 1, high = v.high + v.slope * (p - 0.5) + v.end * Math.max(0, (p - 0.7) / 0.3) ** 2 + v.start * Math.max(0, (0.25 - p) / 0.25), force = 0, breath = v.whisper ? 1 : 0;
    if (STOP.test(c)) long *= v.pause; if (inside) { const up = ["sad", "menace", "suspense", "secret", "tired"].includes(id) ? -0.05 : 0.13; high += up; force += 0.4; if (vowel) long *= 1.32; } if (before) long *= 1.9;
    if (i === lastVowel && v.pace < 0.95) long *= 1 + (1 - v.pace) * 1.2;
    if (id === "crying" || id === "desperate") { const k = power * (id === "crying" ? 1 : 0.6); if (c === " " && chance(word) > 0.45) { long *= 1 + 1.3 * k; } if (vowel) { high += (chance(i) - 0.5) * 0.2 * k; force -= chance(i + 9) * 0.5 * k; } if (list[i - 1] === " " && chance(word + 3) > 0.6 && k > 0.6) breath = 1; }
    if (id === "scared" || id === "shocked") { if (c === " " && chance(word) > 0.6) long *= 1.6; if (vowel) high += (chance(i) - 0.5) * 0.08 * power; } if (id === "laughing" && vowel) { force += (word % 2 ? 0.5 : -0.4) * power; high += (word % 2 ? 0.1 : -0.04) * power; }
    if (extra.rise) high += extra.rise * (p - 0.5); set(0, q, Math.min(3.2, Math.max(0.5, long))); set(1, q, high); set(2, q, force); set(3, q, breath); }
  return { feel, mood: Float32Array.of(v.range, v.shake, v.energy, v.bright), voice: v };
};
