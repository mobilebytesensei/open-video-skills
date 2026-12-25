#!/usr/bin/env python3
"""Makes a documentary film from one small recipe: a voice with feeling, and one camera that glides over a board of
photos, maps, documents and numbers. Every item lands on the word that names it.

  python3 board.py film.json --out film.mp4
  python3 board.py --template eiffel-conman --out film.mp4
  python3 board.py --template product-launch --set product="Lumi" --out film.mp4
  python3 board.py film.json --stills sheet.jpg        one picture for each line, to look at first
  python3 board.py --list                              every template
  options: --size 1080x1920  --work folder  --photos folder  --no-voice (silent timing, fast)  --no-captions

The drawing engine is Cinematic Film (MIT), in ../cinematic-film. Voices, music and feelings come from ../scene-library.
Needs: pip install skia-python numpy pillow, plus Node, Playwright and ffmpeg.
"""
import argparse
import json
import math
import re
import shutil
import subprocess
import sys
import textwrap
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
ENGINE = HERE.parent / "cinematic-film" / "scripts"
SOUND = HERE.parent / "scene-library" / "sound.mjs"
LAND = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_land.geojson"  # public domain; coastlines only, no borders
LOOKS = ("wall", "slate", "charcoal", "paper", "studio", "blueprint", "night")
LIGHT = {"paper", "studio"}
GAP = {"plain": 0.35, "suspense": 0.7, "sad": 0.75, "shocked": 0.6, "excited": 0.2, "secret": 0.6}


def stop(message):
    sys.exit(f"Error: {message}")


def run(command):
    done = subprocess.run([str(c) for c in command], capture_output=True, text=True)
    if done.returncode:
        stop(f"{Path(str(command[1])).name if len(command) > 1 else command[0]}: {(done.stderr or done.stdout).strip()[-900:]}")
    return done.stdout


def fill(value, words):
    if isinstance(value, str):
        return re.sub(r"\{\{(\w+)\}\}", lambda m: words.get(m[1], ""), value)
    if isinstance(value, list):
        return [fill(v, words) for v in value]
    return {k: fill(v, words) for k, v in value.items()} if isinstance(value, dict) else value


def rgb(value):
    return tuple(int(value.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))


# ---------------------------------------------------------------- sound
def voices(film, work, silent):
    """One sound file for each beat, and the timing file that the engine reads."""
    beats, audio = film["beats"], work / "audio"
    (audio / "lines").mkdir(parents=True, exist_ok=True)
    lines = [{"id": f"seg{i:02d}", "text": b["say"], "voice": b.get("voice") or film.get("voice") or "auto", "feel": b.get("feel", "auto"),
              "power": b.get("power", 0)} for i, b in enumerate(beats, 1)]
    if silent:
        for i, line in enumerate(lines, 1):
            line["text"] = re.sub(r"\[\w+\]|\*", "", line["text"]).strip()
            seconds = max(1.2, len(line["text"]) / 14)
            words = line["text"].split()
            line.update(seconds=seconds, words=[[w, seconds * n / len(words), seconds * (n + 1) / len(words)] for n, w in enumerate(words)])
        made = lines
    else:
        (work / "say.json").write_text(json.dumps({"language": film.get("language", "auto"), "music": film.get("music", "none"), "lines": lines}))
        run(["node", SOUND, "say", work / "say.json", audio / "lines"])
        made = json.loads((audio / "lines" / "lines.json").read_text())
    at, segments = 0.35, []
    for i, (beat, line) in enumerate(zip(beats, made), 1):
        gap = beat.get("gap", GAP.get(line.get("feel"), 0.4))
        segments.append({"id": i, "scene": "film", "caption": line["text"], "vo": line["text"], "start": round(at, 3), "end": round(at + line["seconds"], 3),
                         "duration": line["seconds"], "words": [[w, round(at + a, 3), round(at + b, 3)] for w, a, b in line["words"]]})
        at += line["seconds"] + gap
    total = round(at + 1.7, 3)
    (audio / "timing.json").write_text(json.dumps({"total_duration": total, "lead_in": 0.35, "tail_out": 1.7, "tempo": 1, "segments": segments}, ensure_ascii=False))
    return total, segments


CUES = {"stamp": "impact", "impact": "impact", "pop": "pop", "slide": "whoosh", "ticks": "typing", "tick": "tick", "whoosh": "whoosh", "boom": "boom", "shimmer": "shimmer", "pencil": "click", "marker": "whoosh", "click": "click", "snip": "click"}


def mix(film, work, total, segments, cues):
    sounds = [{"t": max(0, c["t"]), "sound": CUES.get(c["type"], "pop"), "volume": min(1, c.get("gain", 0.6)) * (0.45 if c["type"] in ("whoosh", "pop", "ticks") else 0.8)} for c in cues if c["t"] < total]
    sounds += [{"t": 0, "sound": "boom", "volume": 0.9}]
    (work / "mix.json").write_text(json.dumps({"seconds": total, "music": film.get("music", "tense"), "cues": sounds, "voices": [{"t": s["start"], "file": f"audio/lines/seg{s['id']:02d}.wav"} for s in segments]}))
    run(["node", SOUND, "mix", work / "mix.json", work / "audio" / "mix.wav"])


# ---------------------------------------------------------------- pictures and maps
def land(cache):
    path = cache / "land.geojson"
    if not path.exists():
        print("Getting the coastlines, once")
        cache.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(LAND, timeout=90) as answer:
            path.write_bytes(answer.read())
    rings = []
    for feature in json.loads(path.read_text())["features"]:
        shape = feature["geometry"]
        for polygon in (shape["coordinates"] if shape["type"] == "MultiPolygon" else [shape["coordinates"]]):
            rings += polygon
    return rings


def map_data(spec, cache):
    """A flat map around the places. Only coastlines are drawn, because borders are disputed in many places."""
    places = spec["places"]
    lats, lons = [p[0] for p in places.values()], [p[1] for p in places.values()]
    lat, lon = (min(lats) + max(lats)) / 2, (min(lons) + max(lons)) / 2
    squash = math.cos(math.radians(lat))
    half = max((max(lons) - min(lons)) * squash, max(lats) - min(lats), spec.get("span", 8)) * 0.78 + 1
    unit = lambda p: [math.radians(p[0] - lon) * squash, -math.radians(p[1] - lat)]
    near = [ring for ring in land(cache) if any(abs(x - lon) * squash < half * 1.5 and abs(y - lat) < half * 1.5 for x, y, *_ in ring[::4])]
    if not near:
        near = [[[lon - 180, lat - 80], [lon + 180, lat - 80], [lon + 180, lat + 80], [lon - 180, lat + 80]]]
    edge = math.radians(half)
    return {"regions": {"land": [[unit(p) for p in ring] for ring in near]}, "neighbors": {}, "places": {n: unit((p[1], p[0])) for n, p in places.items()}, "frame": [-edge, -edge, edge, edge]}


def photos(film, work, folder):
    """The user's own pictures, by id. A missing one becomes a clean empty frame, so that the film still works."""
    (work / "assets" / "photos").mkdir(parents=True, exist_ok=True)
    listed = []
    for beat in film["beats"]:
        for item in beat.get("show", []):
            if "photo" in item:
                found = next((p for p in sorted(Path(folder).glob(f"{item['photo']}.*")) if p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")), None) if folder else None
                if found:
                    shutil.copy(found, work / "assets" / "photos" / found.name)
                    listed.append({"id": item["photo"], "file": found.name, "kind": "photo"})
                else:
                    print(f"Note: no picture called {item['photo']}. A card is shown instead")
                    item["empty"] = True
    (work / "photos.json").write_text(json.dumps({"grade": film.get("grade", "natural" if film["look"] in LIGHT else "bw"), "photos": listed, "recreations": []}))
    run([sys.executable, ENGINE / "prep_assets.py", "--project", work])


# ---------------------------------------------------------------- the board
def plain_words(text):
    return re.sub(r"[^\w]+", "", text.lower())


def build(doc, recipe):
    """Called by the engine's renderer. Puts every beat on the board and moves the camera."""
    import engine as g
    film_look, light = recipe["look"], recipe["look"] in LIGHT
    accent, ink, white = rgb(recipe.get("accent", "#ffc93c")), (30, 27, 34), (250, 247, 240)
    type_rgb = ink if light else white
    tall = recipe.get("format", "vertical") == "vertical"
    look = dict(g.LOOKS[film_look]); look["vignette"] *= 0.62
    if film_look == "wall":
        look["board"] = "cork.png"
    film = g.Film(doc.duration, fps=30, look=look)
    film.fade_in, film.fade_out = 0.0, 0.7
    res, wide, beats = doc.res(), 3300, recipe["beats"]
    spots, bottom, trail = [], 0, []

    def word_time(line, wanted):
        for w, start, _ in doc.seg[line]["words"]:
            if plain_words(w) == plain_words(wanted):
                return start - 0.08
        for w, start, _ in doc.seg[line]["words"]:
            if plain_words(wanted) and plain_words(w).startswith(plain_words(wanted)):
                return start - 0.08
        print(f"Note: line {line} does not say {wanted}")
        return None

    def fit(text, most, width=wide, size=1500):
        """Break big words into lines that fill the width."""
        words, best = str(text).split(), None
        for count in range(1, min(len(words), most) + 1):
            target, rows, now = len(" ".join(words)) / count, [], ""
            for w in words:
                if now and len(now) + len(w) / 2 > target and len(rows) < count - 1:
                    rows.append(now); now = w
                else:
                    now = f"{now} {w}".strip()
            rows.append(now)
            longest = max(g.text_width(res, r, 100, "cond", 0.04) for r in rows)
            s = min(size, width / longest * 100 * 0.94)
            if best is None or s * (len(rows) ** 0.35) > best[0] * (len(best[1]) ** 0.35):
                best = (s, rows)
        return best

    def put(item, x, y, t, line, tilt):
        """Add one thing at the top of y. Returns its height, and its middle."""
        if "title" in item:
            s, rows = fit(item["title"], 3)
            for n, row in enumerate(rows):
                film.add(g.BigText(row, x, y + s * (n * 1.02 + 0.82), s, t + n * 0.16, rgb=ink if item.get("bar") else type_rgb, shadow=not light and not item.get("bar"), grunge=not light, bar=accent if item.get("bar") else None, bar_h=0.92, hit=0.5 if not n else None))
            return s * (len(rows) * 1.02 + 0.12)
        if "number" in item:
            text = f"{item.get('before', '')}{item['number']:,}{item.get('after', '')}"
            s = min(2100, wide / max(1, len(text)) / 0.46)
            if item.get("label"):  # its label is drawn at a quarter of the size, so a long label sets the size
                s = min(s, wide / g.text_width(res, str(item["label"]), 100, "cond", 0.12) * 100 / 0.24)
            film.add(g.Counter(x, y + s * 0.82, s, item["number"], t, dur=item.get("roll", 0.9), prefix=item.get("before", ""), suffix=item.get("after", ""), caption=item.get("label"), rgb=accent if not light else rgb(recipe.get("accent", "#c4552e"))))
            return s * (1.45 if item.get("label") else 1.05)
        if "card" in item:
            lines = [row for v in item.get("lines", []) for row in textwrap.wrap(str(v), 25)]; big = min(430, wide * 0.8 / max(4, len(item["card"])) / 0.8); h = 980 + 330 * len(lines)
            film.add(g.Card(x, y + h / 2, wide * 0.94, h, t, title=item["card"], lines=lines, accent=accent, title_size=big, body_size=205))
            return h
        if "paper" in item:
            h = 2900
            film.add(g.PaperDoc(x, y + h / 2, 2700, h, rot=tilt, t_in=t, rows=12, sentence_row=4, sentence_size=165, header=tuple((v, 175 if not n else 96, "serif" if not n else "mono") for n, v in enumerate(item["paper"])), sentence=item.get("quote")))
            return h
        if "photo" in item:
            if item.get("empty"):
                film.add(g.Card(x, y + 1000, 2700, 2000, t, title="", lines=[item.get("label", "Your picture here")], rgb=(214, 208, 198), accent=accent, body_size=200)); return 2000
            w, h = doc.meta[item["photo"]]["w"], doc.meta[item["photo"]]["h"]; width = min(2900, 2700 * w / h)
            film.add(g.Print(item["photo"], x, y + width * h / w / 2, width, rot=tilt, t_in=t, label=item.get("label"), label_t=t + 0.4, pin=not light)); return width * h / w + 120
        if "ledger" in item:
            film.add(g.Ledger(x, y + 1350, 2300, rot=tilt, t_in=t, label=item["ledger"])); return 2750
        if "map" in item:
            data = json.loads((doc.prep / f"map_{line}.json").read_text()); edge = data["frame"][2]; size = 3700
            chart = film.add(g.GeoMap(data, size / 2 / edge, origin=(x, y + size / 2), look="explainer" if film_look in ("studio", "night", "blueprint") else "period", t_in=t - 0.05))
            route = item["map"] if isinstance(item["map"], list) else [item["map"]]
            for n, name in enumerate(route):
                px, py = chart.place(name); when = word_time(line, item.get("words", {}).get(name, name.split()[0])) if n or item.get("words") else None
                pin = film.add(g.XMarker(px, py, name.upper(), t_in=when or t + 0.25 + n * 0.9, side="left" if px > x + 300 else "right", size=2.1, label_size=135))
                if film_look not in ("studio", "night", "blueprint"):
                    pin.lrgb = (58, 34, 20)
                if n:
                    film.add(g.Route(chart.place(route[n - 1]), (px, py), t_in=(when or t + 0.25 + n * 0.9) - 0.75, dur=0.9, bend=0.2, width=30))
            return size
        if "dots" in item:
            count, side = min(400, item["dots"]), 0
            side = math.ceil(math.sqrt(count * 1.6)); step = wide * 0.9 / side
            film.add(g.DotField([(x - wide * 0.45 + (n % side + 0.5) * step, y + (n // side + 0.5) * step) for n in range(count)], t, t + item.get("roll", 1.6), rgb=accent, r=step * 0.3))
            return math.ceil(count / side) * step
        stop(f"beat {line}: unknown thing to show: {', '.join(item)}")

    for i, beat in enumerate(beats, 1):
        things = [v for v in beat.get("show", []) if not {"stamp", "circle", "under"} & set(v)]
        marks = [v for v in beat.get("show", []) if {"stamp", "circle", "under"} & set(v)]
        side = 0 if tall and not i % 3 else (1 if i % 2 else -1)
        x, y = (side * 900, bottom) if tall else ((i - 1) * 5600, side * 500)
        start, end, tops = doc.L(i), doc.E(i), []
        for n, item in enumerate(things):
            t = word_time(i, item["on"]) if item.get("on") else None
            t = max(0.02 if i == 1 else start - 0.12, t if t is not None else start - 0.12 + (end - start) * 0.55 * n / max(1, len(things)))
            if i == 1 and not n:
                t = -0.5  # the first thing is there on the first frame
            h = put(item, x, y, t, i, (-1.6, 1.3, -0.7)[n % 3]); tops.append((x, y, h, t)); y += h + 330
        if not tops:
            tops.append((x, y, 1200, start)); y += 1200
        for mark in marks:
            mx, my, mh, _ = tops[min(mark.get("at", len(tops)) - 1, len(tops) - 1)]
            t = (word_time(i, mark["on"]) if mark.get("on") else None) or start + (end - start) * 0.7
            if "stamp" in mark:
                at, size = min(mark.get("at", len(tops)) - 1, len(tops) - 1), min(820, 2700 / max(3, len(mark["stamp"])) / 0.5)
                under = not set(things[at] if things else {}) & {"paper", "ledger", "photo", "map", "card"}
                film.add(g.Stamp(mark["stamp"].upper(), mx + 120, my + (mh + size * 0.72 if under else mh * 0.62), size=size, t_in=t, z=95, rgb=rgb(mark.get("colour", "#e0261c")))); film.cue("boom", t, 0.4)
                if under:  # big words stay readable: the stamp lands below them, and the camera makes room
                    tops[at] = (mx, my, mh + size * 1.5, tops[at][3]); y = max(y, my + mh + size * 1.5 + 330)
            elif "circle" in mark:
                film.add(g.PenMark("ellipse", mx, my + mh / 2, wide * 0.98, mh * 1.12, t_in=t, dur=0.6, width=40, rgb=accent if not light else (190, 34, 28)))
            else:
                film.add(g.PenMark("underline", mx, my + mh + 60, wide * 0.8, 60, t_in=t, dur=0.45, width=44, rgb=accent if not light else (190, 34, 28)))
        spots.append((x, tops, start, end)); bottom = y + 900 if tall else bottom
        trail.append((x, tops[0][1], tops[-1][1] + tops[-1][2]))
    if recipe.get("string", film_look in ("wall", "slate", "charcoal")):
        for i in range(1, len(trail)):
            a, b = trail[i - 1], trail[i]
            film.add(g.StringLine((a[0], a[2] + 60), (b[0], b[1] - 60) if tall else (b[0] - 1700, b[1] + 500), t_in=doc.L(i + 1) - 0.45, dur=0.6, sag=0.05, width=20, persist=True))
    base = 1.04 if tall else 0.6
    for i, (x, tops, start, end) in enumerate(spots, 1):
        lift = 420 if tall else 260  # room for the captions
        for n, (tx, ty, th, t) in enumerate(tops):
            leave = tops[n + 1][3] - 0.12 if n + 1 < len(tops) else (spots[i][1][0][3] - 0.25 if i < len(spots) else end + 0.4)
            fits = min(base, (4300 if tall else 3000) / th * (1 if tall else 0.6))
            both = n and th + tops[n - 1][2] < (3600 if tall else 2300)
            cy, zoom = (ty + th / 2 + lift, fits) if not both else ((tops[n - 1][1] + ty + th) / 2 + lift, fits * 0.96)
            if i == 1 and not n:
                film.shot(0, tx, cy, zoom * 1.5, -2.2, strength=0.3); film.shot(0.3, tx, cy, zoom * 0.97, -0.8, strength=0.3); film.shake(0.02, 26, 0.45)
            else:
                film.shot(t + 0.36, tx, cy, zoom * 0.95, (-0.9, 0.8)[(i + n) % 2], strength=0.38)
            if leave > t + 0.9:
                film.shot(leave - 0.05, tx + 60, cy + 40, zoom * 1.06, (0.5, -0.6)[(i + n) % 2], strength=0.38)
    x0, x1 = min(s[0] for s in spots) - 1900, max(s[0] for s in spots) + 1900
    y0, y1 = min(s[1][0][1] for s in spots) - 500, max(s[1][-1][1] + s[1][-1][2] for s in spots) + 700
    film.shot(doc.duration, (x0 + x1) / 2, (y0 + y1) / 2, max(0.1, min(3840 / (x1 - x0), (6826 if tall else 2160) / (y1 - y0))) if not recipe.get("hold") else base * 1.2, 0, radius=30000, strength=0.05)
    return film


SCENE = '''import json, sys
from pathlib import Path
sys.path.insert(0, {here!r})
from board import build
def build_film(doc):
    return build(doc, json.loads((Path(__file__).parent / "recipe.json").read_text()))
'''


# ---------------------------------------------------------------- captions, made by libass so that every script is shaped correctly
def captions(segments, path, size, accent, font):
    w, h = size; tall = h > w
    clock = lambda t: f"{int(t // 3600)}:{int(t // 60 % 60):02d}:{t % 60:05.2f}"
    a = accent.lstrip("#"); hot = f"&H00{a[4:6]}{a[2:4]}{a[0:2]}&"
    rows = [f"[Script Info]\nScriptType: v4.00+\nPlayResX: {w}\nPlayResY: {h}\nWrapStyle: 0\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV\n"
            f"Style: s,{font},{round(w * (0.122 if tall else 0.062))},&H00FFFFFF,&H00160C10,&H80000000,-1,1,{round(w * (0.0085 if tall else 0.0045))},{round(w * 0.002)},2,{round(w * 0.07)},{round(w * 0.07)},{round(h * (0.15 if tall else 0.06))}\n\n[Events]\nFormat: Layer, Start, End, Style, Text\n"]
    for s in segments:
        words, group, groups = s["words"], [], []
        for word in words:
            group.append(word)
            if len(group) == (3 if tall else 5) or re.search(r"[.!?…।,]$", word[0]):
                groups.append(group); group = []
        groups += [group] if group else []
        for g_index, group in enumerate(groups):
            for n, word in enumerate(group):
                end = group[n + 1][1] if n + 1 < len(group) else (groups[g_index + 1][0][1] if g_index + 1 < len(groups) else s["end"] + 0.15)
                line = " ".join(f"{{\\c{hot}\\fscx108\\fscy108}}{v[0]}{{\\c&HFFFFFF&\\fscx100\\fscy100}}" if k == n else v[0] for k, v in enumerate(group))
                rows.append(f"Dialogue: 0,{clock(word[1])},{clock(max(end, word[1] + 0.05))},s,{line}\n")
    path.write_text("".join(rows), encoding="utf-8")


FONTS = {"latin": ("Poppins", "ofl/poppins/Poppins-ExtraBold.ttf"), "devanagari": ("Poppins", "ofl/poppins/Poppins-ExtraBold.ttf"), "bengali": ("Hind Siliguri", "ofl/hindsiliguri/HindSiliguri-Bold.ttf"), "gurmukhi": ("Baloo Paaji 2", None), "gujarati": ("Hind Vadodara", "ofl/hindvadodara/HindVadodara-Bold.ttf"), "tamil": ("Hind Madurai", "ofl/hindmadurai/HindMadurai-Bold.ttf"), "telugu": ("Hind Guntur", "ofl/hindguntur/HindGuntur-Bold.ttf"), "arabic": ("Cairo", None)}


def caption_font(text, cache):
    ranges = {"devanagari": "\u0900-\u097f", "bengali": "\u0980-\u09ff", "gurmukhi": "\u0a00-\u0a7f", "gujarati": "\u0a80-\u0aff", "tamil": "\u0b80-\u0bff", "telugu": "\u0c00-\u0c7f", "arabic": "\u0600-\u06ff"}
    name, file = FONTS[next((k for k, v in ranges.items() if re.search(f"[{v}]", text)), "latin")]
    if file:
        path = cache / Path(file).name
        if not path.exists():
            cache.mkdir(parents=True, exist_ok=True)
            with urllib.request.urlopen(f"https://raw.githubusercontent.com/google/fonts/main/{file}", timeout=60) as answer:  # Open Font License
                path.write_bytes(answer.read())
    return name


def burn(video, sound, segments, out, size, film, cache, show=True):
    """Join picture, sound and captions."""
    filters = []
    if show:
        font = caption_font(" ".join(s["caption"] for s in segments), cache / "fonts")
        captions(segments, video.with_suffix(".ass"), size, film.get("accent", "#ffc93c"), font)
        filters = ["-vf", f"ass={video.with_suffix('.ass')}:fontsdir={cache / 'fonts'}"]
    run(["ffmpeg", "-y", "-v", "error", "-i", video, *(["-i", sound, "-c:a", "aac", "-b:a", "160k"] if sound else []), *filters, "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out])


def load(args, folder):
    """The recipe, from a file or a template with the user's own words in it."""
    library = json.loads((folder / "templates.json").read_text(encoding="utf-8"))
    if args.list:
        for t in library:
            print(f"{t['id']}: {t['title']}. {t['idea']}")
        sys.exit()
    if args.template:
        t = next((v for v in library if v["id"] == args.template), None) or stop(f"there is no template called {args.template}")
        words = {v["key"]: v["value"] for v in t.get("inputs", [])}
        for pair in args.set or []:
            key, _, value = pair.partition("=")
            if key not in words:
                stop(f"{t['id']} has no field {key}. It has: {', '.join(words) or 'none'}")
            words[key] = value
        return fill(t["film"], words), t["id"]
    if not args.film:
        stop("give a recipe file, or --template NAME. See --list")
    film = json.loads(Path(args.film).read_text(encoding="utf-8"))
    return film.get("film", film), Path(args.film).stem


def arguments(description):
    p = argparse.ArgumentParser(description=description, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("film", nargs="?")
    p.add_argument("--template"); p.add_argument("--set", action="append"); p.add_argument("--list", action="store_true")
    p.add_argument("--out"); p.add_argument("--stills"); p.add_argument("--size"); p.add_argument("--work"); p.add_argument("--photos")
    p.add_argument("--no-voice", action="store_true"); p.add_argument("--no-captions", action="store_true")
    return p


def main():
    args = arguments(__doc__).parse_args()
    film, name = load(args, HERE)
    film["look"] = film.get("look") if film.get("look") in LOOKS else "wall"
    if not film.get("beats"):
        stop("the recipe has no beats")
    size = tuple(map(int, args.size.lower().split("x"))) if args.size else ((1080, 1920) if film.get("format", "vertical") == "vertical" else (1920, 1080))
    cache = Path.home() / ".cache" / "open-video-skills"
    work = Path(args.work or f"{name}-work").resolve(); work.mkdir(parents=True, exist_ok=True)
    print("Making the voice" if not args.no_voice else "Timing without a voice")
    total, segments = voices(film, work, args.no_voice)
    photos(film, work, args.photos)
    for i, beat in enumerate(film["beats"], 1):
        for item in beat.get("show", []):
            if "map" in item:
                names = item["map"] if isinstance(item["map"], list) else [item["map"]]
                lost = [n for n in names if n not in film.get("map", {}).get("places", {})]
                if lost:
                    stop(f"beat {i}: add {', '.join(lost)} to map.places, as [latitude, longitude]")
                (work / "assets" / "prep" / f"map_{i}.json").write_text(json.dumps(map_data({"places": {n: film["map"]["places"][n] for n in names}, "span": film["map"].get("span", 14)}, cache)))
    (work / "recipe.json").write_text(json.dumps(film, ensure_ascii=False)); (work / "scene.py").write_text(SCENE.format(here=str(HERE)))
    run([sys.executable, ENGINE / "get_fonts.py", "--project", work])
    dimension = f"{size[0]}x{size[1]}"
    if args.stills:
        shutil.rmtree(work / "out" / "probe", ignore_errors=True)
        times = ",".join(f"{s['start'] + (s['end'] - s['start']) * k:.2f}" for s in segments for k in ((0.15, 0.85) if s["duration"] > 2.4 else (0.8,)))
        run([sys.executable, ENGINE / "render.py", "--project", work, "--size", f"{size[0] // 3}x{size[1] // 3}", "--probe", f"{times},{total - 0.8:.2f}"])
        found = sorted((work / "out" / "probe").glob("t*.png"))
        (work / "stills.txt").write_text("".join(f"file '{p}'\nduration 1\n" for p in found)); across = min(8, len(found))
        run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", work / "stills.txt", "-vf", f"tile={across}x{math.ceil(len(found) / across)}:padding=6", "-frames:v", "1", "-q:v", "3", args.stills])
        print(f"Wrote {args.stills}"); return
    out = Path(args.out or f"{name}.mp4"); silent = work / "picture.mp4"
    if not args.no_voice:
        sys.path[:0] = [str(ENGINE), str(work)]
        import engine
        mix(film, work, total, segments, build(engine.Doc(work), film).all_cues())
    print(f"Drawing {total:.0f} seconds"); run([sys.executable, ENGINE / "render.py", "--project", work, "--size", dimension, "--out", silent])
    burn(silent, None if args.no_voice else work / "audio" / "mix.wav", segments, out, size, film, cache, not args.no_captions)
    print(f"Wrote {out}")


if __name__ == "__main__":
    main()
