#!/usr/bin/env python3
"""Causality check: are beats linked by "but/therefore" (engine) or "and then" (list)?
Reads a beat-labelled script (same format as beat_sheet_timer.py) or plain sentences.

    python causality_check.py script.txt
    python causality_check.py --selftest
"""
import argparse
import json
import re
import sys

BUT = r"\b(but|however|until|except|yet|instead|then suddenly|only to)\b"
THEREFORE = r"\b(so|therefore|which (meant|means)|because of that|that's why|that is why|which is why|as a result)\b"
AND_THEN = r"\b(and then|then|after that|next|also|and also)\b"


def units(text):
    lines = [re.sub(r"\[[A-Z -]+\]", "", l).strip() for l in text.splitlines() if l.strip()]
    if len(lines) <= 1:
        lines = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]
    return lines


def check(text):
    u = units(text)
    links = []
    for s in u[1:]:
        low = s.lower()[:60]
        if re.search(BUT, low):
            links.append("but")
        elif re.search(THEREFORE, low):
            links.append("therefore")
        elif re.search(AND_THEN, low):
            links.append("and_then")
        else:
            links.append("none")
    n = len(links) or 1
    score = round((links.count("but") + links.count("therefore")) / n, 2)
    flags = []
    if links.count("and_then") >= 2:
        flags.append(f"{links.count('and_then')} 'and then' links — rewrite as 'but' (complication) or 'therefore' (consequence)")
    if "but" not in links:
        flags.append("no 'but' turn — the story has no complication")
    if score < 0.4 and len(u) >= 4:
        flags.append(f"causal-link score {score} — most beats aren't connected by cause or conflict")
    return {"units": len(u), "links": links, "causal_score": score, "flags": flags,
            "verdict": "pass" if not flags else "fix"}


def selftest():
    good = check("I bought the cheapest PC.\nBut it crashed every game.\nSo I opened it up.\nBut the problem wasn't the parts.\nThat's why I now check one setting first.")
    assert good["verdict"] == "pass" and good["causal_score"] >= 0.75, good
    bad = check("I went to the shop. And then I bought a PC. Then I went home. After that I played games. Next I slept.")
    assert bad["verdict"] == "fix" and bad["links"].count("and_then") >= 3, bad
    print("selftest ok: but/therefore chain passes; 'and then' list flagged")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("script", nargs="?")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest or not a.script:
        return selftest()
    print(json.dumps(check(open(a.script, encoding="utf-8").read()), indent=2))


if __name__ == "__main__":
    sys.exit(main())
