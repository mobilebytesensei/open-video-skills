#!/usr/bin/env python3
"""Compare videos of one channel with each other, and say where viewers are lost.

    python3 compare.py results.csv

Columns, in any order: title, views, seconds. And what you have of: shown (how often the video was offered), stayed (percent who did not swipe away
or who watched past three seconds), watched (average percent watched), finished (percent who saw the end), shares, saves, comments, follows, days (since it was posted), and own columns such as hook or template.
Empty cells are fine. The script compares each video with the middle (median) of the same channel, because numbers of other channels say little.
"""
import csv
import statistics
import sys

RATES = {"stayed": "stay past the first seconds", "watched": "of the film is watched", "finished": "see the end"}


def number(value):
    """"12,400", "12.4K", "61%" or "" as a number or None."""
    text = str(value or "").strip().lower().replace(",", "").replace("%", "")
    scale = {"k": 1e3, "m": 1e6}.get(text[-1:], 1)
    try:
        return float(text.rstrip("km")) * scale
    except ValueError:
        return None


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    with open(sys.argv[1], encoding="utf-8-sig", newline="") as file:
        rows = [{(k or "").strip().lower(): v for k, v in r.items()} for r in csv.DictReader(file)]
    if not rows or "views" not in rows[0]:
        sys.exit("The file needs a first line with the names of the columns, and one of them is views.")
    known = {"title", "views", "seconds", "shown", "stayed", "watched", "finished", "shares", "saves", "comments", "follows", "days"}
    own = [k for k in rows[0] if k and k not in known]
    videos = []
    for row in rows:
        video = {k: number(row.get(k)) for k in known - {"title"}}
        video["title"] = (row.get("title") or "?").strip()[:44]
        video.update({k: (row.get(k) or "").strip() for k in own})
        views = video["views"]
        for name in ("shares", "saves", "comments", "follows"):
            video[f"{name}_rate"] = 1000 * video[name] / views if views and video[name] is not None else None
        videos.append(video)
    middle = lambda name: statistics.median(v) if len(v := [x[name] for x in videos if x.get(name) is not None]) >= 3 else None
    base = {k: middle(k) for k in ("views", *RATES, "shares_rate", "saves_rate", "follows_rate")}
    print(f"{len(videos)} videos. The middle one: " + ", ".join(f"{k.replace('_rate', ' per 1,000 views')} {v:,.1f}".replace(".0", "") for k, v in base.items() if v is not None))
    if len(videos) < 5:
        print("Fewer than 5 videos: read this as a first hint and not as a rule.")
    young = [v["title"] for v in videos if v["days"] is not None and v["days"] < 3]
    if young:
        print(f"Younger than 3 days, so the views still grow: {', '.join(young)}")
    print()
    for video in sorted(videos, key=lambda v: -(v["views"] or 0)):
        notes = []
        for name, words in RATES.items():
            if video[name] is not None and base[name]:
                change = video[name] - base[name]
                if abs(change) >= 5:
                    notes.append(f"{video[name]:.0f}% {words} ({change:+.0f})")
        for name in ("shares_rate", "saves_rate", "follows_rate"):
            if video[name] is not None and base[name] and not 0.6 < video[name] / base[name] < 1.6:
                notes.append(f"{name.split('_')[0]} x{video[name] / base[name]:.1f}")
        times = f"x{video['views'] / base['views']:.1f}" if video["views"] and base["views"] else ""
        print(f"{video['title']:<44} {video['views'] or 0:>10,.0f} {times:>6}  {'; '.join(notes) or 'like the others'}")
    for column in own:
        groups = {}
        for video in videos:
            if video[column]:
                groups.setdefault(video[column], []).append(video)
        big = {k: v for k, v in groups.items() if len(v) >= 2}
        if len(big) < 2:
            continue
        print(f"\nBy {column} (only groups of 2 or more):")
        for key, group in sorted(big.items(), key=lambda g: -statistics.median([v["views"] or 0 for v in g[1]])):
            parts = [f"{len(group)} videos", f"middle views {statistics.median([v['views'] or 0 for v in group]):,.0f}"]
            for name in RATES:
                seen = [v[name] for v in group if v[name] is not None]
                if seen:
                    parts.append(f"{name} {statistics.median(seen):.0f}%")
            print(f"  {key[:30]:<30} {', '.join(parts)}")


if __name__ == "__main__":
    main()
