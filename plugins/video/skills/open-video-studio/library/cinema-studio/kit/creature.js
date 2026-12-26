// Animals and birds as actors of a film: the same moves, looks, feelings and lines as people, so the camera and the director need no other words.
import * as THREE from "three"; import { Actor, keys, wayOf } from "./act.js"; import { clamp, mix, noise, smooth } from "./field.js";
const V = (...a) => new THREE.Vector3(...a), UP = V(0, 1, 0), MAKERS = { jatayu: ["jatayu.js", "makeJatayu"], deer: ["deer.js", "makeDeer"], horse: ["horse.js", "makeHorse"], elephant: ["elephant.js", "makeElephant"], garuda: ["garuda.js", "makeGaruda"], kabandha: ["kabandha.js", "makeKabandha"] };
/** Feelings of kit/feel.js in the words of the animals. */
const FEEL = { sad: "sad", crying: "sad", shame: "sad", worried: "sad", desperate: "pain", pain: "pain", tired: "tired", sleep: "tired", angry: "angry", menace: "angry", resolve: "proud", proud: "proud", scared: "afraid", surprised: "afraid", suspense: "afraid", tender: "kind", devotion: "kind", joytears: "kind", happy: "kind", hopeful: "kind" };
/** Poses of people in the words of the animals. The first one that the animal knows is used. */
const POSE = { easy: ["stand"], hero: ["guard", "show", "stand"], fight: ["guard", "rear", "listen"], bow: ["graze", "kneel", "stand"], kneel: ["kneel", "heal", "rest", "stand"], touch: ["heal", "kneel", "stand"], lie: ["rest", "lie", "stand"], fall: ["rest", "lie", "stand"], knees: ["rest", "lie", "stand"], ground: ["rest", "lie", "stand"], heels: ["rest", "lie", "stand"], sit: ["rest", "lie", "stand"], hover: ["fly", "stand"], fly: ["fly", "gallop", "stand"] };

/** bulk: metres round it that no lens and no person may enter. wider: how much more room its pictures need than those of a person. */
const SIZE = { kabandha: { bulk: 1.2, wider: 3.2 }, elephant: { bulk: 1.5, wider: 2.3 }, horse: { bulk: 0.8, wider: 1.5 }, garuda: { bulk: 0.7, wider: 1.2 }, jatayu: { bulk: 0.6, wider: 1 }, deer: { bulk: 0.5, wider: 1 } };
/** c: { beast: "jatayu" | "deer" | "horse" | "elephant" | "garuda" | "kabandha", ...what its maker takes }. */
export const makeCreature = async ({ beast, ...more }) => {
  const m = MAKERS[beast]; if (!m) throw new Error(`There is no animal ${beast}: ${Object.keys(MAKERS).join(", ")}`); const body = (await import(`./beasts/${m[0]}`))[m[1]](more), group = new THREE.Group(), chest = { world: new THREE.Quaternion() }; group.add(body.group); body.group.traverse((o) => { if (o.isMesh) o.frustumCulled = false; });
  return { Actor: Creature, ...SIZE[beast], beast, body, group, spec: {}, cloths: [], extra: {}, height: body.height, bone: () => chest, solve() {}, update() {} };
};

export class Creature {
  constructor(name, figure, { moves = [], lines = [], seed = 1 } = {}) {
    Object.assign(this, { name, figure, lines, seed, scale: 1, k: { jatayu: 0.8, garuda: 1.1 }[figure.beast] || 1.3 }); const all = moves.map((m) => ({ at: 0, ...m })).sort((a, b) => a.at - b.at), pick = (key, first) => { const l = all.filter((m) => m[key] !== undefined); return l.length && l[0].at <= 0 ? l : [{ at: -9, ...first }, ...l]; };
    this.poses = pick("stand", { stand: "stand" }); this.looks = pick("look", { look: "ahead" }); this.feels = pick("feel", { feel: "calm" }); this.lifts = pick("lift", { lift: 0 }); this.turns = pick("turn", { turn: 0 }); this.hands = all.filter((m) => m.hands); this.path = wayOf(all, this.k); figure.body.set(0); this.eyes = figure.body.spot("eyes").clone();
  }
  ground(t, stage) { return Actor.prototype.ground.call(this, t, stage); }
  pose(t, stage) {
    const g = this.ground(t, stage), f = this.figure, last = (l) => l.findLast((m) => m.at <= t) || l[0], [a, b, w] = keys(this.lifts, t, 1.2), up = mix(a.lift, b.lift, w), line = this.lines.find((l) => t >= l.at && t < l.at + l.seconds + 0.15), at = line ? Math.max(0, (t - line.at) * 30) : 0, voice = line ? line.lips?.length ? line.lips[Math.min(line.lips.length - 1, Math.floor(at))][0] : 0.35 + 0.35 * noise(t * 7, this.seed) : 0;
    this.up = up; this.now = { t, g, tilt: 0, mouth: clamp(voice) * 0.8 }; f.group.children[0].position.copy(g.p).setY(up); f.group.children[0].rotation.y = g.turn; f.bone().world.setFromAxisAngle(UP, g.turn); const p = last(this.poses); this.want = { hands: this.hands.length ? last(this.hands).hands : "rest", p, feel: FEEL[last(this.feels).feel] || "calm" }; this.draw(t, [0, 0]);
  }
  draw(t, look) {
    const { p, feel, hands } = this.want, { body } = this.figure, { walk } = this.now.g, names = [p.stand, ...(POSE[p.stand] || []), "stand"], still = names.find((n) => body.poses.includes(n)), o = { look, feel, mouth: this.now.mouth };
    if (walk?.on > 0.02 && !(this.up > 0.3)) { const m = walk.m, far = walk.u * m.long, go = m.long / m.seconds; Object.assign(o, ["jatayu", "garuda", "kabandha"].includes(this.figure.beast) ? { pose: "walk", far } : { go, far }); } else if (still === "stand" && this.up < 0.3 && body.poses.includes({ namaste: "namaste", bless: "bless", vow: "bless" }[hands])) o.pose = { namaste: "namaste", bless: "bless", vow: "bless" }[hands]; else if (still === "stand" && this.now.mouth > 0 && body.poses.includes("speak")) o.pose = "speak"; else o.pose = this.up > 0.3 && body.poses.includes("fly") && !["fly", "glide", "land"].includes(still) ? "fly" : still;
    // A pose with its own beginning, such as rearing up, starts when it was asked for
    body.set(["rear", "rest", "lie", "grab", "hurt"].includes(o.pose) ? Math.max(0, t - Math.max(0, p.at)) : t, o);
  }
  head(t, stage) {
    const goal = (l) => (Array.isArray(l) ? V(...l) : l === "down" ? V(0, 0.1, 1.2).applyAxisAngle(UP, this.now.g.turn).add(this.now.g.p) : l === "up" ? V(0, 6, 4).applyAxisAngle(UP, this.now.g.turn).add(this.now.g.p) : (l !== "ahead" && l !== "away" && stage?.spot(l, "eyes", t)) || V(0, this.eyes.y + this.up - 0.1, 6).applyAxisAngle(UP, this.now.g.turn).add(this.now.g.p)), [a, b, w] = keys(this.looks, t, 0.7), eyes = this.spot("eyes");
    const way = (q) => { const d = q.sub(eyes); let yaw = (Math.atan2(d.x, d.z) - this.now.g.turn) % (Math.PI * 2); if (yaw > Math.PI) yaw -= Math.PI * 2; if (yaw < -Math.PI) yaw += Math.PI * 2; return [clamp(yaw, -1.2, 1.2), clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.7, 0.7)]; }, A = way(goal(a.look)), B = way(goal(b.look)), life = 0.05; this.draw(t, [0, 1].map((i) => mix(A[i], B[i], w) + life * noise(t * 0.5, this.seed + 30 + i))); void smooth;
  }
  arms() {} fingers() {} face() {}
  /** Where a part of the animal is in the room. Names that people have, such as handR, become the nearest part. */
  spot(part) { const names = { shoulderL: "back", shoulderR: "back", cheekL: "head", cheekR: "head", handL: "chest", handR: "chest" }, b = this.figure.body; if (part === "feet") return this.now ? this.now.g.p.clone().setY(this.up + 0.05) : V(); let p; try { p = b.spot(names[part] || part); } catch { p = b.spot("eyes"); } const g = this.now?.g || { p: V(), turn: 0 }; return p.clone().applyAxisAngle(UP, g.turn).add(g.p).add(V(0, this.up || 0, 0)); }
}
