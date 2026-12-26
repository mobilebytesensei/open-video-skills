#!/usr/bin/env python3
"""Check the words of a publish kit against the limits of each platform.

    python3 check_kit.py kit.json

kit.json: {"seconds": 48, "shape": "vertical", "platforms": {"youtube_shorts": {"title": "...", "description": "..."}, "instagram": {"caption": "..."}, ...}}
Platforms: youtube_shorts, youtube, instagram, tiktok, facebook, threads, x.
The limits are those of references/platform-limits.md. Change both together.
"""
import json
import re
import sys

# title letters, caption letters, caption bytes, most hashtags, most seconds, shapes
LIMITS = {
    "youtube_shorts": {"title": 100, "bytes": 5000, "tags": 60, "good_tags": 3, "seconds": 180, "shapes": ("vertical", "square")},
    "youtube": {"title": 100, "bytes": 5000, "tags": 60, "good_tags": 3, "seconds": 43200, "shapes": ("wide",)},
    "instagram": {"letters": 2200, "tags": 5, "seen": 125, "seconds": 180, "shapes": ("vertical",)},
    "tiktok": {"letters": 2200, "good_tags": 5, "seen": 100, "shapes": ("vertical",)},
    "facebook": {"letters": 63000, "good_tags": 3, "seen": 125, "shapes": ("vertical", "square", "wide")},
    "threads": {"letters": 500, "good_tags": 1, "seconds": 300, "shapes": ("vertical", "square", "wide")},
    "x": {"letters": 280, "good_tags": 2, "seconds": 140, "shapes": ("vertical", "square", "wide")},
}


def check(kit):
    """Give a list of (level, platform, message). level is "stop" or "look"."""
    out = []
    say = lambda level, name, text: out.append((level, name, text))
    seconds, shape = kit.get("seconds"), kit.get("shape")
    titles = {}
    for name, post in (kit.get("platforms") or {}).items():
        limit = LIMITS.get(name)
        if not limit:
            say("stop", name, f"There is no platform called {name}. Use one of: {', '.join(LIMITS)}.")
            continue
        title, text = str(post.get("title", "")).strip(), str(post.get("description") or post.get("caption") or "").strip()
        if "title" in limit:
            if not title:
                say("stop", name, "The title is missing.")
            elif len(title) > limit["title"]:
                say("stop", name, f"The title has {len(title)} characters, and {limit['title']} fit.")
            elif len(title) > 60:
                say("look", name, f"The title has {len(title)} characters. In lists only about 60 are seen: is the important part at the front?")
            if title.isupper() and len(title) > 12:
                say("look", name, "The title is all in capital letters.")
            titles.setdefault(title.lower(), []).append(name)
        if re.search(r"[<>]", title + text) and name.startswith("youtube"):
            say("stop", name, "< and > are not allowed.")
        if not text:
            say("look", name, "There is no caption or description.")
        # On X every link counts as 23 characters.
        size = len(re.sub(r"https?://\S+", "x" * 23, text)) if name == "x" else len(text)
        if "letters" in limit and size > limit["letters"]:
            say("stop", name, f"The caption has {size} characters, and {limit['letters']} fit.")
        if "bytes" in limit and len(text.encode()) > limit["bytes"]:
            say("stop", name, f"The description has {len(text.encode())} bytes, and {limit['bytes']} fit. Letters of Hindi and many other languages take 3 bytes.")
        first = text.split("\n")[0]
        if "seen" in limit and len(first) > limit["seen"]:
            say("look", name, f"The first line has {len(first)} characters, and about {limit['seen']} are seen before \"more\".")
        tags = re.findall(r"(?:^|\s)#[\w\u0900-\u0dff\u200c\u200d]+", f"{title} {text}")
        if "tags" in limit and len(tags) > limit["tags"]:
            say("stop", name, f"There are {len(tags)} hashtags, and {limit['tags']} are allowed.")
        elif "good_tags" in limit and len(tags) > limit["good_tags"]:
            say("look", name, f"There are {len(tags)} hashtags. {limit['good_tags']} are enough.")
        if seconds and "seconds" in limit and seconds > limit["seconds"]:
            say("stop", name, f"The video has {seconds} seconds, and {limit['seconds']} are safe here.")
        if name == "facebook" and seconds and seconds > 90:
            say("look", name, "Tools that post for you take 90 seconds at most. Post it in the app.")
        if shape and shape not in limit["shapes"]:
            say("look", name, f"The video is {shape}. Here it should be {' or '.join(limit['shapes'])}.")
        if re.search(r"\[CHECK\]|\{\{", title + text):
            say("stop", name, "There is still an open place: [CHECK] or {{ }}.")
    return out


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    with open(sys.argv[1], encoding="utf-8") as file:
        kit = json.load(file)
    found = check(kit)
    for level, name, text in found:
        print(f"{'STOP' if level == 'stop' else 'Look'}  {name}: {text}")
    bad = sum(level == "stop" for level, _, _ in found)
    print(f"{len(kit.get('platforms') or {})} platforms checked. {bad} to fix, {len(found) - bad} to look at.")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
