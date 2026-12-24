#!/usr/bin/env python3
"""Make a voiceover and captions in any language. See references/voice-file.md.

  python3 voice.py languages [name] [--all]   which engines speak a language
  python3 voice.py voices hi                  ready voices for Kokoro
  python3 voice.py setup-kokoro               download the Kokoro model once
  python3 voice.py make voice.json --out DIR  make voice.wav and captions
"""
import argparse
import csv
import hashlib
import json
import os
import subprocess
import sys
import unicodedata
import urllib.request
import wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
RATE = 48000
MODELS = Path(os.environ.get("KOKORO_MODELS", Path.home() / ".cache" / "open-video-skills" / "kokoro"))
KOKORO_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/"
KOKORO_FILES = {
    "kokoro-v1.0.onnx": "beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a",
    "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d",
}
# language: (engine code, first letters of its voices, default voice)
KOKORO = {"en": ("en-us", "ab", "af_heart"), "hi": ("hi", "h", "hf_alpha"), "es": ("es", "e", "ef_dora"),
          "fr": ("fr-fr", "f", "ff_siwis"), "it": ("it", "i", "if_sara"), "pt": ("pt-br", "p", "pf_dora")}
CHATTERBOX = set("ar da de el en es fi fr he hi it ja ko ms nl no pl pt ru sv sw tr zh".split())
ENGINES = ("kokoro", "chatterbox", "omnivoice", "files")
# emotion: (speed, pause after in seconds, Chatterbox exaggeration, Chatterbox cfg_weight)
EMOTIONS = {
    "neutral": (1.0, 0.35, 0.5, 0.5), "calm": (0.93, 0.5, 0.4, 0.5), "warm": (0.96, 0.45, 0.55, 0.45),
    "sad": (0.88, 0.7, 0.6, 0.35), "tense": (0.95, 0.6, 0.65, 0.35), "scared": (1.05, 0.45, 0.8, 0.3),
    "excited": (1.08, 0.3, 0.8, 0.35), "angry": (1.05, 0.35, 0.9, 0.3), "serious": (0.94, 0.5, 0.45, 0.5),
}


def stop(message):
    sys.exit(f"Error: {message}")


def plain(text):
    text = unicodedata.normalize("NFKD", text.casefold())
    return "".join(c for c in text if not unicodedata.combining(c))


def languages():
    with (HERE.parent / "references" / "languages.tsv").open(encoding="utf-8") as file:
        return list(csv.DictReader(file, delimiter="\t"))


def support(row):
    if not row["omnivoice_hours"]:
        return "-"
    hours = float(row["omnivoice_hours"])
    return "Strong" if hours >= 1000 else "Good" if hours >= 50 else "Limited"


def show_languages(query, everything):
    rows = languages()
    if query:
        want = plain(query)
        exact = [r for r in rows if want in (r["code"], r["iso_639_3"], plain(r["language"]))]
        part = [r for r in rows if r not in exact and len(want) > 2 and want in plain(r["language"])]
        rows = exact + part
        if not rows:
            print(f"No engine lists '{query}'. Try its English name or a nearby language, or use your own recording.")
            return
    elif not everything:
        rows = [r for r in rows if support(r) == "Strong" or "chatterbox" in r["engines"]]
        print("The most supported languages. Use --all for the full list, or search by name.\n")
    for row in rows:
        print(f"{row['code']:<5} {row['language']:<34} {support(row):<8} {row['engines'].replace(' ', ', ')}, files")
    print(f"\n{len(rows)} shown. ElevenLabs covers 90 or more: check its own list. 'files' is your own recording.")


def checksum(path):
    total = hashlib.sha256()
    with path.open("rb") as file:
        for block in iter(lambda: file.read(1 << 20), b""):
            total.update(block)
    return total.hexdigest()


def setup_kokoro():
    MODELS.mkdir(parents=True, exist_ok=True)
    for name, expected in KOKORO_FILES.items():
        path = MODELS / name
        if not path.is_file() or checksum(path) != expected:
            print(f"Downloading {name}")
            part = path.with_suffix(".part")
            urllib.request.urlretrieve(KOKORO_URL + name, part)
            if checksum(part) != expected:
                part.unlink()
                stop(f"{name} did not match the expected file, so it was removed")
            part.replace(path)
    print(f"Kokoro is ready in {MODELS}")


def load_kokoro():
    try:
        from kokoro_onnx import Kokoro
    except ImportError:
        stop("Kokoro is not installed. Run: pip install kokoro-onnx soundfile")
    paths = [MODELS / name for name in KOKORO_FILES]
    if not all(path.is_file() for path in paths):
        stop("the Kokoro model is missing. Run: python3 voice.py setup-kokoro")
    return Kokoro(*map(str, paths))


def show_voices(language):
    if language not in KOKORO:
        stop(f"Kokoro does not speak '{language}'. It speaks: {', '.join(KOKORO)}")
    names = [v for v in load_kokoro().get_voices() if v[0] in KOKORO[language][1]]
    for name in names:
        accent = {"a": "American ", "b": "British "}.get(name[0], "")
        print(f"{name:<14} {accent}{'female' if name[1] == 'f' else 'male'}")


def torch_device():
    import torch
    if torch.cuda.is_available():
        return "cuda"
    return "mps" if torch.backends.mps.is_available() else "cpu"


class Speaker:
    """Loads one engine when the first line needs it."""

    def __init__(self, script):
        self.script, self.engine, self.model = script, script["engine"], None

    def load(self):
        try:
            if self.engine == "kokoro":
                self.model = load_kokoro()
            elif self.engine == "chatterbox":
                from chatterbox.mtl_tts import ChatterboxMultilingualTTS
                self.model = ChatterboxMultilingualTTS.from_pretrained(device=torch_device(), t3_model="v3")
            elif self.engine == "omnivoice":
                import torch
                from omnivoice import OmniVoice
                device = torch_device()
                kind = torch.float32 if device == "cpu" else torch.float16
                self.model = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cuda:0" if device == "cuda" else device, dtype=kind)
        except ImportError as error:
            stop(f"{self.engine} is not installed ({error}). See references/engines.md")

    def say(self, line, voice):
        """Return the samples and their rate."""
        if self.model is None:
            self.load()
        language, text = self.script["language"], line["text"]
        speed, _, exaggeration, weight = EMOTIONS[line["emotion"]]
        speed = float(line.get("speed", speed))
        if self.engine == "kokoro":
            code, _, default = KOKORO[language]
            name = voice.get("voice", default)
            return self.model.create(text, voice=name, speed=speed, lang="en-gb" if name.startswith("b") else code)
        if self.engine == "chatterbox":
            options = {"audio_prompt_path": voice["path"]} if voice.get("path") else {}
            sound = self.model.generate(text, language_id=language, exaggeration=exaggeration, cfg_weight=weight, **options)
            return sound.squeeze().cpu().numpy(), self.model.sr
        options = {"ref_audio": voice["path"]} if voice.get("path") else {}
        if options and voice.get("sample_text"):
            options["ref_text"] = voice["sample_text"]
        return self.model.generate(text=text, language=language, speed=speed, **options)[0], 24000


def load_script(path):
    script = json.loads(path.read_text(encoding="utf-8"))
    base = path.resolve().parent
    engine, language = script.get("engine"), script.get("language")
    if engine not in ENGINES:
        stop(f"`engine` must be one of: {', '.join(ENGINES)}")
    if not isinstance(script.get("earns_money"), bool):
        stop("set `earns_money` to true or false")
    if engine == "omnivoice" and script["earns_money"]:
        stop("the OmniVoice model is for non-commercial use only. Choose another engine or a recording")
    if engine == "kokoro" and language not in KOKORO:
        stop(f"Kokoro speaks: {', '.join(KOKORO)}. Run: voice.py languages {language}")
    if engine == "chatterbox" and language not in CHATTERBOX:
        stop(f"Chatterbox speaks: {', '.join(sorted(CHATTERBOX))}. Run: voice.py languages {language}")
    if engine == "omnivoice" and not any(r["code"] == language and "omnivoice" in r["engines"] for r in languages()):
        stop(f"OmniVoice does not list '{language}'. Run: voice.py languages <name>")
    voices = script.setdefault("voices", {})
    for name, voice in voices.items():
        if voice.get("sample"):
            if engine not in ("chatterbox", "omnivoice"):
                stop(f"{name}: {engine} cannot use a voice sample")
            if voice.get("consent") is not True:
                stop(f"{name}: a sample needs the speaker's agreement. Set `consent` to true only after they agree")
            voice["path"] = str(base / voice["sample"])
            if not Path(voice["path"]).is_file():
                stop(f"{name}: {voice['sample']} was not found")
    if not script.get("lines"):
        stop("there are no lines")
    for number, line in enumerate(script["lines"], 1):
        if not str(line.get("text", "")).strip():
            stop(f"line {number} has no text")
        if line.setdefault("emotion", "neutral") not in EMOTIONS:
            stop(f"line {number}: `emotion` must be one of: {', '.join(EMOTIONS)}")
        if engine == "files":
            line["path"] = str(base / line.get("file", ""))
            if not line.get("file") or not Path(line["path"]).is_file():
                stop(f"line {number}: `file` is missing or was not found")
        elif voices and line.get("speaker") not in voices:
            stop(f"line {number}: speaker '{line.get('speaker')}' has no entry in `voices`")
    return script


def fingerprint(script, line, voice):
    parts = [script["engine"], script["language"], line["text"], line["emotion"], line.get("speed")]
    parts += [voice.get("voice"), voice.get("sample_text")]
    parts += [checksum(Path(p)) for p in (voice.get("path"), line.get("path")) if p]
    return hashlib.sha256(json.dumps(parts, ensure_ascii=False).encode()).hexdigest()


def clean(source, target):
    """Convert to one format and trim silence from both ends."""
    trim = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03"
    filters = f"{trim},areverse,{trim},areverse"
    command = ["ffmpeg", "-y", "-v", "error", "-i", str(source), "-vn", "-af", filters, "-ac", "1", "-ar", str(RATE),
               "-c:a", "pcm_s16le", str(target)]
    if subprocess.run(command).returncode:
        stop(f"ffmpeg could not read {source}")


def write_samples(samples, rate, path):
    import numpy as np
    sound = np.asarray(samples, dtype=np.float32).reshape(-1)
    with wave.open(str(path), "wb") as file:
        file.setparams((1, 2, int(rate), 0, "NONE", ""))
        file.writeframes((sound.clip(-1, 1) * 32767).astype("<i2").tobytes())


def split_caption(text, limit=34):
    """Break a line into short captions, also for languages written without spaces."""
    words = text.split()
    if len(words) == 1 and len(text) > limit:
        size = 14
        return [text[i:i + size] for i in range(0, len(text), size)]
    parts, current = [], ""
    for word in words:
        trial = f"{current} {word}".strip()
        if current and len(trial) > limit:
            parts.append(current)
            current = word
        else:
            current = trial
        if current and current[-1] in ".!?।॥。！？؟…" and len(current) > 8:
            parts.append(current)
            current = ""
    return [*parts, current] if current else parts


def clock(seconds):
    total = round(seconds * 1000)
    return f"{total // 3600000:02}:{total // 60000 % 60:02}:{total // 1000 % 60:02},{total % 1000:03}"


def make(path, out):
    script = load_script(path)
    folder = out / "lines"
    folder.mkdir(parents=True, exist_ok=True)
    record = out / "lines.json"
    done = json.loads(record.read_text()) if record.is_file() else {}
    speaker, captions, joined, position, made, timings = Speaker(script), [], bytearray(), 0.0, 0, []
    for number, line in enumerate(script["lines"], 1):
        voice = script["voices"].get(line.get("speaker"), {})
        mark, target = fingerprint(script, line, voice), folder / f"{number:03}.wav"
        if done.get(target.name) != mark or not target.is_file():
            if script["engine"] == "files":
                clean(line["path"], target)
            else:
                raw = folder / f"{number:03}.raw.wav"
                write_samples(*speaker.say(line, voice), raw)
                clean(raw, target)
                raw.unlink()
            done[target.name] = mark
            record.write_text(json.dumps(done, indent=1))
            made += 1
        with wave.open(str(target)) as file:
            sound = file.readframes(file.getnframes())
        length = len(sound) / 2 / RATE
        if length < 0.15:
            stop(f"line {number} came out silent. Change its text or voice, then run again")
        parts = split_caption(line["text"])
        weight, start = sum(map(len, parts)), position
        for part in parts:
            end = start + length * len(part) / weight
            captions.append({"start": round(start, 3), "end": round(end, 3), "text": part})
            start = end
        timings.append({"line": number, "speaker": line.get("speaker", ""), "start": round(position, 3), "end": round(position + length, 3), "text": line["text"]})
        pause = float(line.get("pause", EMOTIONS[line["emotion"]][1])) if number < len(script["lines"]) else 0.0
        silence = max(0, round(pause * RATE))
        joined += sound + bytes(silence * 2)
        position += length + silence / RATE
    raw = out / "voice.raw.wav"
    with wave.open(str(raw), "wb") as file:
        file.setparams((1, 2, RATE, 0, "NONE", ""))
        file.writeframes(bytes(joined))
    level = ["ffmpeg", "-y", "-v", "error", "-i", str(raw), "-af", "apad=pad_dur=1,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(RATE),
             "-t", f"{position:.3f}", "-c:a", "pcm_s16le", str(out / "voice.wav")]
    if subprocess.run(level).returncode:
        stop("ffmpeg could not finish voice.wav")
    raw.unlink()
    (out / "captions.json").write_text(json.dumps(captions, ensure_ascii=False, indent=1), encoding="utf-8")
    (out / "timing.json").write_text(json.dumps(timings, ensure_ascii=False, indent=1), encoding="utf-8")
    blocks = [f"{i}\n{clock(c['start'])} --> {clock(c['end'])}\n{c['text']}\n" for i, c in enumerate(captions, 1)]
    (out / "captions.srt").write_text("\n".join(blocks), encoding="utf-8")
    print(f"Wrote {out / 'voice.wav'} ({position:.1f} seconds). {made} of {len(script['lines'])} lines were made now.")


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description="Make a voiceover and captions in any language")
    commands = parser.add_subparsers(dest="command", required=True)
    find = commands.add_parser("languages")
    find.add_argument("name", nargs="*")
    find.add_argument("--all", action="store_true")
    commands.add_parser("voices").add_argument("language")
    commands.add_parser("setup-kokoro")
    build = commands.add_parser("make")
    build.add_argument("script", type=Path)
    build.add_argument("--out", type=Path, required=True)
    options = parser.parse_args()
    if options.command == "languages":
        show_languages(" ".join(options.name), options.all)
    elif options.command == "voices":
        show_voices(options.language)
    elif options.command == "setup-kokoro":
        setup_kokoro()
    else:
        make(options.script, options.out)


if __name__ == "__main__":
    main()
