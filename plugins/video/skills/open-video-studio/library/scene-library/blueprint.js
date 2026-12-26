// The blueprint: one short prompt that a visitor copies into any AI. That AI answers in a fixed form, and create() reads it as a story.
// It asks only for what the library cannot know: the people, the wish, the choice, the facts. Style, places, music and the final opening are chosen here afterwards.
const HEADS = ["KIND", "LANGUAGE", "LENGTH", "TRUE OR INVENTED", "AUDIENCE", "CHARACTERS", "PLACE", "HEART", "WANT", "PROBLEM", "PRICE", "CHOICE", "CHANGE", "OPENING", "STORY", "LAST LINE", "KEEP", "NOT KNOWN", "CHANNEL", "EPISODES"];
/** Without these there is no story. */
const NEEDED = ["CHARACTERS", "WANT", "PROBLEM", "CHOICE", "STORY"];
const KINDS = ["story", "kids", "explainer", "documentary", "true-story", "facts", "news", "how-to", "comparison", "quiz", "motivation", "devotional", "comedy", "product", "launch", "greeting"];

const TEXT = {
  en: (v) => `You are my story writer. Turn my idea into a story for a short video.

MY IDEA: ${v.idea || "[your idea, memory, topic or channel, in any words]"}
LANGUAGE: ${v.language || "[for example Hindi]"}
LENGTH: ${v.length || "[for example 45 seconds]"}

Rules
1. If something important is missing, first ask me up to 3 short questions. Then fill in the form.
2. One person wants one thing. Something stands in the way. They make a choice that costs them something, and it changes the end.
3. Join the steps with "but" and "so", never with "and then".
4. Be exact: a name, an object, a place, a number. Show feelings by what people do. No lesson at the end.
5. True story: use only facts that I gave you. Put the rest under NOT KNOWN. Never make them up.
6. Write everything in my LANGUAGE, the way people speak at home. Keep the headings in English capitals, exactly as they are.
7. Leave out camera, music and style. They are chosen later.

Answer with this form only:

#BLUEPRINT 1
KIND: one of ${v.kinds}
LANGUAGE:
LENGTH:
TRUE OR INVENTED:
AUDIENCE: who it is for
CHARACTERS: one line each: name, age, look, how they speak
PLACE: where and when
HEART: the feeling that stays, in one sentence
WANT: what the main person wants, and why today
PROBLEM: what stands in the way
PRICE: what is lost if it fails
CHOICE: what they decide, and what it costs
CHANGE: what is different at the end
OPENING: 3 first lines, at most 14 words each. A stranger must ask a question, and almost guess the answer
STORY: the whole story in 5 to 9 steps, with the important spoken lines
LAST LINE: it answers the opening
KEEP: names, facts and words that must not change
NOT KNOWN: what I should still tell you
CHANNEL: only if I want a channel: its name, and what is the same in every episode
EPISODES: only for a channel: 10 ideas, one line each. STORY is the first one
#END`,
  hi: (v) => `आप मेरे कहानी लेखक हैं। मेरे विचार से एक छोटे वीडियो की कहानी बनाइए।

MY IDEA: ${v.idea || "[आपका विचार, याद, विषय या चैनल, अपने शब्दों में]"}
LANGUAGE: ${v.language || "[जैसे हिंदी]"}
LENGTH: ${v.length || "[जैसे 45 सेकंड]"}

नियम
1. कोई ज़रूरी बात न पता हो, तो पहले मुझसे ज़्यादा से ज़्यादा 3 छोटे सवाल पूछिए। फिर फ़ॉर्म भरिए।
2. एक इंसान एक चीज़ चाहता है। कुछ रास्ते में आता है। वह ऐसा फ़ैसला लेता है जिसकी क़ीमत चुकानी पड़ती है, और उसी से अंत बदलता है।
3. घटनाओं को "लेकिन" और "इसलिए" से जोड़िए, "फिर" से कभी नहीं।
4. साफ़-साफ़ लिखिए: एक नाम, एक चीज़, एक जगह, एक अंक। भावना लोगों के काम से दिखाइए। अंत में सीख मत दीजिए।
5. सच्ची कहानी में सिर्फ़ मेरे बताए तथ्य लीजिए। बाक़ी NOT KNOWN में लिखिए। कुछ भी मनगढ़ंत नहीं।
6. सब कुछ मेरी LANGUAGE में लिखिए, जैसे लोग घर पर बोलते हैं। शीर्षक अंग्रेज़ी के बड़े अक्षरों में ऐसे ही रहने दीजिए।
7. कैमरा, संगीत और स्टाइल मत लिखिए। वे बाद में चुने जाते हैं।

जवाब में सिर्फ़ यह फ़ॉर्म दीजिए:

#BLUEPRINT 1
KIND: इनमें से एक: ${v.kinds}
LANGUAGE:
LENGTH:
TRUE OR INVENTED: true या invented
AUDIENCE: किसके लिए है
CHARACTERS: हर किरदार एक लाइन में: नाम, उम्र, रूप, बोलने का ढंग
PLACE: कहाँ और कब
HEART: जो एहसास रह जाए, एक वाक्य में
WANT: मुख्य किरदार क्या चाहता है, और आज ही क्यों
PROBLEM: रास्ते में क्या आता है
PRICE: हार गए तो क्या खोएगा
CHOICE: वह क्या तय करता है, और उसकी क़ीमत
CHANGE: अंत में क्या अलग है
OPENING: 3 पहली लाइनें, हर एक 14 शब्दों तक। सुनते ही मन में सवाल उठे, और जवाब लगभग सूझ जाए
STORY: पूरी कहानी 5 से 9 क़दमों में, ज़रूरी संवादों के साथ
LAST LINE: जो पहली लाइन का जवाब दे
KEEP: नाम, तथ्य और शब्द जो बदलने नहीं चाहिए
NOT KNOWN: जो मुझे अभी बताना है
CHANNEL: सिर्फ़ चैनल के लिए: नाम, और हर एपिसोड में क्या एक जैसा रहेगा
EPISODES: सिर्फ़ चैनल के लिए: 10 विचार, हर एक एक लाइन में। STORY पहला एपिसोड है
#END`,
};
export const BLUEPRINT_LANGUAGES = Object.keys(TEXT);
const short = (v, most) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, most);
/** The prompt to copy. `screen` is the language of the page (en or hi). idea, language, seconds and kind are what the visitor has already said, and all may be left out. */
export const blueprint = ({ screen = "en", idea = "", language = "", seconds = 0, kind = "", kinds } = {}) => (TEXT[screen] || TEXT.en)({ idea: short(idea, 4000), language: short(language, 40), length: +seconds > 0 ? `${Math.round(+seconds)} seconds` : "", kinds: kind || (kinds?.kinds?.map((k) => k.id) || KINDS).join(", ") });

const HEAD = new RegExp(`^[\\s>#*_\\-\\d.)]*(${[...HEADS].sort((a, b) => b.length - a.length).join("|")})[\\s*_]*(?:[:：][\\s*_]*|$)(.*)$`, "u"), EMPTY = /^(?:\[[^\]]*\]|-+|n\/?a|none|नहीं|कुछ नहीं)?\.?$/iu, TIDY = (v) => v.replace(/^```.*$/gmu, "").replace(/\*\*/g, "").trim();
const number = (v) => { const n = parseFloat(String(v).replace(/[०-९]/g, (d) => "०१२३४५६७८९".indexOf(d)).match(/\d+(?:\.\d+)?/)?.[0]); return n > 0 ? n * (/min|मिनट/iu.test(v) ? 60 : 1) : 0; };
const rows = (v = "") => v.split("\n").map((l) => l.replace(/^[\s*\-•]*(?:\d+[.)]\s*)?/u, "").trim()).filter(Boolean);
const split = (body) => { const fields = {}; let now = ""; for (const line of body.split("\n")) { const m = HEAD.exec(line); if (m) { now = m[1]; fields[now] = m[2]; } else if (now) fields[now] += `\n${line}`; } return Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, TIDY(v)])); };
/** The form as it is before anybody fills it: what it says there is help, and no answer. The list of kinds differs from site to site. */
const formOf = (text) => { const from = text.lastIndexOf("#BLUEPRINT"), body = from >= 0 ? text.slice(from) : text, end = body.indexOf("#END"); return end >= 0 ? body.slice(0, end) : body; };
const BLANK = BLUEPRINT_LANGUAGES.map((screen) => split(formOf(blueprint({ screen, kind: "@" })))), blank = (k, v) => BLANK.some((b) => b[k] !== undefined && (b[k].includes("@") ? v.startsWith(b[k].split("@")[0]) : b[k] === v));
/**
 * Read a filled blueprint, also with bold headings, a code block or friendly words around it. Asks no model, so a page can check a paste at once.
 * Gives null when the text is not a blueprint. That is no mistake: any story can be sent as it is.
 * Otherwise { fields, idea, story, openings, seconds, channel, episodes, missing }. missing names the needed parts that are empty. When the visitor pasted the prompt itself, story is empty and idea is what they wrote in it.
 */
export const readBlueprint = (text) => {
  const all = String(text ?? "").replace(/\r/g, ""), fields = split(formOf(all)), idea = /^MY IDEA:[ \t]*(.+)$/mu.exec(all)?.[1].trim() || "";
  if (Object.keys(fields).length < 6 || !("STORY" in fields)) return null;
  for (const k of Object.keys(fields)) if (EMPTY.test(fields[k]) || blank(k, fields[k])) delete fields[k];
  return { fields, idea: EMPTY.test(idea) ? "" : idea, story: fields.STORY || "", openings: rows(fields.OPENING), seconds: Math.min(600, Math.round(number(fields.LENGTH || ""))), channel: fields.CHANNEL || "", episodes: rows(fields.EPISODES), missing: NEEDED.filter((k) => !fields[k]) };
};
/** What blueprint.json holds, for a page that shows the prompt without any code. */
export const blueprintFile = (kinds) => ({ about: "The blueprint: a prompt that a visitor copies into any AI, to get a story in a form that create() reads well. Made from blueprint.js.", version: 1, label: { en: "Story blueprint", hi: "कहानी का ब्लूप्रिंट" }, hint: { en: "Copy this into any AI, add your idea, and paste the answer here.", hi: "इसे किसी भी AI में डालिए, अपना विचार लिखिए, और जवाब यहाँ चिपका दीजिए।" }, headings: HEADS, needed: NEEDED, text: Object.fromEntries(BLUEPRINT_LANGUAGES.map((screen) => [screen, blueprint({ screen, kinds })])) });
