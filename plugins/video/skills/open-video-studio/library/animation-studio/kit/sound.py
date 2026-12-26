#!/usr/bin/env python3
"""Make simple sounds from a film's cues, and add them to the video. Needs numpy and ffmpeg.

  python3 sound.py out/my-film.mp4            uses out/my-film-cues.json
  python3 sound.py out/my-film.mp4 --no-music
"""
import argparse
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

RATE = 48000
random = np.random.default_rng(5)


def time(seconds):
    return np.arange(int(seconds * RATE)) / RATE


def noise(seconds, low, high):
    """Noise between two pitches, in hertz."""
    count = int(seconds * RATE)
    spectrum = np.fft.rfft(random.normal(size=count))
    pitch = np.fft.rfftfreq(count, 1 / RATE)
    spectrum *= np.exp(-((np.log(np.maximum(pitch, 1)) - np.log((low * high) ** 0.5)) / np.log((high / low) ** 0.5)) ** 2)
    sound = np.fft.irfft(spectrum, count)
    return sound / np.abs(sound).max()


def tone(start, end, seconds, fade, shape=1.0):
    t = time(seconds)
    pitch = start * (end / start) ** ((t / seconds) ** shape)
    return np.sin(2 * np.pi * np.cumsum(pitch) / RATE) * np.exp(-t * fade)


def bells(notes, gap, seconds, fade):
    sound = np.zeros(int((seconds + gap * len(notes)) * RATE))
    for i, note in enumerate(notes):
        t, at = time(seconds), int(i * gap * RATE)
        ring = sum(a * np.sin(2 * np.pi * note * m * t) * np.exp(-t * fade * m ** 0.6) for m, a in ((1, 1), (2.76, 0.35), (5.4, 0.15)))
        sound[at:at + len(t)] += ring * np.minimum(1, t * 400)
    return sound


def creak(seconds, pitch):
    t = time(seconds)
    grain = np.sin(2 * np.pi * np.cumsum(pitch * (1 + 0.5 * np.sin(t * 5) + 0.2 * np.sin(t * 17))) / RATE)
    return np.sign(grain) * np.abs(grain) ** 6 * noise(seconds, 300, 2400) * np.sin(np.pi * t / seconds)


def swell(seconds, sound):
    return sound * np.sin(np.pi * time(seconds) / seconds) ** 2


SOUNDS = {  # name: (loudness, maker)
    "step": (0.35, lambda: tone(260, 110, 0.12, 30) + 0.4 * noise(0.12, 900, 4000) * np.exp(-time(0.12) * 50)),
    "chirp": (0.25, lambda: np.concatenate([tone(900, 1500, 0.09, 6), tone(1200, 2000, 0.13, 9)])),
    "snore": (0.16, lambda: swell(1.3, noise(1.3, 90, 380) * (0.6 + 0.4 * np.sin(time(1.3) * 150)))),
    "hum": (0.28, lambda: tone(170, 115, 0.45, 5) + 0.3 * tone(340, 230, 0.45, 7)),
    "creak": (0.32, lambda: creak(0.65, 70)),
    "whoosh": (0.3, lambda: swell(0.5, noise(0.5, 400, 2600))),
    "clank": (0.5, lambda: bells([410, 673], 0.02, 0.9, 6) + 0.5 * np.pad(noise(0.1, 800, 5000) * np.exp(-time(0.1) * 60), (0, int(0.84 * RATE)))[:int(0.94 * RATE)]),
    "click": (0.6, lambda: np.concatenate([noise(0.03, 1500, 7000) * np.exp(-time(0.03) * 150), np.zeros(int(0.05 * RATE)), noise(0.08, 500, 5000) * np.exp(-time(0.08) * 70) + tone(240, 120, 0.08, 40)])),
    "pop": (0.4, lambda: tone(300, 900, 0.12, 18)),
    "door": (0.4, lambda: creak(1.9, 48) + 0.35 * swell(1.9, noise(1.9, 60, 240))),
    "shimmer": (0.3, lambda: bells([784, 988, 1175, 1568, 1976, 2349], 0.11, 1.8, 2.4)),
    "impact": (0.6, lambda: tone(150, 45, 0.5, 9) + 0.4 * noise(0.5, 80, 900) * np.exp(-time(0.5) * 14)),
    "splash": (0.4, lambda: noise(0.7, 700, 6000) * np.exp(-time(0.7) * 7)),
}


def background(kind, seconds):
    t = time(seconds)
    if kind == "rain":
        return 0.09 * noise(seconds, 900, 7000)
    if kind == "wind" or kind == "day":
        return 0.07 * noise(seconds, 120, 700) * (0.6 + 0.4 * np.sin(t * 0.7))
    crickets = np.sin(2 * np.pi * 4300 * t) * np.clip(np.sin(2 * np.pi * 17 * t), 0, 1) * np.clip(np.sin(2 * np.pi * 0.62 * t), 0, 1)
    return 0.016 * crickets + 0.035 * noise(seconds, 100, 500)


def between(seconds, start, stop, fade=0.4):
    """1 between two times and 0 outside, with a short fade. A sound that starts at 0 has no fade in."""
    t = time(seconds)
    rise = np.ones(len(t)) if start <= 0 else np.clip((t - start) / fade, 0, 1)
    return rise * np.clip((stop - t) / fade, 0, 1)


def music(seconds):
    """A quiet, slow music-box line over soft chords."""
    sound, t = np.zeros(int(seconds * RATE)), time(seconds)
    chords = [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (164.8, 207.7, 246.9)]
    for i in range(int(seconds // 4) + 1):
        shape = np.clip(1 - np.abs(t - i * 4 - 2) / 2.6, 0, 1) ** 1.2
        for note in chords[i % 4]:
            sound += 0.018 * shape * (np.sin(2 * np.pi * note * t) + 0.4 * np.sin(2 * np.pi * note * 1.004 * t))
        for k, step in enumerate((0, 2, 1, 2)):
            at = int((i * 4 + k + 0.5 * (k == 3)) * RATE)
            ring = 0.035 * bells([chords[i % 4][step] * 4], 0, 1.6, 3)
            end = min(len(sound), at + len(ring))
            if at < end:
                sound[at:end] += ring[:end - at]
    return sound


def main():
    parser = argparse.ArgumentParser(description="Add simple made-up sounds to a film")
    parser.add_argument("video", type=Path)
    parser.add_argument("--no-music", action="store_true")
    options = parser.parse_args()
    plan = json.loads(options.video.with_name(f"{options.video.stem}-cues.json").read_text(encoding="utf-8"))
    seconds = float(plan["seconds"])
    mix, quiet = np.zeros((int(seconds * RATE), 2)), []
    for cue in plan["cues"]:
        name = cue["sound"]
        if name == "silence":
            quiet.append((cue["t"], cue.get("until", cue["t"] + 1)))
            continue
        if name in ("night", "rain", "wind", "day"):
            level = between(seconds, cue["t"], cue["until"] if "until" in cue else seconds + 1)
            mix += (background(name, seconds) * level * float(cue.get("volume", 1)))[:len(mix), None]
            continue
        if name not in SOUNDS:
            sys.exit(f"Error: unknown sound '{name}'. Use: night, rain, wind, day, silence, {', '.join(SOUNDS)}")
        loudness, make = SOUNDS[name]
        sound = make()
        sound = sound / np.abs(sound).max() * loudness * float(cue.get("volume", 1))
        at, pan = int(cue["t"] * RATE), float(cue.get("pan", 0))
        end = min(len(mix), at + len(sound))
        if at < end:
            mix[at:end] += sound[:end - at, None] * [min(1, 1 - pan), min(1, 1 + pan)]
    if not options.no_music:
        mix += music(seconds)[:len(mix), None]
    echo = np.zeros_like(mix)  # a little room
    for delay, level in ((0.031, 0.18), (0.067, 0.13), (0.113, 0.09), (0.19, 0.06)):
        step = int(delay * RATE)
        echo[step:] += mix[:-step] * level
    mix = np.tanh((mix + echo) * 1.2)
    for start, stop in quiet:  # after the echo, so that nothing rings on
        mix *= (1 - between(seconds, start, stop, 0.12))[:len(mix), None]
    ramp = np.minimum(1, np.minimum(np.arange(len(mix)), np.arange(len(mix))[::-1]) / (0.5 * RATE))
    track = options.video.with_name(f"{options.video.stem}-sound.wav")
    with wave.open(str(track), "wb") as file:
        file.setparams((2, 2, RATE, 0, "NONE", ""))
        file.writeframes((mix * ramp[:, None] * 0.9 * 32767).astype("<i2").tobytes())
    target = options.video.with_name(f"{options.video.stem}-with-sound.mp4")
    command = ["ffmpeg", "-y", "-v", "error", "-i", str(options.video), "-i", str(track), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
               "-af", "loudnorm=I=-18:TP=-1.5", "-ar", str(RATE), "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(target)]
    if subprocess.run(command).returncode:
        sys.exit("Error: ffmpeg could not add the sound")
    print(f"Wrote {target}")


if __name__ == "__main__":
    main()
