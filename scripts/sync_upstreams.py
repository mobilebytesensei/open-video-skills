#!/usr/bin/env python3
"""Keep skills in step with the projects they come from. See upstreams.json.

  python3 scripts/sync_upstreams.py                    show what changed
  python3 scripts/sync_upstreams.py --apply            also pull new versions of copied skills
  python3 scripts/sync_upstreams.py --reviewed wangp   mark a watched skill as up to date

Upstream files are treated as untrusted: they are read and copied, never run.
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
SKILLS = ROOT / "plugins" / "video" / "skills" / "open-video-studio" / "library"
GUIDE = "GUIDE.md"  # our name for a skill's SKILL.md, so that Claude lists only the studio
CONFIG = ROOT / "upstreams.json"
OURS = {"menu.json"}  # files in a copied skill that belong to this repo
CODE = {".py", ".sh", ".js", ".mjs", ".ts", ".ps1", ".bat", ".cmd", ".rb", ".pl"}


def git(folder, *arguments, text=True):
    command = ["git", "-c", "core.hooksPath=/dev/null", "-C", str(folder), *arguments]
    return subprocess.run(command, check=True, capture_output=True, text=text).stdout


def fetch(repo, branch, commit, folder):
    """Fetch only the pinned commit and the newest one. Nothing is checked out."""
    git(folder, "init", "-q")
    git(folder, "remote", "add", "origin", f"https://github.com/{repo}")
    git(folder, "fetch", "-q", "--depth=1", "--filter=blob:none", "origin", commit)
    git(folder, "fetch", "-q", "--depth=1", "--filter=blob:none", "origin", branch)
    return git(folder, "rev-parse", "FETCH_HEAD").strip()


def changes(folder, old, new, paths):
    output = git(folder, "diff", "--name-status", "--no-renames", "-z", old, new, "--", *paths)
    parts = output.split("\0")[:-1]
    return [(parts[i], parts[i + 1]) for i in range(0, len(parts), 2)]


def digest(folder):
    """A fingerprint of a copied skill, without the files that belong to this repo."""
    total = hashlib.sha256()
    for path in sorted(p for p in folder.rglob("*") if p.is_file()):
        name = path.relative_to(folder).as_posix()
        if name not in OURS and "__pycache__" not in name:
            total.update(name.encode() + b"\0" + hashlib.sha256(path.read_bytes()).digest())
    return total.hexdigest()


def is_wanted(relative, item):
    """Apply the optional `include` and `exclude` lists of files and folders."""
    def inside(names):
        return any(relative == name or relative.startswith(f"{name}/") for name in names)
    return ("include" not in item or inside(item["include"])) and not inside(item.get("exclude", []))


def read_tree(folder, commit, item):
    """Return the regular files of a skill. Refuse links, submodules and odd paths."""
    files, base = {}, "" if item["path"] == "." else f"{item['path']}/"
    for line in filter(None, git(folder, "ls-tree", "-r", "-z", commit, "--", base or ".").split("\0")):
        details, name = line.split("\t", 1)
        mode, _, blob = details.split()
        relative = name[len(base):]
        if not is_wanted(relative, item):
            continue
        if mode not in ("100644", "100755") or ".." in Path(relative).parts:
            raise ValueError(f"{name} is not a plain file")
        files[relative] = git(folder, "cat-file", "blob", blob, text=False)
    return files


def add_credit(source, item, commit):
    """Keep the original instructions, and add our credit fields to the frontmatter."""
    match = re.match(r"---\r?\n(.*?)\r?\n---\r?\n", source, re.S)
    meta = yaml.safe_load(match.group(1)) if match else None
    if not isinstance(meta, dict) or meta.get("name") != item["skill"]:
        raise ValueError("SKILL.md no longer has the expected name")
    if item.get("english"):
        meta["description"] = f"{item['english']}\n{str(meta.get('description', '')).strip()}\n"
    meta["license"] = item["license"]
    extra = meta.get("metadata") if isinstance(meta.get("metadata"), dict) else {}
    meta["metadata"] = {**extra, "author": item["author"], "source": f"https://github.com/{item['repo']}", "source-commit": commit}
    front = yaml.safe_dump(meta, allow_unicode=True, sort_keys=False, width=100000)
    return f"---\n{front}---\n{source[match.end():]}"


def pull(folder, item, commit):
    files = read_tree(folder, commit, item)
    if "SKILL.md" not in files:
        raise ValueError("SKILL.md was removed or moved")
    files[GUIDE] = add_credit(files.pop("SKILL.md").decode("utf-8"), item, commit).encode("utf-8")
    files.setdefault("LICENSE", git(folder, "show", f"{commit}:{item['license_file']}", text=False))
    target = SKILLS / item["skill"]
    for path in [p for p in target.rglob("*") if p.is_file()]:
        name = path.relative_to(target).as_posix()
        if name not in OURS and name not in files:
            path.unlink()
    for name, content in files.items():
        if name in OURS:
            continue
        path = target / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(content)
    item["commit"] = commit
    item["digest"] = digest(target)


def describe(item, changed, new):
    names = {"A": "added", "D": "removed", "M": "changed", "T": "changed"}
    lines = [f"[Compare the changes](https://github.com/{item['repo']}/compare/{item['commit'][:12]}...{new[:12]})", ""]
    for status, name in changed[:40]:
        safe = re.sub(r"[`\r\n|<>@]", "", name)
        warning = " **(code: read it before merging)**" if Path(name).suffix.lower() in CODE else ""
        lines.append(f"- {names.get(status[0], 'changed')}: `{safe}`{warning}")
    if len(changed) > 40:
        lines.append(f"- and {len(changed) - 40} more")
    return "\n".join(lines) + "\n"


def sync_copied(item, apply, force):
    with tempfile.TemporaryDirectory() as folder:
        new = fetch(item["repo"], item["branch"], item["commit"], folder)
        changed = changes(folder, item["commit"], new, [item["path"], item["license_file"]])
        base = "" if item["path"] == "." else f"{item['path']}/"
        changed = [(status, name) for status, name in changed if name == item["license_file"]
                   or name.startswith(base) and is_wanted(name[len(base):], item)]
        if not changed and not force:
            return None
        if any(name == item["license_file"] or Path(name).name.upper().startswith("LICEN") for _, name in changed):
            text = "The licence changed, so nothing was pulled. Read it, then decide whether this skill can stay.\n\n"
            return "problem", text + describe(item, changed, new)
        text = describe(item, changed, new)
        if apply:
            pull(folder, item, new)
        return "pulled" if apply else "new version", text


def check_watched(item):
    with tempfile.TemporaryDirectory() as folder:
        new = fetch(item["repo"], item["branch"], item["commit"], folder)
        changed = changes(folder, item["commit"], new, item["paths"])
        if not changed:
            return None
        text = describe(item, changed, new) + f"""
To update it, open this repo in Claude Code and say:

> Compare the {item['skill']} skill with the upstream changes since {item['commit'][:12]}. Update anything that is out of date, then run `python3 scripts/sync_upstreams.py --reviewed {item['skill']}` and open a pull request.
"""
        return "needs review", text


def save(config):
    CONFIG.write_text(json.dumps(config, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def mark_reviewed(config, skill):
    item = next((i for i in config["watched"] if i["skill"] == skill), None)
    if item is None:
        sys.exit(f"Error: {skill} is not in the watched list")
    old = item["commit"]
    with tempfile.TemporaryDirectory() as folder:
        item["commit"] = fetch(item["repo"], item["branch"], old, folder)
    path = SKILLS / skill / GUIDE
    text = path.read_text(encoding="utf-8")
    path.write_text(text.replace(old[:7], item["commit"][:7]), encoding="utf-8")
    save(config)
    print(f"{skill}: reviewed up to {item['commit'][:12]}. Check that the date and version in {GUIDE} are right too.")


def main():
    parser = argparse.ArgumentParser(description="Keep skills in step with their sources")
    parser.add_argument("--apply", action="store_true", help="pull new versions of copied skills")
    parser.add_argument("--force", action="store_true", help="with --apply, pull copied skills again even if unchanged")
    parser.add_argument("--reviewed", metavar="SKILL", help="mark a watched skill as up to date")
    parser.add_argument("--reports", type=Path, help="folder for pulled.md and one review file for each other skill")
    options = parser.parse_args()
    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    if options.reviewed:
        return mark_reviewed(config, options.reviewed)
    results, failed = [], False
    for kind in ("copied", "watched"):
        for item in config[kind]:
            try:
                found = sync_copied(item, options.apply, options.force) if kind == "copied" else check_watched(item)
            except (subprocess.CalledProcessError, ValueError, UnicodeDecodeError, OSError) as error:
                reason = error.stderr if isinstance(error, subprocess.CalledProcessError) else error
                reason = reason.decode(errors="replace") if isinstance(reason, bytes) else str(reason)
                found, failed = ("problem", f"Could not check this skill: {reason.strip()[-300:]}\n"), True
            print(f"{item['skill']}: {found[0] if found else 'up to date'}")
            if found:
                results.append((item["skill"], *found))
    if options.apply:
        save(config)
    if options.reports:
        options.reports.mkdir(parents=True, exist_ok=True)
        pulled = [f"## {skill}\n\n{text}" for skill, status, text in results if status == "pulled"]
        if pulled:
            (options.reports / "pulled.md").write_text("\n".join(pulled), encoding="utf-8")
        for skill, status, text in results:
            if status != "pulled":
                (options.reports / f"review-{skill}.md").write_text(text, encoding="utf-8")
    else:
        for skill, status, text in results:
            print(f"\n{skill} ({status})\n{text}")
    return 1 if failed and not options.reports else 0


if __name__ == "__main__":
    sys.exit(main())
