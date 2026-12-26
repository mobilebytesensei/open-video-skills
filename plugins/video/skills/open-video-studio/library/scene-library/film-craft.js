// The one home of our craft rules: story, acting, camera, light, place, sound and the cut.
// director.js takes its rules from `says` here, and film-craft/references/craft.md is made from all of it by build.mjs. Do not write these rules anywhere else. Rules about hooks are in hook-rules.js.

/**
 * asks: what this craft decides. says: rules that go to the model, word for word ({held} becomes ", or in holds," when a character can hold things). does: more rules, for people and for other tools.
 * weak and strong: the same moment twice. test: what must be true. never: how it is spoiled.
 */
export const CRAFT = [
  { id: "story", label: "Story", asks: "What changes, and why now?",
    says: {
      story: `STORY. Choose the shape that suits the idea, and use its beats, feelings, cameras and light as a guide. Join the beats with "but" and "therefore", never with "and then". Know the last line before you write the first. Open a second question before you close the first one. Something new must be seen, learned or lost in every shot. The last line changes what the first one meant, or leads straight back into it.`,
      thing: `ONE THING TRAVELS. Choose one object, or the main character with one object, that is in the first shot and the last and in most between. It keeps its name in what{held} and its state changes with the story: lost, found, broken, full, given away. Use level where the object has one.`,
      chain: `EACH SHOT LEADS TO THE NEXT. End a shot on something that the next one begins with: the same object, the same person arriving, a look towards it, or a word that the next line answers. If a shot could stand anywhere in the film, cut it or give it a cause.`,
      quiet: `QUIET BEFORE THE PEAK. In the shot before the strongest moment, use effect "none", no sounds, few people who hold still, and one short line, or a line that stops with "…". Then let the peak come. Do this once in a film. Do not give every shot the same length and the same number of lines.` },
    does: ["Somebody wants one thing that can be seen, and pays for it", "The main person makes a choice that costs something. Luck may start a story, and never ends it", "Put the clue for the end into the first third, in plain sight"],
    weak: "A boy loses his bag, looks for it, finds it, and is happy.", strong: "A boy finds his bag on a goat. The goat has eaten the homework, and also the bad report that he was hiding.",
    test: "Take one scene out. If the film still makes sense, that scene was not needed.", never: "A lesson at the end that somebody says aloud." },
  { id: "acting", label: "Acting", asks: "What does this person want, and what do they hide?",
    says: { want: `Each character wants something and sounds different: one short and dry, one excited.` },
    does: ["Say the feeling with the body first and with the words after it, about half a second later", "The listener acts too. Often the better picture is the face that hears the line", "One movement for each thought. Between the thoughts, hold still", "Hands do something real: they fold a cloth, turn a cup, hold a strap", "Hold strong feelings back until the peak. A person who tries not to cry moves us more than one who cries", "Eyes move before the head, and the head before the body"],
    weak: "She stands and says: I am so sad that you are leaving.", strong: "She packs his lunch as she does every day. She puts in two spoons, and takes one out again.",
    test: "Switch the sound off. You can still tell who wants what.", never: "Everybody moving all the time, or a face that shows the same feeling from the first shot to the last." },
  { id: "camera", label: "Camera", asks: "Where would you stand, if you were there and could not help?",
    says: { place: `Show the place first, go close for feeling, and stay on the same side of two people who talk. Camera "scene" does this for you.` },
    does: ["Each shot has one subject and one job. Say the job in one sentence before you choose the frame", "Wide shows where and how alone. Medium shows what people do. Close shows what they feel. The closest shot of a film is used once, at the peak", "One movement in a shot, and only with a reason: in when somebody understands, back when somebody is left alone, along when somebody goes. No reason means that the camera stands still", "Low makes a person strong, high makes them small. Eye level is honest, and most shots are honest", "Leave room in the direction in which somebody looks or walks. Take that room away when they are trapped", "Put something near, something in the middle and something far into a wide shot", "On a phone, faces and hands stay in the middle of the frame, away from captions and buttons"],
    weak: "The camera circles two people at a table while they talk.", strong: "Both are in the picture, with the empty chair between them. At the lie, we see only the hand that stops stirring the tea.",
    test: "Two shots after each other differ in size, in angle or in subject, clearly enough that the cut looks meant.", never: "A movement only because it looks expensive." },
  { id: "light", label: "Light and colour", asks: "What does this moment feel like, before anybody speaks?",
    says: { feeling: `Match the light and music to the feeling. Put in one funny or tender detail.` },
    does: ["Say where the light comes from: a window, a lamp, a phone, the moon. Light from nowhere looks cheap", "Light one thing most, and let the eye go there first", "Give the film two or three colours, and keep one strong colour for the thing that matters", "Light changes when the story turns: lamps go out, a door opens, the sun comes up", "A dark scene still needs one bright edge, so that faces and hands can be read on a phone"],
    weak: "A cinematic, beautiful, dramatic room.", strong: "One bulb over the kitchen table. The rest of the house is blue, and the front door stands open.",
    test: "Make the picture grey. You still see at once where to look.", never: "Every scene in the same golden evening light." },
  { id: "place", label: "Place", asks: "Why does this happen here and nowhere else?",
    says: { goal: `Do not only show the subject. Give it a place, a time of day, a goal, and someone or something to meet.`, change: `Change the world, light or camera between shots, and keep the main character the same in every shot.` },
    does: ["Choose a place that works against the person: a secret in a full train, a goodbye in a noisy kitchen", "Three exact things make a place: one that is old, one that is broken and one that belongs to somebody", "Weather and time go on between scenes. What was wet is drying"],
    weak: "A street in a village.", strong: "The lane behind the sweet shop, just after rain. One shoe is drying on the wall.",
    test: "Somebody who knows such a place nods.", never: "A place that is only a background, and that nobody touches." },
  { id: "sound", label: "Sound and music", asks: "What do we hear that we do not see yet?",
    says: { cause: `A sound belongs to something that we see happen: a door, a step, a thing that falls. Never use one only because the shot changes.` },
    does: ["Every place has its own quiet sound: a fan, crickets, far traffic. It goes on under the cut", "The next scene may be heard a moment before it is seen", "Music comes in late and leaves before the most important line. Silence is the strongest sound, once in a film", "Music goes down under every voice", "A sound that comes back means something: the first time it is only there, the third time it hurts"],
    weak: "A whoosh on every cut, and the same music from the first second to the last.", strong: "The fan has been turning all the time. When she reads the letter, it stops.",
    test: "Close your eyes. You know where you are, and when it gets serious.", never: "Music that says how to feel before anything has happened." },
  { id: "cut", label: "The cut", asks: "When has the viewer seen enough?", says: {},
    does: ["Cut on a movement, a look or a word, and into the next thought. Not when the line is over, but when it has landed", "Come into a scene late and leave it early", "Shots get shorter towards the peak. The peak itself is held longer than feels right", "A hard cut is normal. A dissolve means that time has passed. Any other effect needs a reason in the story", "After a strong line, stay on the listener for a breath"],
    weak: "Every shot is four seconds long, with a wipe between them.", strong: "Three quick shots of a search, and then six seconds on a face that has found it.",
    test: "Tap along with the cuts. The rhythm changes where the story changes.", never: "A cut that hides that nothing happens." },
];
/** The way from a feeling to a picture, as a start. Feelings can also go against the picture: a cheerful song in an empty house. */
export const MOMENTS = [
  { feeling: "Alone, lost", frame: "Wide, the person small and low", move: "Slowly back, or none", light: "Cold, one far warm window", body: "Still, arms close, looks at things and not at people", sound: "One small sound in a big space" },
  { feeling: "Afraid", frame: "Close, with something dark behind", move: "Very slowly in", light: "Low, from one side", body: "Breath first, then eyes, then nothing", sound: "The usual sound of the place stops" },
  { feeling: "Angry", frame: "Medium to close, straight on", move: "None, or a short shake", light: "Hard, with deep shadows", body: "Slower and quieter than expected, then once too fast", sound: "Dry, near, no music" },
  { feeling: "Tender", frame: "Both in one frame, close", move: "Slowly in", light: "Soft and warm, from a window", body: "A hand does something small for the other", sound: "The room, and a few notes late" },
  { feeling: "Funny", frame: "Wide enough to see the whole body", move: "None. The joke moves, the camera does not", light: "Bright and even", body: "Serious about something silly, then a pause", sound: "Silence just before the laugh" },
  { feeling: "Proud, brave", frame: "Low, with sky", move: "Up or slowly in", light: "From behind, a bright edge", body: "Stands up last, after everybody else gave up", sound: "Music comes in with the step, not before it" },
  { feeling: "Secret", frame: "Over a shoulder, or past a door", move: "Sideways, as if by chance", light: "Dark, with light on the hands", body: "Looks where nobody should look", sound: "Whispers, with the outside world loud" },
  { feeling: "Relief", frame: "From close to wide", move: "Back and up", light: "Opens, gets warmer", body: "Shoulders fall before the smile", sound: "The sound of the place comes back" },
];

const held = (v, full) => v.replace("{held}", full ? ", or in holds," : "");
/** One rule for a question to the model, as a line: say("story", "chain"). */
export const say = (craft, id, { full = false } = {}) => { const rule = CRAFT.find((c) => c.id === craft)?.says[id]; if (!rule) throw new Error(`film-craft.js has no rule ${craft}.${id}`); return `- ${held(rule, full)}`; };
/** The rules of some crafts as short text, for your own question to a model. All of them when none is named. */
export const craftRules = (ids = CRAFT.map((c) => c.id)) => CRAFT.filter((c) => ids.includes(c.id)).map((c) => `${c.label.toUpperCase()}: ${c.asks}\n${c.does.map((d) => `- ${d}.`).join("\n")}\n- Never: ${c.never}`).join("\n\n");
/** The page for the skills. */
export const craftPage = () => `# The craft of a film\n\nMade by \`build.mjs\` from \`scene-library/film-craft.js\`. Do not edit it by hand.\n\n${CRAFT.map((c) => `- [${c.label}](#${c.label.toLowerCase().replaceAll(" ", "-")}): ${c.asks}`).join("\n")}\n- [From a feeling to a picture](#from-a-feeling-to-a-picture)\n\n${CRAFT.map((c) => `## ${c.label}\n\n**${c.asks}**\n\n${[...Object.values(c.says).map((v) => held(v, false)), ...c.does.map((d) => `${d}.`)].map((v) => `- ${v}`).join("\n")}\n\n- **Weak:** ${c.weak}\n- **Strong:** ${c.strong}\n- **It holds when:** ${c.test}\n- **Never:** ${c.never}`).join("\n\n")}\n\n## From a feeling to a picture\n\nA start, not a law. Sometimes the picture says the opposite of the feeling, and that is stronger.\n\n| Feeling | Frame | Camera | Light | Body | Sound |\n| --- | --- | --- | --- | --- | --- |\n${MOMENTS.map((f) => `| ${f.feeling} | ${f.frame} | ${f.move} | ${f.light} | ${f.body} | ${f.sound} |`).join("\n")}\n\nWords such as shot, effect "none", level and camera "scene" are those of a Scene Library recipe. In another tool, use what it has for the same thing.\n`;
