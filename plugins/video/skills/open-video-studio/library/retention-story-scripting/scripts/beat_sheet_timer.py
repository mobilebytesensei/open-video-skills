#!/usr/bin/env python3
"""Beat-sheet timer for short-form scripts.

Script format: lines starting with a beat label in brackets, e.g.
    [HOOK] This rice costs $40 a bag.
    [SETUP] Chefs swear by it. [CUT]
    [TENSION] But most people cook it wrong. [REHOOK]
Inline markers [CUT] [BROLL] [REHOOK] [ZOOM] [SFX] count as visual changes/rehooks.

    python beat_sheet_timer.py script.txt --wps 3.0 --max-gap 7 --platform reels
    python beat_sheet_timer.py --selftest
"""
import argparse
import json
import re
import sys

LIMITS = {"reels": 180, "shorts": 180, "tiktok": None}  # discovery limits in s (Dec 2026; TikTok none published)
CHANGE = re.compile(r"\[(CUT|BROLL|B-ROLL|REHOOK|ZOOM|SFX|TEXT|SCENE)\]", re.I)
LABEL = re.compile(r"^\s*\[([A-Z][A-Z0-9 _-]*)\]\s*(.*)$")


def parse(text):
    beats = []
    for line in text.splitlines():
        if not line.strip():
            continue
        m = LABEL.match(line)
        if m and not CHANGE.fullmatch(f"[{m.group(1)}]"):
            beats.append({"label": m.group(1).upper(), "text": m.group(2)})
        elif beats:
            beats[-1]["text"] += " " + line.strip()
        else:
            beats.append({"label": "UNLABELLED", "text": line.strip()})
    return beats


def time_beats(text, wps=3.0, max_gap=7.0, platform="reels", target=None):
    beats = parse(text)
    t, out, flags = 0.0, [], []
    since_change = 0.0
    for b in beats:
        words = [w for w in re.sub(CHANGE, " ", b["text"]).split() if re.search(r"\w", w)]
        dur = len(words) / wps
        changes = len(CHANGE.findall(b["text"]))
        start = t
        t += dur
        since_change += dur
        if changes:
            since_change = 0.0
        if since_change > max_gap:
            flags.append(f"{since_change:.1f}s with no rehook/visual change by end of [{b['label']}] (>{max_gap:g}s)")
        out.append({"beat": b["label"], "start": round(start, 1), "end": round(t, 1), "seconds": round(dur, 1),
                    "words": len(words), "visual_changes": changes})
    labels = [b["beat"] for b in out]
    if not labels or labels[0] != "HOOK":
        flags.append("first beat is not [HOOK]")
    elif out[0]["seconds"] > 3.5:
        flags.append(f"hook beat runs {out[0]['seconds']}s — keep the hook ≤3s")
    if "PAYOFF" not in labels:
        flags.append("no [PAYOFF] beat — the hook's promise is never delivered")
    limit = LIMITS.get(platform)
    if limit and t > limit:
        flags.append(f"runtime {t:.0f}s exceeds {platform} discovery limit {limit}s — split into parts")
    if target and t > target * 1.15:
        flags.append(f"runtime {t:.0f}s is >15% over target {target}s — cut setup first")
    return {"runtime_s": round(t, 1), "beats": out, "flags": flags, "verdict": "pass" if not flags else "fix"}


SAMPLE = """[HOOK] This rice costs forty dollars a bag.
[SETUP] Chefs swear by it. [CUT]
[TENSION] But most people cook it wrong and waste the whole bag. [REHOOK]
[TURN] The fix is one step everyone skips. [ZOOM]
[PAYOFF] Rinse it three times, then rest it ten minutes. [CUT]
[LOOP] And that's why this rice costs forty dollars a bag."""


def selftest():
    r = time_beats(SAMPLE, 3.0, 7)
    assert r["verdict"] == "pass" and r["beats"][0]["beat"] == "HOOK" and r["runtime_s"] < 20, r
    long = "[HOOK] " + "word " * 20 + "\n[SETUP] " + "word " * 40
    r2 = time_beats(long, 3.0, 7, "reels")
    assert r2["verdict"] == "fix" and any("PAYOFF" in f for f in r2["flags"]) and any("hook beat" in f for f in r2["flags"])
    r3 = time_beats("[HOOK] go\n[PAYOFF] " + "w " * 600, 3.0, 1000, "shorts")
    assert any("discovery limit" in f for f in r3["flags"])
    print(f"selftest ok: sample times to {r['runtime_s']}s and passes; long hook/no payoff/over-limit flagged")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("script", nargs="?")
    ap.add_argument("--wps", type=float, default=3.0)
    ap.add_argument("--max-gap", type=float, default=7.0)
    ap.add_argument("--platform", choices=list(LIMITS), default="reels")
    ap.add_argument("--target", type=float)
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest or not a.script:
        return selftest()
    print(json.dumps(time_beats(open(a.script, encoding="utf-8").read(), a.wps, a.max_gap, a.platform, a.target), indent=2))


if __name__ == "__main__":
    sys.exit(main())
