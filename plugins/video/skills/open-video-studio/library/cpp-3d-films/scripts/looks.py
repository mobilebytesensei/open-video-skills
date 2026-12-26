#!/usr/bin/env python3
"""Search the 630 looks of C++ 3D Styles, download it, and take one look as a small project.

  looks.py find wet street neon             the best looks for these words, without a download
  looks.py find --mood Tender --light Night      by mood, light, camera, family, scale or movement
  looks.py find --near felt-3d              the looks closest to a 3D style of the Scene Library
  looks.py show 503                         one look: what makes it work, and the closest style of ours
  looks.py get                              download the project at the checked version, about 55 MB
  looks.py take 503 ./study                 one look as a C++ project that you can change (after get)
  looks.py index <folder of the project>    write references/looks.json again, after a new version was checked
"""
import argparse, json, os, re, shutil, subprocess, sys
from pathlib import Path

COMMIT = "21d98c164488e72c8a36d21b4824247d39ea9118"
REPO = "https://github.com/petergpt/cpp-3d-styles.git"
HOME = Path(os.environ.get("CPP_3D_STYLES") or Path.home() / ".cache/open-video-skills/cpp-3d-styles")
LIST = Path(__file__).resolve().parent.parent / "references/looks.json"
FACETS = ("family", "mood", "scale", "camera", "light", "movement")
# The 3D styles of the Scene Library, and the words that show a look is close to one of them. The first match wins.
NEAR = [
    ("felt-3d", "needle.?felt|felted|felt"), ("knitted", "knit|crochet|yarn"), ("plush-velvet", "velvet|plush"),
    ("clay-3d", "claymation|plasticine|clay"), ("candy-glass", "stained glass|blown glass|jelly|resin|sugar glass|glass"),
    ("porcelain", "porcelain|celadon|ceramic|enamel"), ("liquid-chrome", "chrome|mercury|liquid metal"),
    ("brass-toys", "brass|clockwork|automaton|tinplate|copper|bronze"), ("wooden-toys", "wooden|marquetry|walnut|carved wood|plywood"),
    ("marble", "marble|alabaster|limestone"), ("paper-3d", "origami|folded paper|papercut|paper|card(board)?"),
    ("low-poly", "low.?poly|facet"), ("engraving", "engrav|etching|banknote|hatching"), ("two-inks", "dither|1-bit|two.?colou?r|halftone|risograph"),
    ("laser-scan", "point cloud|lidar|scan(ner)?"), ("ink-cel", "cel|comic|anime|ink"), ("sugar-icing", "icing|sugar|cake|cream"),
    ("first-frost", "frost|snow|ice"), ("film-noir", "noir|black.and.white|silhouette"), ("neon-rain", "neon|wet street|rain"),
    ("moon-mist", "moon|mist|fog"),
]


def looks():
    return json.loads(LIST.read_text("utf8"))["looks"]


def line(v):
    return f'#{v["number"]:<4} {v["name"]} · {v["family"]} · {v["mood"]} — {v["shows"]}' + (f'  [close to our style {v["near"]}]' if v.get("near") else "")


def find(a):
    words = [w for w in re.findall(r"[a-z0-9]+", " ".join(a.words).lower()) if len(w) > 2]
    found = []
    for v in looks():
        if any(getattr(a, f) and getattr(a, f).lower() != v[f].lower() for f in FACETS) or (a.near and v.get("near") != a.near):
            continue
        name, tags, rest = v["name"].lower(), " ".join(v["tags"]).lower(), " ".join([v["shows"], v["works"], *(v[f] for f in FACETS)]).lower()
        score = sum(5 * bool(re.search(rf"\b{w}", name)) + 3 * bool(re.search(rf"\b{w}", tags)) + bool(re.search(rf"\b{w}", rest)) for w in words)
        if score or not words:
            found.append((-score, v["number"], v))
    found.sort(key=lambda x: x[:2])
    print("\n".join(line(v) for *_, v in found[: a.count]) or "No look fits. Use fewer words, or words for a material, a light or a movement.")


def one(number):
    v = next((v for v in looks() if v["number"] == number), None)
    return v or sys.exit(f"There is no look {number}. The numbers go from 1 to {len(looks())}.")


def show(a):
    v = one(a.number)
    print(line(v), f'What makes it work: {v["works"]}', " · ".join(f"{f}: {v[f]}" for f in FACETS), f'Words: {", ".join(v["tags"])}', sep="\n")


def git(*args):
    subprocess.run(["git", *args], check=True)


def get(_):
    if not shutil.which("git"):
        sys.exit("git is missing.")
    if not (HOME / ".git").exists():
        HOME.parent.mkdir(parents=True, exist_ok=True)
        git("clone", "--filter=blob:none", "--no-checkout", REPO, str(HOME))
        git("-C", str(HOME), "sparse-checkout", "set", "skills")
    git("-C", str(HOME), "checkout", "--quiet", COMMIT)
    print(f"Ready in {HOME}")


def take(a):
    script = HOME / "styles.py"
    if not script.exists():
        sys.exit("Run this first: looks.py get")
    subprocess.run([sys.executable, str(script), "extract", str(one(a.number)["number"]), str(Path(a.folder).resolve())], check=True)
    if not (shutil.which("clang++") or shutil.which("g++")):
        print("To draw it you also need a C++20 compiler: clang++ or g++.")


def index(a):
    styles = Path(__file__).resolve().parents[2] / "scene-library/engine/finishes.js"
    ours = {int(n): style for style, numbers in re.findall(r'"([\w-]+)": \{ label:.*?from: \[([\d, ]*)\]', styles.read_text("utf8")) for n in numbers.split(",")}
    out = []
    for f in Path(a.folder, "skills/code-to-video-cpp/library/recipes").glob("*.json"):
        d = json.loads(f.read_text("utf8")); r = d["recipe"]
        v = {"number": d["number"], "name": d["style"], "shows": d["action"], "works": r["signature"], **{k: r[k] for k in FACETS}, "tags": r["tags"]}
        # Only the name says what a look is made of: the tags also name small things in the scene
        near = ours.get(d["number"]) or next((n for n, words in NEAR if re.search(rf"\b({words})\b", d["style"].lower())), None)
        out.append({**v, **({"near": near} if near else {})})
    out.sort(key=lambda v: v["number"])
    LIST.write_text('{"about": "The looks of C++ 3D Styles by petergpt and contributors, MIT licence: see LICENSE-cpp-3d-styles.txt. Written by scripts/looks.py index.", "commit": "' + COMMIT + '", "looks": [\n' + ",\n".join(json.dumps(v, ensure_ascii=False) for v in out) + "\n]}\n", "utf8")
    print(f"{len(out)} looks, {sum('near' in v for v in out)} close to one of our styles")


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
s = p.add_subparsers(required=True)
q = s.add_parser("find"); q.add_argument("words", nargs="*"); q.add_argument("--near"); q.add_argument("--count", type=int, default=5); q.set_defaults(run=find)
for f in FACETS:
    q.add_argument(f"--{f}")
q = s.add_parser("show"); q.add_argument("number", type=int); q.set_defaults(run=show)
q = s.add_parser("get"); q.set_defaults(run=get)
q = s.add_parser("take"); q.add_argument("number", type=int); q.add_argument("folder"); q.set_defaults(run=take)
q = s.add_parser("index"); q.add_argument("folder"); q.set_defaults(run=index)
a = p.parse_args()
a.run(a)
