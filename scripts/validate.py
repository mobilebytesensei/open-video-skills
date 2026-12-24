#!/usr/bin/env python3
"""Check the plugin manifests and every skill. Reads files only; never runs skill code."""
import json
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
PLUGIN = ROOT / "plugins" / "video"
SKILLS = PLUGIN / "skills"
MAX_BYTES = 5 * 1024 * 1024
SECRETS = re.compile(
    r"sk-(?:ant|proj)-[\w-]{16,}|gh[pousr]_\w{30,}|github_pat_\w{30,}|AKIA[0-9A-Z]{16}"
    r"|AIza[\w-]{35}|-----BEGIN [A-Z ]*PRIVATE KEY-----"
)
errors = []


def check(ok, where, message):
    if not ok:
        errors.append(f"{where}: {message}")


def load_json(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        errors.append(f"{path.relative_to(ROOT)}: {error}")
        return {}


def frontmatter(path):
    match = re.match(r"---\r?\n(.*?)\r?\n---\r?\n", path.read_text(encoding="utf-8"), re.S)
    if not match:
        return None
    try:
        data = yaml.safe_load(match.group(1))
    except yaml.YAMLError:
        return None
    return data if isinstance(data, dict) else None


def check_manifests():
    market = load_json(ROOT / ".claude-plugin" / "marketplace.json")
    plugin = load_json(PLUGIN / ".claude-plugin" / "plugin.json")
    entries = market.get("plugins") or []
    check(any(e.get("name") == plugin.get("name") for e in entries), "marketplace.json", "does not list the plugin")
    check(not any("version" in item for item in [plugin, *entries]), "manifests", "remove `version`; commits count as updates")
    check(not (PLUGIN / "bin").exists(), "plugins/video", "a top-level bin/ folder is not allowed")


def check_skill(folder, registry, readme):
    name = folder.name
    path = folder / "SKILL.md"
    if not path.is_file():
        errors.append(f"{name}: SKILL.md is missing")
        return
    meta = frontmatter(path)
    if meta is None:
        errors.append(f"{name}: SKILL.md needs valid YAML frontmatter")
        return
    description = str(meta.get("description") or "")
    author = (meta.get("metadata") or {}).get("author") if isinstance(meta.get("metadata"), dict) else None
    check(meta.get("name") == name, name, "`name` must match the folder name")
    check(re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", name) and len(name) <= 64, name, "use lowercase words and hyphens, at most 64 characters")
    check("claude" not in name and "anthropic" not in name, name, "the name uses a reserved word")
    check(0 < len(description) <= 1024, name, "`description` must have 1 to 1024 characters")
    check(not re.search(r"[<>]", description), name, "`description` must not contain angle brackets")
    check(meta.get("license"), name, "`license` is missing")
    check(author, name, "`metadata.author` is missing")
    check(f"`{name}`" in readme, name, "has no row in README.md")
    check(name == "video-studio" or f"| `{name}` |" in registry, name, "has no row in the video-studio registry")


def check_files():
    for path in sorted(PLUGIN.rglob("*")):
        where = path.relative_to(ROOT)
        if path.is_symlink():
            errors.append(f"{where}: symbolic links are not allowed")
            continue
        if not path.is_file():
            continue
        check(path.stat().st_size <= MAX_BYTES, where, "is larger than 5 MB")
        text = path.read_bytes().decode("utf-8", errors="ignore")
        check(not SECRETS.search(text), where, "looks like it contains a key or token")
        check(not text.startswith("version https://git-lfs"), where, "is a Git LFS pointer")


def main():
    check_manifests()
    folders = sorted(p for p in SKILLS.iterdir() if p.is_dir())
    registry = (SKILLS / "video-studio" / "SKILL.md").read_text(encoding="utf-8")
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    for folder in folders:
        check_skill(folder, registry, readme)
    check_files()
    if errors:
        print("\n".join(f"ERROR {error}" for error in errors))
        return 1
    print(f"OK: {len(folders)} skills checked")
    return 0


if __name__ == "__main__":
    sys.exit(main())
