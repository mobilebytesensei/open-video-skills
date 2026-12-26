#!/usr/bin/env node
// Pictures of the tall characters on one scale, to compare their heights.
//   node heights.mjs                          everybody: height-chart.png
//   node heights.mjs --who tall-sheru,tall-hirani --out pair.png     --size 1600x1800   --title "Sheru and Hirani"   --face love   --font file.ttf   --plain (no lines and heights)
import { writeFileSync } from "node:fs"; import { resolve } from "node:path";
import { open, stop } from "./browser.mjs";
const args = process.argv.slice(2), o = { who: "", out: "height-chart.png", size: "4600x1500", title: "Sundarvan height chart", face: "", font: "", plain: false };
for (let i = 0; i < args.length; i++) { const key = args[i].replace(/^--/, ""); if (!(key in o)) stop(`there is no option ${args[i]}`); o[key] = key === "plain" ? true : args[++i] ?? stop(`${args[i - 1]} needs a value`); }
const [W, H] = o.size.split("x").map(Number); if (!(W > 0 && H > 0)) stop("--size must look like 3400x1500");
/** How each of them stands: arms (x beside the middle, y from the ground, in the units of the drawing), and the face. */
const STAND = {
  "tall-dadi": { face: { smile: 0.9, brow: 0.25 }, tilt: 0.05 },
  "tall-chinki": { face: { smile: 1, brow: 0.4, wide: 1.08, open: 0.45 }, up: 1, tilt: -0.07 },
  "tall-bunty": { face: { smile: 1, brow: 0.3, open: 0.4 }, up: 1, tilt: 0.06 },
  "tall-hirani": { face: { smile: 0.8, brow: 0.12 }, hip: 1, tilt: 0.06, look: [0.4, 0] },
  "tall-sheru": { face: { smile: 0.8, brow: 0.1 }, hip: -1, tilt: -0.04, look: [-0.45, 0] }, "tall-sheru-classic": { face: { smile: 0.8, brow: 0.2 }, hip: -1, tilt: -0.05, look: [-0.45, 0] },
  "tall-rani": { face: { smile: 0.8, brow: 0.25, lid: 0.1 }, tilt: -0.05 }, "tall-kesari": { face: { smile: 0.15, brow: -0.25 }, hip: 2 },
  "tall-golu": { face: { smile: 0.9, brow: 0.5 }, tilt: 0.05 }, "tall-shamsher": { face: { smile: 0.85, brow: -0.3 }, hip: 2, tilt: 0.04 },
  "tall-shera": { face: { smile: 0.65, brow: -0.15 }, hip: 1, tilt: -0.05 }, "tall-kaalu": { face: { smile: 0.9, brow: -0.4 }, rub: true, tilt: 0.08, look: [-0.6, 0.1] }, "tall-barasingha": { face: { smile: 0.55, brow: 0.2 } }, "tall-mishti": { face: { smile: 0.95, brow: 0.3 }, tilt: 0.06 }, "tall-bijli": { face: { smile: 0.75, brow: -0.05 }, hip: 1, tilt: -0.06 },
};
const view = await open(o.font ? [{ file: resolve(o.font), family: "Chart" }] : []);
const data = await view.page.evaluate(async ({ W, H, o, STAND }) => {
  await import("/engine/draw.js"); const { CAST } = await import("/engine/cast.js"), { shadow } = await import("/engine/stage.js"), { useLook } = await import("/engine/look.js");
  const all = ["tall-dadi", "tall-chinki", "tall-bunty", "tall-kaalu", "tall-hirani", "tall-sheru", "tall-shera", "tall-bijli", "tall-shamsher", "tall-golu", "tall-mishti", "tall-barasingha", "tall-rani", "tall-kesari"], who = o.who ? o.who.split(",") : all, canvas = Object.assign(document.createElement("canvas"), { width: W, height: H }), c = canvas.getContext("2d"); useLook("cartoon", 0);
  for (const id of who) if (!CAST[id]?.tall) throw new Error(`"${id}" is not one of the tall characters`);
  const u = H / 1500, ground = H - 205 * u, top = o.plain ? 170 * u : 190 * u, cm = (ground - top) / 246, font = (size, weight = 700) => `${weight} ${size * u}px Chart, "DejaVu Sans", system-ui, sans-serif`;
  const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#fff3d9"); sky.addColorStop(1, "#ffe0b0"); c.fillStyle = sky; c.fillRect(0, 0, W, H); c.fillStyle = "#e6b877"; c.fillRect(0, ground - 14 * u, W, H); c.fillStyle = "#d9a562"; c.fillRect(0, ground - 14 * u, W, 5 * u);
  c.textBaseline = "middle"; if (!o.plain) for (let v = 25; v <= 225; v += 25) { const y = ground - v * cm; c.strokeStyle = v % 50 ? "rgba(140,80,40,0.16)" : "rgba(140,80,40,0.4)"; c.lineWidth = (v % 50 ? 2 : 3) * u; c.beginPath(); c.moveTo(v % 50 ? 0 : 120 * u, y); c.lineTo(W, y); c.stroke(); if (v % 50 === 0) { c.fillStyle = "#7a4526"; c.font = font(30); c.textAlign = "left"; c.fillText(`${v} cm`, 18 * u, y); } }
  c.fillStyle = "#5a2c1c"; c.textAlign = "center"; c.font = font(64, 800); c.fillText(o.title, W / 2, 74 * u);
  // Room for each: wide bodies get more
  const room = { "tall-golu": 1.3, "tall-dadi": 0.9, "tall-chinki": 1.3, "tall-bunty": 1.15, "tall-shamsher": 1.18, "tall-sheru": 1.12, "tall-sheru-classic": 1.12, "tall-kaalu": 0.95 }, share = who.map((id) => room[id] || 1), sum = share.reduce((a, b) => a + b, 0), left = (o.plain ? 40 : 130) * u, wide = W - left - 50 * u, per = 2.5; let x = left;
  const drawn = who.map((id, i) => { const w = wide * share[i] / sum; x += w; return { id, x: x - w / 2, w }; });
  for (const { id, x, w } of drawn) {
    const def = CAST[id], s = STAND[id] || {}, scale = cm / per, T = def.height, q = def.build, R = T * 0.27, p = { y: 0, squash: 1, lean: 0, turn: 0, left: [-0.62, 0.3], right: [0.62, 0.3], look: [0, 0], lid: 0, smile: 0.6, open: 0, brow: 0, step: 0, glad: 0, wide: 1, tears: 0, round: 0, time: 0.7, seed: 1, ...s.face };
    if (s.left) p.left = s.left; if (s.right) p.right = s.right; if (s.look) p.look = s.look; p.tilt = s.tilt || 0; const shoulder = q.shoulder, hand = (side) => [side * (q.hip + 6), q.waist];
    if (s.hip === 2) { p.aim = [hand(-1), hand(1)]; p.fist = [1, 1]; } else if (s.hip) { p.aim = s.hip < 0 ? [hand(-1), null] : [null, hand(1)]; p.fist = s.hip < 0 ? [1, 0] : [0, 1]; } if (s.up) p.aim = [null, [q.hip + 30, shoulder - 62]]; if (s.rub) { p.aim = [[-4, shoulder + R * 0.62], [10, shoulder + R * 0.58]]; }
    if (o.face) { const { EXPRESSIONS } = await import("/engine/cast.js"); Object.assign(p, EXPRESSIONS[o.face]); }
    shadow(c, x, ground + 8 * u, 120 * scale, 20 * scale, 0.34); c.save(); c.translate(x, ground); c.scale(scale, scale); def.draw(c, p, (v) => v); c.restore();
    c.fillStyle = "#4a2418"; c.textAlign = "center"; c.font = font(40, 800); c.fillText(def.short, x, ground + 66 * u, w); c.font = font(34, 600); c.fillStyle = "#8a4a28"; if (!o.plain) c.fillText(`${def.tall} cm`, x, ground + 116 * u);
  }
  return canvas.toDataURL("image/png").split(",")[1];
}, { W, H, o, STAND });
writeFileSync(o.out, Buffer.from(data, "base64")); await view.close(); console.log(`Wrote ${o.out}`); process.exit(0);
