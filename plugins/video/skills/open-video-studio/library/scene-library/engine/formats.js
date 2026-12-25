// The shapes of short videos that people ask for by name: formats, advert shapes, ways of telling, and sets for a presenter.
// Data only. template names a template that has this shape, world a place, and style, closed and format are values of a recipe.
const F = (id, label, family, about, format, seconds, style, closed, template, rules, more = {}) => ({ id, label, family, about, format, seconds, style, closed, template, rules, ...more });
export const PRESENTERS = [
  { id: "studio", label: "Creator studio", about: "Dark walls, soft coloured lights and a glowing lamp", world: "creatorstudio", framings: ["medium", "close"], seated: false },
  { id: "desk", label: "Desk and wooden wall", about: "A teacher behind a desk with a laptop and a cup", world: "studydesk", framings: ["medium", "medium", "close"], seated: true },
  { id: "podcast", label: "Podcast room", about: "Foam panels, a line of light and a microphone on an arm", world: "podcastroom", framings: ["medium", "medium", "close"], seated: true },
];
export const DELIVERIES = [
  { id: "informal", label: "Casual narrator", about: "First person, quick and warm, straight to the viewer", style: "narrator", closed: "punch" },
  { id: "tutorial", label: "Teacher", about: "Calm and clear, one step after another", style: "host", closed: "clean" },
  { id: "story", label: "Told story", about: "Tension first, then the answer", style: "storyteller", closed: "soft" },
  { id: "characters", label: "Characters talk", about: "Two or more people talk to each other, and nobody explains", style: "characters", closed: "names" },
];
export const REELS = [
  F("talking-head", "Talking head", "presenter", "One person, straight to the camera", "vertical", 45, "host", "punch", "talk-to-camera", ["The first line is the hook, and the camera is close.", "One idea in each shot, in the first person.", "Change between a medium and a close picture, and show the thing itself every third shot."], { presenter: "studio" }),
  F("desk-lecture", "Desk lecture", "presenter", "A teacher explains one thing", "vertical", 90, "host", "clean", "desk-lesson-compound", ["Say what it is, give one example, name the usual mistake, and end with one line to remember.", "Calm voice, and numbers on the screen."], { presenter: "desk" }),
  F("webinar", "Mini-class", "presenter", "Presenter and pictures in turn, in numbered parts", "wide", 300, "hostexplainer", "clean", "mini-class-sleep", ["Say the parts in one line first.", "Each part has a number and an example that can be seen.", "End with the parts again, and one next step."], { presenter: "studio" }),
  F("podcast", "Podcast clip", "presenter", "The best minute of a long talk", "vertical", 60, "characters", "karaoke", "podcast-clip-advice", ["Start in the middle of the talk.", "One strong opinion, told as a story.", "No other pictures. The faces hold it."], { presenter: "podcast" }),
  F("reaction", "Reaction", "presenter", "A claim, an honest face, and the true answer", "vertical", 45, "host", "keypop", "reaction-to-a-claim", ["Show the claim in its own words.", "React first, then answer with one fact that you can prove."], { presenter: "studio" }),
  F("explainer", "Narrated explainer", "narrated", "A voice explains one thing", "vertical", 45, "hostexplainer", "punch", "why-you-yawn", ["A question, three clear parts, one surprise.", "Every line has its own picture."]),
  F("tutorial", "Step by step", "narrated", "Numbered steps to follow along", "vertical", 60, "narrator", "box", "chai-recipe", ["What you need, then the steps, then the result.", "Each step can be done before the next one starts."]),
  F("documentary", "Documentary", "narrated", "A true story with sources", "wide", 600, "narrator", "clean", "around-the-world-first", ["Open in the middle, then go back.", "Chapters that each change the story.", "Only facts that can be checked, with their source."]),
  F("epic", "Epic tale", "story", "One event from an old story, true to its source", "vertical", 60, "narrator", "karaoke", "nachiketa-aur-yam", ["One event only, as the source tells it.", "Names, places and words are not invented.", "The lesson comes from what happens."]),
  F("verse", "A verse and its meaning", "story", "A real verse, what it says, and today", "vertical", 60, "storyteller", "keyword", "ek-shlok-ek-baat", ["Quote it exactly, and say where it is from.", "Explain it in simple words, then show it in an ordinary day."]),
  F("life-story", "Life story", "story", "Ordinary people in a real place", "vertical", 45, "characters", "names", "same-berth", ["A place that can be recognised.", "A turn or a warm ending in the last part."]),
];
const A = (id, label, goal, about, template, beats) => ({ id, label, goal, about, template, beats: beats.map(([role, seconds, words, does]) => ({ role, seconds, words, about: does })) });
export const ADS = [
  A("problem-solution", "Problem and answer", "sell", "Name the pain, show the way out, ask", "tangled-cable-advert", [["hook", 3, 8, "The problem in one hard line"], ["problem", 7, 18, "The moment when it hurts"], ["answer", 14, 32, "The way out, and the one best reason"], ["request", 5, 10, "One thing to do"]]),
  A("list", "Top things", "teach", "A number is promised, and kept", "host-three-tips", [["hook", 3, 9, "Say how many"], ["first", 8, 20, "The most surprising one"], ["second", 8, 20, "The next one"], ["third", 8, 20, "The strongest one"], ["request", 5, 10, "Save or follow"]]),
  A("before-after", "Before and after", "sell", "How it was, what changed, how it is", "before-after", [["before", 6, 16, "Honest and exact"], ["turn", 8, 20, "The one change"], ["after", 10, 24, "The result that can be seen"], ["request", 5, 10, "An invitation"]]),
  A("how-to", "How to", "teach", "The question, the steps, the result", "explain-steps", [["question", 4, 10, "In the viewer's own words"], ["step", 8, 20, "Clear and possible"], ["step", 8, 20, "The next one"], ["result", 8, 20, "What they have now"], ["request", 4, 9, "Follow or save"]]),
  A("myth-truth", "Myth and truth", "known", "A belief, why it is wrong, what is true", "myth-fact", [["myth", 4, 10, "As people say it"], ["why", 10, 24, "One reason or number"], ["truth", 10, 24, "What to do instead"], ["request", 5, 10, "Follow for more"]]),
  A("pov", "You are there", "keep", "The viewer is inside the moment", "pov-first-salary", [["place", 3, 9, "You are in it"], ["tension", 8, 20, "What is at stake"], ["turn", 12, 28, "What happens"], ["request", 4, 9, "Is this you?"]]),
  A("storytime", "It happened to me", "keep", "A short true story with a turn", "storytime-wrong-bus", [["hook", 3, 10, "In the middle of it"], ["place", 8, 20, "Who, where, and what could be lost"], ["turn", 10, 24, "What nobody expected"], ["lesson", 6, 16, "What stays, and the next part"]]),
  A("versus", "This or that", "teach", "Two sides and a fair winner", "window-or-aisle", [["hook", 3, 9, "Both names and a question"], ["one", 8, 20, "Its best side"], ["other", 8, 20, "Its best side"], ["verdict", 8, 18, "The winner, for whom, and why"], ["request", 4, 9, "Ask for their choice"]]),
  A("hot-take", "Unpopular opinion", "known", "A bold line, defended quickly", "hot-take-meetings", [["take", 3, 10, "No softening"], ["why", 12, 28, "One case that proves it"], ["better", 8, 18, "What to do instead"], ["request", 4, 9, "Agree or not?"]]),
  A("mistakes", "Mistakes", "teach", "Three mistakes and the way out of each", "three-plant-mistakes", [["hook", 3, 9, "How many, and what they ruin"], ["first", 8, 20, "Mistake and answer"], ["second", 8, 20, "Mistake and answer"], ["third", 8, 20, "The worst one"], ["request", 4, 9, "Save this"]]),
];
