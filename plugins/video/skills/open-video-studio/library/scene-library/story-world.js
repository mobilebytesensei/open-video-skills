// Some parts belong to one old story: the people of the Gita and the Ramayana, their places and their things. They have the tag "epic".
// A model or a script may only use them when the film is about that story. Without this, a girl called Lakshmi in a film about a lost phone would be drawn as the goddess.
import { parts } from "./engine/draw.js";

export const EPIC = "epic";
/** Kinds of film that are about old and holy stories. */
const KINDS = ["devotional"];
const GODS = "krishna|rama?|shiva?|vishnu|ganesha?|ganpati|hanuman|brahma|indra|lakshmi|saraswati|durga|parvati|sita|radha|kali|surya|balaram|vitthal|narayan", DEV = "कृष्ण|राम|शिव|विष्णु|गणेश|गणपति|हनुमान|ब्रह्मा|इंद्र|इन्द्र|लक्ष्मी|सरस्वती|दुर्गा|पार्वती|सीता|राधा|काली|नारायण";
/** Words that only stand in a request about these stories. A single name such as Radha, Lakshmi or Gita is not enough, because people are called that too. */
const TOLD = [
  "bh?aga?v[ae]d|bhagw?at|maha?bh?arat|ramaya?n|kurukshetra|hastinapur|indraprastha|pandav|kaurav|vanaras?\\b|rakshas|mytholog|hindu (?:god|epic|stor)|holy (?:book|stor)|dashrath|dasharath|duryodhan|draupadi|dhritarashtra|bh?ishma|ashwatthama|ashvatthama|abhimanyu|kumbhakarn|meghnad|vibhishan|jatayu|ravana?\\b|hanuman|valmiki|panchavati|ashok(?:a)? vatika|geeta saar|gita (?:chapter|verse|teaching|shlok|jayanti)|(?:the|of) (?:gita|geeta)\\b",
  `(?:lord|god|goddess|bh?agw?[ae]?v?an|shri|shree|sri|maa|devi)\\s+(?:${GODS})\\b`, "krishna\\b.{0,40}\\b(?:arjun|radha|sudama|yashoda|kans)|(?:arjun|radha|sudama|yashoda)a?\\b.{0,40}\\bkrishna", "\\bra+m[a]?\\b.{0,30}\\b(?:sita|lakshman|laxman)|\\bsita\\b.{0,30}\\bram[a]?\\b",
  "महाभारत|रामायण|रामचरित|भगवद्|भागवत|श्रीमद्|कुरुक्षेत्र|हस्तिनापुर|पांडव|पाण्डव|कौरव|वानर|राक्षस|पौराणिक|दुर्योधन|द्रौपदी|धृतराष्ट्र|भीष्म|अश्वत्थामा|कुंभकर्ण|मेघनाद|विभीषण|जटायु|रावण|हनुमान|वाल्मीकि|अशोक वाटिका|गीता (?:का|के|की|में|सार|उपदेश|जयंती|अध्याय|श्लोक)",
  `(?:भगवान|देवी|माता|माँ|प्रभु|श्री)\\s*(?:${DEV})`, "कृष्ण.{0,40}(?:अर्जुन|राधा|सुदामा|यशोदा|कंस)|(?:अर्जुन|राधा|सुदामा|यशोदा).{0,40}कृष्ण", "राम.{0,30}(?:सीता|लक्ष्मण)|सीता.{0,30}राम",
].map((v) => new RegExp(/[a-z]/.test(v) ? `(?<![\\p{L}\\p{M}])(?:${v})` : v, "iu"));

const values = (v, visit) => { if (typeof v === "string") visit(v); else if (v && typeof v === "object") Object.values(v).forEach((q) => values(q, visit)); };
/** Is this about one of the old stories? kind: the kind of film. text: what the person wrote. uses: a series, a change, a template or a recipe, which may name such a part by its id. */
export const isEpic = ({ kind = "", text = [], uses = [] } = {}, p = parts()) => {
  if (KINDS.includes(kind)) return true; const said = [text].flat(9).filter(Boolean).join("\n"); if (TOLD.some((t) => t.test(said))) return true;
  const ids = new Set([...p.characters, ...p.worlds, ...p.scenes].filter((v) => v.tags?.includes(EPIC)).map((v) => v.id)); let found = false; if (ids.size) values(uses, (v) => { found ||= ids.has(v); }); return found;
};
/** parts(), without the parts of the old stories when the film is not about one. */
export const partsFor = (about) => {
  const p = parts(), plain = (v) => !v.tags?.includes(EPIC); if (p.characters.every(plain) && p.worlds.every(plain) && p.scenes.every(plain) && p.props.every((v) => plain(p.propInfo[v] || {}))) return p;
  return isEpic(about, p) ? p : { ...p, characters: p.characters.filter(plain), worlds: p.worlds.filter(plain), scenes: p.scenes.filter(plain), props: p.props.filter((v) => plain(p.propInfo[v] || {})) };
};
