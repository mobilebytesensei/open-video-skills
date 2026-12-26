// What people do in an epic: bows, conches, maces, blessing, teaching, sitting with crossed legs. Each action is a pose for a time, like all actions of the library.
// The epic body also reads legs (lotus, kneel, seat, lunge), hands (bless, teach, fist), bow (pull, loose, fire) and bowed. Other bodies leave those out and still move well.
export default ({ clamp, ease, seg }) => {
  const TAU = Math.PI * 2, beat = (t, length) => (((t % length) + length) % length) / length, wave = (t, speed, size) => Math.sin(t * speed * TAU) * size, FISTS = [1, 1];
  const mix = (a, b, k) => a + (b - a) * k, between = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  return {
    /** Stands with the bow in the right hand. */
    "hold-bow": (t) => ({ bow: { pull: 0, loose: true }, right: [0.98, 0.02], left: [-0.62, 0.3], fist: FISTS, smile: 0.2, look: [0.3 + wave(t, 0.11, 0.2), -0.05] }),
    /** Takes aim, draws, holds the breath, and lets go. */
    "draw-bow": (t) => { const k = beat(t, 3.4), pull = seg(k, 0.12, 0.42, ease.inOut), off = k > 0.72, back = seg(k, 0.72, 0.8, ease.out) * (1 - seg(k, 0.9, 1)); return { legs: "lunge", bow: { pull: off ? 0 : pull, loose: off }, right: [1.18, -0.27], left: off ? [mix(-0.12, -0.72, back), -0.34 - 0.1 * back] : between([0.86, -0.26], [-0.12, -0.34], pull), fist: FISTS, look: [0.95, -0.05], lid: 0.12 * pull, brow: -0.5, smile: -0.1, lean: -0.05 * pull + 0.03 * back, squash: 1 + (off ? Math.sin(k * 160) * 0.004 : 0) }; },
    /** The bow slips out of the hand, and the hero sits down. Once, not again and again. */
    "drop-bow": (t) => { const k = seg(t, 0.5, 1.6, ease.inOut), d = seg(t, 1.3, 2.3, ease.inOut); return { ...(k < 0.75 && { bow: { pull: 0, loose: true } }), ...(d > 0.02 && { sit: d, legs: "seat" }), right: between([0.98, 0.02], [0.52, 0.34], Math.max(k, d)), left: between([-0.62, 0.3], [-0.2, -0.38], d), look: [0, 0.75 * k], lid: 0.3 * k, brow: 0.9 * k, smile: -0.6 * k, bowed: d, turn: 0.05 * d }; },
    /** Lifts the conch with both hands, and blows it. */
    "blow-conch": (t) => { const k = seg(t, 0.1, 0.7, ease.inOut), blow = seg(t, 0.8, 1.1); return { left: between([-0.4, 0.2], [-0.1, -0.44], k), right: between([0.5, 0.2], [0.2, -0.47], k), look: [0.1, -0.5 * k], lid: 0.75 * blow, round: 1, smile: 0, open: 0.05, lean: -0.07 * k, squash: 1 + 0.02 * blow + wave(t, 5, 0.003) * blow, brow: 0.2, prop: "conch", fist: FISTS }; },
    /** The right hand is raised with the palm to the front: do not be afraid. */
    bless: (t) => { const k = seg(t, 0, 0.6, ease.inOut); return { right: between([0.62, 0.3], [0.7, -0.14], k), left: [-0.5, 0.3], hands: ["open", k > 0.35 ? "bless" : "open"], smile: 0.75, lid: 0.16, look: [0, 0.12], turn: wave(t, 0.12, 0.012) }; },
    /** Speaks and shows a thought with thumb and finger. */
    teach: (t) => { const k = seg(t, 0, 0.5, ease.inOut); return { right: between([0.62, 0.3], [0.56 + wave(t, 0.3, 0.06), -0.06 + wave(t, 0.43, 0.05)], k), left: [-0.56 + wave(t, 0.21, 0.04), 0.16], hands: ["open", k > 0.35 ? "teach" : "open"], open: 0.1 + 0.4 * Math.abs(Math.sin(t * 8) * Math.sin(t * 3.1)), smile: 0.6, look: [0.35, 0.05], lean: wave(t, 0.16, 0.014) }; },
    /** Sits with crossed legs, the eyes closed, the hands on the knees. */
    meditate: (t) => ({ sit: 1.25, legs: "lotus", left: [-0.96, 0.24], right: [0.96, 0.24], hands: ["teach", "teach"], lid: 1, smile: 0.4, squash: 1 + wave(t, 0.16, 0.008), look: [0, 0] }),
    /** Sits with crossed legs and listens. */
    "sit-low": (t) => ({ sit: 1.25, legs: "lotus", left: [-0.34, 0.26], right: [0.34, 0.26], smile: 0.35, look: [0.35 + wave(t, 0.1, 0.12), -0.1], turn: wave(t, 0.13, 0.015) }),
    /** Sits with crossed legs and speaks. */
    "speak-low": (t) => ({ sit: 1.25, legs: "lotus", left: [-0.42, 0.24], right: [0.56 + wave(t, 0.31, 0.1), -0.02 + wave(t, 0.44, 0.1)], hands: ["open", "teach"], open: 0.1 + 0.42 * Math.abs(Math.sin(t * 8.4) * Math.sin(t * 3.3)), smile: 0.5, look: [0.4, 0], lean: wave(t, 0.2, 0.014) }),
    /** Sinks down with the head in the hand. */
    despair: (t) => ({ sit: 1, legs: "seat", left: [-0.16, -0.36], right: [0.42, 0.3], look: [0.1, 0.9], bowed: 1, lid: 0.4, brow: 1, smile: -0.75, turn: 0.05 + wave(t, 0.22, 0.012), squash: 0.99 + wave(t, 0.3, 0.008) }),
    /** Goes down and touches the feet of an elder. */
    "touch-feet": (t) => { const k = seg(t, 0.1, 0.9, ease.inOut) * (1 - seg(t, 2.4, 3.2, ease.inOut)); return { ...(k > 0.05 && { sit: 1.25 * k, legs: "kneel" }), lean: 0.62 * k, right: between([0.62, 0.3], [0.86, 0.5], k), left: between([-0.62, 0.3], [0.3, 0.5], k), look: [0.4 * k, 0.8 * k], lid: 0.6 * k, smile: 0.4 }; },
    /** Holds the reins of the horses. */
    reins: (t) => ({ left: [-0.16 + wave(t, 1.1, 0.03), 0.04 + wave(t, 1.6, 0.04)], right: [0.4 + wave(t + 0.2, 1.1, 0.03), 0.02 + wave(t + 0.1, 1.6, 0.04)], fist: FISTS, look: [0.75, 0], y: -Math.abs(wave(t, 1.6, 4)), lean: 0.04, smile: 0.5 }),
    /** Cuts with a sword. */
    "swing-sword": (t) => { const k = beat(t, 1.3), up = seg(k, 0, 0.34, ease.inOut), cut = seg(k, 0.36, 0.52, ease.out), rest = seg(k, 0.74, 1, ease.inOut), a = clamp(cut - rest); return { legs: "lunge", right: [mix(0.8, 0.5, up) + 0.62 * a, mix(-0.02, -0.82, clamp(up - rest)) + 0.74 * a], left: [-0.52, 0.02], fist: FISTS, propTurn: mix(0.2, -0.7, clamp(up - rest)) + 2.2 * a, lean: -0.08 * up + 0.24 * a, look: [0.9, 0], brow: -0.8, smile: -0.3, open: 0.4 * a, prop: "royal-sword" }; },
    /** Swings a heavy mace from the shoulder. */
    "swing-mace": (t) => { const k = beat(t, 1.9), up = seg(k, 0, 0.42, ease.inOut), hit = seg(k, 0.45, 0.6, ease.in), rest = seg(k, 0.78, 1, ease.inOut), a = clamp(hit - rest); return { legs: "lunge", right: [mix(0.76, 0.42, up) + 0.6 * a, mix(0, -0.74, clamp(up - rest)) + 0.86 * a], left: [mix(-0.5, -0.1, up), -0.04], fist: FISTS, propTurn: mix(0.1, -0.9, clamp(up - rest)) + 2.7 * a, lean: -0.12 * up + 0.32 * a, look: [0.85, 0.1], brow: -0.9, smile: -0.4, open: 0.25 + 0.4 * a, squash: 1 - 0.05 * a, prop: "mace" }; },
    /** Stands with the mace on the shoulder. */
    "shoulder-mace": (t) => ({ right: [0.52, -0.16], left: [-0.5, 0.2], fist: FISTS, propTurn: 0.5, look: [0.2, -0.2], smile: 0.1, brow: -0.3, squash: 1.02 + wave(t, 0.3, 0.008), prop: "mace" }),
    /** Raises the arm, and the discus turns on the finger. */
    "raise-discus": (t) => { const k = seg(t, 0, 0.6, ease.back); return { right: between([0.6, 0.2], [0.66, -0.92], k), left: [-0.56, 0.26], fist: FISTS, look: [0.4, -0.5 * k], brow: -0.5, smile: 0, squash: 1.02, prop: "discus" }; },
    /** Folds the arms. */
    "arms-folded": (t) => ({ left: [0.34, -0.02], right: [-0.3, 0.03], smile: 0.05, brow: -0.2, look: [0.2 + wave(t, 0.09, 0.3), 0], squash: 1.01 + wave(t, 0.26, 0.006) }),
    /** Hears somebody out: hands together, now and then a small nod. */
    listen: (t) => { const nod = Math.max(0, Math.sin(clamp(beat(t, 3.7) / 0.24) * Math.PI)); return { left: [-0.2, 0.16], right: [0.2, 0.15], look: [0.6, 0.1 + 0.3 * nod], turn: 0.02 * nod, smile: 0.25, brow: 0.15, lean: 0.03 }; },
    /** Opens both arms, and shows what is great. */
    reveal: (t) => { const k = seg(t, 0.1, 1.2, ease.inOut); return { left: between([-0.5, 0.2], [-1.1, -0.38], k), right: between([0.5, 0.2], [1.1, -0.38], k), hands: k > 0.5 ? ["bless", "bless"] : ["open", "open"], look: [0, -0.35 * k], lid: 0.1, smile: 0.5, squash: 1 + 0.03 * k }; },
    /** Looks at something far away under the hand. */
    "look-far": (t) => ({ right: [0.34, -0.62], left: [-0.54, 0.24], look: [0.85 + wave(t, 0.12, 0.12), -0.15], lid: 0.25, brow: -0.2, smile: 0.1, lean: 0.05 }),
    /** Writes on a leaf on the knees. */
    write: (t) => ({ sit: 1.25, legs: "lotus", left: [-0.3, 0.22], right: [0.2 + wave(t, 0.4, 0.12) + wave(t, 3.1, 0.02), 0.2 + wave(t, 2.6, 0.02)], fist: [0, 1], look: [wave(t, 0.4, 0.35), 0.8], smile: 0.3, prop: "quill" }),
    /** Plays the flute. */
    "play-flute": (t) => ({ left: [0.02, -0.4 + wave(t, 1.4, 0.012)], right: [0.5, -0.42 + wave(t + 0.2, 1.7, 0.014)], propTurn: 0, look: [-0.25, 0.25], lid: 0.62, smile: 0.55, turn: wave(t, 0.24, 0.03), lean: wave(t, 0.24, 0.02), tilt: -0.05, prop: "flute" }),
    /** Lifts something great over the head with one hand. */
    "lift-high": (t) => ({ right: [0.36, -1.1 + wave(t, 0.4, 0.01)], left: [-0.5, 0.18], hands: ["open", "bless"], look: [0.15, -0.6], smile: 0.6, squash: 1.02 }),
    /** Throws dice and leans forward. */
    "throw-dice": (t) => { const k = beat(t, 2.6), shake = k < 0.45 ? Math.sin(t * 34) * 0.05 : 0, go = seg(k, 0.46, 0.6, ease.out) * (1 - seg(k, 0.86, 1)); return { sit: 1.25, legs: "lotus", right: [0.4 + 0.5 * go, -0.14 + shake + 0.3 * go], left: [-0.4, 0.26], fist: [0, go > 0.4 ? 0 : 1], lean: 0.1 * go, look: [0.6, 0.3 + 0.3 * go], smile: 0.7, brow: -0.35 }; },
  };
};
