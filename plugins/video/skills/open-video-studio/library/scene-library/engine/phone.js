// A chat on a phone, drawn whole. Every shot has the same messages and a higher `at`, so the chat grows by itself.
//   scene: { draw: "phone", options: { contact: "Downstairs", messages: ["them: Hello?", "me: Who is this?"], at: 2 } }
// The phone is our own design and shows no real app. Everything depends on the time alone.
import { box, clamp, ease, hash, linear, oval, radial, seg } from "./stage.js";
import { ink, measure, write } from "./info.js";

const str = (v, n) => String(v ?? "").replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, n), TONES = {
  night: { back: ["#2b2350", "#171330", "#0b0918"], body: "#0d0b16", edge: "#4b4468", page: "#1b1930", bar: "#272441", them: "#363257", text: "#f6f2ff", soft: "#a7a0c8" },
  day: { back: ["#ffe9c9", "#f6c9a4", "#d99a86"], body: "#2a2438", edge: "#6d6485", page: "#f7f3ec", bar: "#ffffff", them: "#ffffff", text: "#2a2036", soft: "#7d7389" },
};
/** "me: text", "them: text" or { from, text, time } */
const messageOf = (v) => { if (v && typeof v === "object") return { me: v.from === "me", text: str(v.text, 140), time: str(v.time, 12) }; const [, who, text] = /^\s*(me|them)\s*:\s*(.*)$/is.exec(String(v ?? "")) || [0, "them", v]; return { me: who.toLowerCase() === "me", text: str(text, 140), time: "" }; };
const phone = (c, o) => {
  const { t, W, H, options, q, accent } = o, p = TONES[options.tone] || TONES.night, tall = H > W, h = H * (tall ? 0.8 : 0.92), w = Math.min(W * 0.88, h * (tall ? 0.62 : 0.72)), u = w / 700, x = (W - w) / 2, y = (H - h) / 2, list = (Array.isArray(options.messages) ? options.messages : []).slice(0, 12).map(messageOf).filter((m) => m.text), at = options.at === undefined || options.at === "" ? list.length : clamp(Math.round(+options.at) || 0, 0, list.length), typing = ["me", "them"].includes(options.typing) ? options.typing : "";
  c.fillStyle = radial(c, W / 2, H * 0.45, Math.hypot(W, H) * 0.6, ...p.back); c.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) { oval(c, hash(i * 3) * W, (((hash(i * 5) - t * 0.012 * (1 + hash(i))) % 1) + 1) % 1 * H, 3 + hash(i * 7) * 9); c.fillStyle = accent; c.globalAlpha = 0.05 + 0.1 * hash(i * 11); c.fill(); } c.globalAlpha = 1;
  const buzz = options.buzz ? Math.sin(t * 70) * 5 * u * (1 - seg(t, 0.1, 0.55)) : 0; c.save(); c.translate(x + buzz, y); c.scale(u, u); const S = 700, L = h / u, top = 172, foot = L - 122;
  c.save(); c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 60; c.shadowOffsetY = 24; box(c, -16, -16, S + 32, L + 32, 86); c.fillStyle = p.body; c.fill(); c.restore(); box(c, -16, -16, S + 32, L + 32, 86); c.strokeStyle = p.edge; c.lineWidth = 5; c.stroke();
  c.save(); box(c, 0, 0, S, L, 70); c.clip(); c.fillStyle = p.page; c.fillRect(0, 0, S, L);
  // The messages stand on the bar at the foot. A new one pushes the older ones up.
  const size = 46, gap = 20, most = S * 0.78, blocks = list.slice(0, at).map((m) => { c.font = `${q.weight} ${size}px ${q.font}`; const th = measure(c, q, m.text, most - 60, size, 6), lines = th > size * 1.6; c.font = `${q.weight} ${size}px ${q.font}`; return { ...m, th, w: lines ? most : Math.min(most, Math.max(120, c.measureText(m.text).width + 64)), h: th + 40 + (m.time ? 30 : 0) }; }), last = blocks.length - 1, opens = seg(t, 0.05, 0.4, ease.back), dots = typing ? seg(t, 0.15, 0.45, ease.back) : 0, seen = str(options.seen, 20), after = seen && blocks[last]?.me ? 44 * (typing ? 1 - clamp(dots) : seg(t, 1, 1.3)) : 0;
  c.save(); c.beginPath(); c.rect(0, top, S, foot - top); c.clip(); let yy = foot - 30 - 104 * clamp(dots) - after;
  if (after) { c.save(); c.globalAlpha *= clamp(after / 44); write(c, q, seen, S - 44, foot - 30 - 104 * clamp(dots) - 34, 400, 28, 1, p.soft, "right"); c.restore(); }
  for (let i = last; i >= 0; i--) { const m = blocks[i], k = i === last && !typing ? opens : 1, bw = m.w, bx = m.me ? S - 36 - bw : 36, fill = m.me ? accent : p.them, col = m.me ? ink(accent) : p.text; yy -= i === last && options.typed && !typing ? 104 + (m.h + gap - 104) * clamp(k) : (m.h + gap) * clamp(k); if (k <= 0) continue; if (yy + m.h < top) break; c.save(); c.translate(m.me ? bx + bw : bx, yy + m.h); c.scale(k, k); c.translate(m.me ? -bw : 0, -m.h); box(c, 0, 0, bw, m.h, m.me ? [38, 38, 10, 38] : [38, 38, 38, 10]); c.fillStyle = fill; c.fill(); write(c, q, m.text, 32, 20, most - 60, size, 6, col, "left"); if (m.time) { c.globalAlpha *= 0.7; write(c, q, m.time, bw - 28, m.h - 40, 200, 24, 1, col, "right"); } c.restore(); }
  if (dots > 0) { const mine = typing === "me", bx = mine ? S - 36 - 156 : 36, by = foot - 30 - 88; c.save(); c.translate(mine ? bx + 156 : bx, by + 88); c.scale(dots, dots); c.translate(mine ? -156 : 0, -88); box(c, 0, 0, 156, 88, mine ? [38, 38, 10, 38] : [38, 38, 38, 10]); c.fillStyle = mine ? accent : p.them; c.fill(); for (let i = 0; i < 3; i++) { const j = Math.max(0, Math.sin(t * 6.5 - i * 0.9)); oval(c, 44 + i * 34, 46 - 12 * j, 10); c.fillStyle = mine ? ink(accent) : p.text; c.globalAlpha = 0.45 + 0.55 * j; c.fill(); } c.restore(); }
  c.restore();
  // The head: who it is, and what they are doing.
  c.fillStyle = p.bar; c.fillRect(0, 0, S, top); const name = str(options.contact, 24), clock = str(options.clock, 10), status = str(typing === "them" && options.writing ? options.writing : options.status, 28);
  if (clock) write(c, q, clock, 54, 20, 240, 28, 1, p.text, "left"); box(c, S / 2 - 62, 18, 124, 30, 15); c.fillStyle = p.body; c.fill(); box(c, S - 104, 24, 46, 22, 6); c.strokeStyle = p.text; c.lineWidth = 3; c.stroke(); c.fillStyle = p.text; c.fillRect(S - 99, 29, 22, 12);
  c.save(); oval(c, 86, 114, 42); c.fillStyle = accent; c.fill(); if (options.face) { c.clip(); o.photo(c, { world: "studio", light: "day", cast: [{ who: options.face, x: 50, to: 50, action: "idle" }], framing: "close" }, 44, 72, 84, 84, t + 1); } else write(c, q, [...(name || "?")][0].toLocaleUpperCase(), 86, 86, 80, 48, 1, ink(accent)); c.restore();
  write(c, q, name, 148, status ? 72 : 92, S - 200, 42, 1, p.text, "left"); if (status) write(c, q, status, 148, 122, S - 200, 28, 1, typing === "them" ? accent : p.soft, "left"); c.fillStyle = linear(c, 0, top, 0, top + 14, "rgba(0,0,0,0.22)", "rgba(0,0,0,0)"); c.fillRect(0, top, S, 14);
  // The foot: a place to write, and a button.
  c.fillStyle = p.bar; c.fillRect(0, foot, S, L - foot); box(c, 30, foot + 20, S - 152, 72, 36); c.fillStyle = p.page; c.fill(); if (Math.sin(t * 5) > 0) { c.fillStyle = p.soft; c.fillRect(62, foot + 38, 4, 36); } oval(c, S - 70, foot + 56, 38); c.fillStyle = accent; c.fill(); c.beginPath(); c.moveTo(S - 84, foot + 38); c.lineTo(S - 50, foot + 56); c.lineTo(S - 84, foot + 74); c.closePath(); c.fillStyle = ink(accent); c.fill();
  c.restore(); c.restore();
};
export const PHONE = {
  phone: { label: "Chat on a phone", about: "Messages pop up one by one on a phone. Each message is { from: \"me\" or \"them\", text, time }, or \"me: text\". at says how many are there; the last one pops in. typing (me or them) shows three moving dots, typed is true when the dots stood there in the shot before, buzz shakes the phone, seen is the small word under the last message of me", fields: ["contact", "status", "writing", "clock", "face", "messages", "at", "typing", "typed", "seen", "buzz", "tone"], tags: ["story", "chat", "message", "phone"], sample: { contact: "Downstairs", status: "online", clock: "02:07", at: 3, messages: ["them: Please stop jumping.", "me: Sorry! That is my son.", "them: Every night at 2?"] }, draw: phone },
};
