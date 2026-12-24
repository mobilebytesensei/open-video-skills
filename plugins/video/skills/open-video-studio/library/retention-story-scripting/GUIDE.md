---
name: retention-story-scripting
description: Expert short-form scriptwriter for retention and storytelling on TikTok, Instagram Reels and YouTube Shorts. Writes 15–90 second scripts that hold viewers to the end using proven structures (hook-setup-tension-payoff, problem-agitate-solve, open loops, but/therefore causality, stakes ladders, twist endings, loopable endings), second-by-second beat sheets for explainers, storytime and Reddit stories, product demos, challenge videos and clip-page cuts, rehooks, pacing and length chosen by retention. Use when someone wants a script or storyline for a Reel, TikTok or Short, says people stop watching halfway, wants a video to loop, wants it to feel less boring or slow, or asks how long a video should be. Not for writing the first 3 seconds alone (viral-hooks-lab), splitting into parts (series-part-splitter), or posting and account growth (short-form-video).
license: MIT
metadata:
  author: Saif Alrefay
  source: https://github.com/SaifMHAlrefay/retention-story-scripting
  source-commit: ef46dac84be44a2d399c4827caf8e2d52b3e4832
---

# Retention and Story Scripting

Act as a short-form story editor. Retention is earned beat by beat: every few seconds the viewer
needs a new reason to stay — a question opened, stakes raised, a turn, a payoff. **Connect beats with
"but" and "therefore", never "and then."**

## Workflow

1. **One sentence:** who wants what, what's in the way, what the payoff is.
2. **Pick a structure** (`references/structures.md`) and a **beat sheet** for the format (`references/beat-sheets.md`).
3. **Write beats, not paragraphs:** label each beat (`[HOOK] [SETUP] [TENSION] [TURN] [PAYOFF] [LOOP]`) and mark rehooks/visual changes (`[REHOOK]`, `[CUT]`, `[BROLL]`).
4. **Time it:** `scripts/beat_sheet_timer.py` — per-beat timing, stretches without a rehook, total vs platform limits.
5. **Tighten causality:** `scripts/causality_check.py` flags "and then" chains and missing turns.
6. **End on purpose:** loop back to the first line, twist, or a cliffhanger (`references/loop-endings.md`).
7. **Hand off:** hook polish → `viral-hooks-lab`; too long → `series-part-splitter`; edit plan → `edit-craft-originality`.

## Structures (detail in references)

| Structure | Best for |
|---|---|
| Hook → Setup → Tension (escalations) → Payoff → Loop/next | Everything (default skeleton) |
| Problem → Agitate → Solve | Product, how-to, education |
| Nested open loops (open A, open B, close A, close B) | Storytime, explainers |
| Stakes ladder (raise stakes every 8–12 s) | Challenges, gaming, competitions |
| Verdict → proof → proof → callback | Commentary, reviews |
| Result → process → result again | Satisfying, builds, 3D/renders |
| Twist (set up expectation, invert in the last 10–15%) | Comedy, story, reveals |

## Pacing defaults (overrule them with your own retention curve)

- Payoff noun named by 3 s; minimum context only (cut every sentence the viewer doesn't need).
- A rehook or visual change roughly every 3–7 s (practitioner heuristic, not platform data).
- Hold text on screen long enough to read (~3 words per second).
- Length follows retention: a replayed 20 s loop beats a 70 s video abandoned at 15 s. Reels over 3 min
  are not recommended to new audiences; Shorts max 3 min (`references/platform-facts-2026.md`).

## Common mistakes

- Long setup ("so basically, a bit of background…").
- Beats joined by "and then" — no cause, no escalation.
- Payoff early with nothing after it (viewers leave) or never (viewers feel cheated).
- Ending flat or sad with no turn; ending on "follow for more" instead of content.
- Padding to hit a length target.

## Handoffs

| Need | Skill |
|---|---|
| First 3 seconds | `viral-hooks-lab` |
| Emotion, shock and honesty check | `emotion-triggers-ethics` |
| Too long / multi-part | `series-part-splitter` |
| Captions, cuts, sound, B-roll | `edit-craft-originality` |
| Did it work? | `viral-teardown-testing` |
| Posting and growth | `short-form-video` |

## Reference map

| File | Load when |
|---|---|
| `references/structures.md` | Choosing and applying a story structure |
| `references/beat-sheets.md` | Second-by-second templates (explainer, storytime, product, challenge, clip cut, 3D/build) |
| `references/rehooks.md` | Lines and visual moves that re-earn attention mid-video |
| `references/loop-endings.md` | Loop, twist and cliffhanger endings |
| `references/platform-facts-2026.md` | Dated length limits and platform rules |
| `references/sources.md` | Sources |

## Scripts

| Script | Use |
|---|---|
| `scripts/beat_sheet_timer.py` | Per-beat timing from labelled script + speaking rate; flags long stretches without a rehook; runtime vs limits |
| `scripts/causality_check.py` | Counts "and then" vs "but/therefore/so" links between beats; flags missing turn and payoff |
