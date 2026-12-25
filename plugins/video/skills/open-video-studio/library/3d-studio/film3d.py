#!/usr/bin/env python3
"""Makes a 3D film from one small recipe: puppets with faces that act, in a built world with real light, and a voice that moves their lips.

  python3 film3d.py film.json --out film.mp4
  python3 film3d.py --template liminal-lift --out film.mp4
  python3 film3d.py --template logo-3d --set name="Asha Foods" --out logo.mp4
  python3 film3d.py film.json --stills sheet.jpg     three pictures of each shot, to look at first
  python3 film3d.py --list                           every template
  options: --size 720x1280  --quality draft|fast|good|best (fast needs no graphics card)  --blender /path/to/blender  --no-voice  --no-captions  --work folder

Needs Blender: either `pip install bpy` for the Python in use, or the Blender program. A graphics card is used if there is one.
Voices, music and feelings come from ../scene-library.
"""
import importlib.util
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "documentary-studio"))
from board import SOUND, arguments, burn, load, run, stop  # noqa: E402

LOOKS, QUALITY = ("toy", "clay", "noir"), ("draft", "fast", "good", "best")
WORLDS = ("studio", "pedestal", "corridor", "forest", "snowforest", "campfire", "street", "moon", "island", "roof", "stairs", "stage")
LIGHTS = ("day", "golden", "night", "studio", "neon", "horror", "soft")
CAMERAS = ("still", "push", "pull", "orbit", "crane", "rise", "low", "follow", "speaker", "turn")
GAP = {"suspense": 0.55, "sad": 0.55, "shocked": 0.45, "secret": 0.45, "crying": 0.6}


def check(film):
    if not film.get("shots"):
        stop("the recipe has no shots")
    for i, s in enumerate(film["shots"], 1):
        for key, names in (("world", WORLDS), ("light", LIGHTS), ("camera", CAMERAS)):
            if key in s and s[key] not in names:
                stop(f"shot {i}: {key} \"{s[key]}\" is not one of {', '.join(names)}")
        for line in s.get("say", []):
            if line.get("by", 1) > max(1, len(s.get("cast", []))):
                stop(f"shot {i}: a line is for character {line['by']}, who is not there")
    film["look"] = film.get("look") if film.get("look") in LOOKS else "toy"


def sound(film, work, silent):
    """Voices for every line, then the length of each shot."""
    voices, lines = film.get("voices", {}), []
    for i, s in enumerate(film["shots"]):
        if s.get("tell"):
            lines.append((i, {"by": 0, **(s["tell"] if isinstance(s["tell"], dict) else {"text": s["tell"]})}))
        lines += [(i, {"by": 1, **line}) for line in s.get("say", [])]
    asked = []
    for n, (i, line) in enumerate(lines):
        cast = film["shots"][i].get("cast", []); who = cast[line["by"] - 1]["who"] if line["by"] else "narrator"
        high = {"girl": 1.18, "boy": 1.12, "grandma": 0.92, "grandpa": 0.92, "cat": 1.16, "rabbit": 1.24, "bear": 0.84, "panda": 0.95, "owl": 0.94, "fox": 1.08, "dog": 1.06, "ghost": 0.92}.get(who, 1)
        woman = who in ("girl", "boy", "woman", "grandma", "cat", "rabbit", "fox")
        hindi = film.get("language") == "hi" or re.search("[\u0900-\u097f]", line["text"])
        usual = {("narrator", False): "bm_george", ("narrator", True): "hm_omega"}.get((who, bool(hindi))) or ({True: "hf_alpha", False: "hm_psi"} if hindi else {True: "af_heart", False: "am_puck"})[woman]
        asked.append({"id": f"l{n:02d}", "name": who, "text": line["text"], "voice": line.get("voice") or voices.get(who) or usual, "pitch": line.get("pitch", 1 if who in voices else high), "feel": line.get("feel", "auto"), "power": line.get("power", 0), **({"effect": "robot"} if who == "robot" else {"effect": "ghost"} if who == "ghost" else {})})
    if asked and not silent:
        (work / "say.json").write_text(json.dumps({"language": film.get("language", "auto"), "music": film.get("music", "none"), "lines": asked}))
        run(["node", SOUND, "say", work / "say.json", work / "voice"]); made = json.loads((work / "voice" / "lines.json").read_text())
    else:
        made = []
        for a in asked:
            text = re.sub(r"\[\w+\]|\*", "", a["text"]).strip(); seconds = max(1.0, len(text) / 14); words = text.split(); made.append({"id": a["id"], "file": "", "text": text, "feel": a["feel"] if a["feel"] != "auto" else "plain", "power": 0.8, "seconds": seconds, "words": [[w, seconds * n / len(words), seconds * (n + 1) / len(words)] for n, w in enumerate(words)], "lips": [[abs(math.sin(q * 0.31)) * 0.8, 0] for q in range(int(seconds * 30) + 1)]})
    start, segments, tracks, cues = 0.0, [], [], []
    for i, s in enumerate(film["shots"]):
        at, own = (0.3 if i else 0.25) + s.get("wait", 0), []
        for (shot, line), m, a in zip(lines, made, asked):
            if shot != i:
                continue
            stressed = [n for n, w in enumerate(re.sub(r"\[\w+\]", " ", a["text"]).split()) if "*" in w]
            own.append({"at": round(at, 3), "seconds": m["seconds"], "by": line["by"], "feel": m["feel"], "power": m["power"], "lips": m["lips"], "strong": [m["words"][n][1] for n in stressed if n < len(m["words"])]})
            segments.append({"caption": m["text"], "start": start + at, "end": start + at + m["seconds"], "words": [[w, round(start + at + b, 3), round(start + at + c, 3)] for w, b, c in m["words"]]})
            if m["file"]:
                tracks.append({"t": round(start + at, 3), "file": f"voice/{m['file']}"})
            at += m["seconds"] + line.get("gap", GAP.get(m["feel"], 0.22))
        s["lines"], s["seconds"] = own, round(max(s.get("seconds", 2.5), at + 0.25) * 24) / 24
        cues += [{"t": round(start + 0.05 + n * 0.45, 3), "sound": c, "volume": 0.9} if isinstance(c, str) else {**c, "t": start + c["t"]} for n, c in enumerate(s.get("sounds", ["boom"] if not i else []))]
        if i:
            cues.append({"t": max(0, start - 0.12), "sound": "whoosh", "volume": 0.3})
        start += s["seconds"]
    if not silent:
        (work / "mix.json").write_text(json.dumps({"seconds": start, "music": film.get("music", "magic"), "cues": cues, "voices": tracks})); run(["node", SOUND, "mix", work / "mix.json", work / "mix.wav"])
    return start, segments


def blender(chosen):
    if chosen:
        return [chosen, "-b", "--factory-startup", "-P", str(HERE / "scene3d.py"), "--"]
    if importlib.util.find_spec("bpy"):
        return [sys.executable, str(HERE / "scene3d.py")]
    found = shutil.which("blender") or next((p for p in ("/Applications/Blender.app/Contents/MacOS/Blender",) if Path(p).exists()), None)
    return blender(found) if found else stop("Blender was not found. Run `pip install bpy`, or give --blender with the path to the program")


def main():
    parser = arguments(__doc__); parser.add_argument("--quality", choices=QUALITY, default="fast"); parser.add_argument("--blender"); args = parser.parse_args()
    film, name = load(args, HERE); check(film); size = tuple(map(int, args.size.lower().split("x"))) if args.size else ((720, 1280) if film.get("format", "vertical") == "vertical" else (1280, 720))
    work = Path(args.work or f"{name}-work").resolve(); frames = work / "frames"; shutil.rmtree(frames, ignore_errors=True); frames.mkdir(parents=True)
    engine = blender(args.blender); cache = Path.home() / ".cache" / "open-video-skills"; font = cache / "fonts" / "Poppins-ExtraBold.ttf"
    if not font.exists():
        font.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen("https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-ExtraBold.ttf", timeout=60) as answer:  # Open Font License
            font.write_bytes(answer.read())
    silent = args.no_voice or bool(args.stills); total, segments = sound(film, work, silent); held = {"clay": 2}.get(film["look"], film.get("held", 1 if args.quality == "best" else 2))
    job = {"look": film["look"], "accent": film.get("accent", "#ffb03b"), "size": size, "quality": args.quality, "held": held, "out": str(frames), "font": str(font), "shots": film["shots"]}
    if args.stills:
        job["size"], job["only"], at = [size[0] // 2, size[1] // 2], [], 0
        for s in film["shots"]:
            count = round(s["seconds"] * 24); job["only"] += [at + round(count * k / held) * held for k in (0.12, 0.5, 0.88)]; at += count
    (work / "job.json").write_text(json.dumps(job)); begun = time.time(); count = len(job.get("only") or range(0, round(total * 24), held)); print(f"Drawing {count} pictures for {total:.0f} seconds of film", flush=True)
    done = subprocess.run([*engine, str(work / "job.json")], stdout=subprocess.DEVNULL if os.name == "nt" else open(work / "blender.log", "w"), stderr=subprocess.STDOUT)
    made = sorted(frames.glob("f*.jpg"))
    if done.returncode or not made:
        stop("Blender stopped: " + "".join((work / "blender.log").read_text(errors="replace").splitlines(True)[-6:]) if (work / "blender.log").exists() else "Blender stopped")
    print(f"{(time.time() - begun) / len(made):.1f} seconds for each picture")
    if args.stills:
        (work / "stills.txt").write_text("".join(f"file '{p}'\nduration 1\n" for p in made)); across = min(9, len(made)); run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", work / "stills.txt", "-vf", f"tile={across}x{math.ceil(len(made) / across)}:padding=5", "-frames:v", "1", "-q:v", "3", args.stills]); print(f"Wrote {args.stills}"); return
    out, picture = Path(args.out or f"{name}.mp4"), work / "picture.mp4"; run(["ffmpeg", "-y", "-v", "error", "-framerate", f"24/{held}", "-pattern_type", "glob", "-i", frames / "f*.jpg", "-r", "24", "-c:v", "libx264", "-crf", "14", "-preset", "veryfast", "-pix_fmt", "yuv420p", picture])
    burn(picture, None if args.no_voice else work / "mix.wav", segments, out, size, film, cache, not args.no_captions and bool(segments)); print(f"Wrote {out}")


if __name__ == "__main__":
    main()
