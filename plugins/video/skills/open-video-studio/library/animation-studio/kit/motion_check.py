#!/usr/bin/env python3
"""Measure how a finished film moves and sounds. Needs numpy and ffmpeg. It changes nothing.

  python3 motion_check.py out/my-film-with-sound.mp4            reads the cues beside the film if they are there
  python3 motion_check.py any-film.mp4 --loop                   also compares the last picture with the first

It reports facts, not quality: long still parts, jumps, silent parts, loudness, and sounds that miss their moment.
A real cut is also a jump, so look at each time it names.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

SIZE, RATE = 64, 48000


def run(command):
    done = subprocess.run(command, capture_output=True)
    if done.returncode:
        sys.exit(f"Error: {done.stderr.decode(errors='replace').strip()}")
    return done.stdout


def spans(flags, step, least):
    """Start and end of every stretch of true values that lasts at least `least` seconds."""
    edges = np.flatnonzero(np.diff(np.concatenate([[0], flags.astype(int), [0]])))
    return [(a * step, b * step) for a, b in zip(edges[::2], edges[1::2]) if (b - a) * step >= least]


def show(title, items):
    print(f"{title}: {', '.join(items) if items else 'none'}")


def main():
    parser = argparse.ArgumentParser(description="Measure how a finished film moves and sounds")
    parser.add_argument("video", type=Path)
    parser.add_argument("--loop", action="store_true", help="compare the last picture with the first")
    parser.add_argument("--still", type=float, default=0.5, help="report still parts longer than this many seconds")
    options = parser.parse_args()
    if not options.video.is_file():
        sys.exit(f"Error: {options.video} was not found")
    info = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,avg_frame_rate", "-of", "json", str(options.video)]))["streams"]
    picture = next((s for s in info if s["codec_type"] == "video"), None)
    if not picture:
        sys.exit("Error: the file has no picture")
    top, bottom = map(int, picture["avg_frame_rate"].split("/"))
    fps = top / bottom
    raw = run(["ffmpeg", "-v", "error", "-i", str(options.video), "-map", "0:v:0", "-vf", f"scale={SIZE}:{SIZE}:flags=area,format=gray", "-f", "rawvideo", "-"])
    frames = np.frombuffer(raw, np.uint8).reshape(-1, SIZE, SIZE).astype(np.int16)
    if len(frames) < 3:
        sys.exit("Error: the film is too short to measure")
    change = np.abs(np.diff(frames, axis=0)).mean(axis=(1, 2))
    print(f"{len(frames)} pictures, {fps:g} a second, {len(frames) / fps:.2f} seconds")
    still = spans(change < 0.12, 1 / fps, options.still)
    show(f"Still for over {options.still:g} s", [f"{a:.2f} to {b:.2f}" for a, b in still])
    around = np.array([np.median(np.delete(change[max(0, i - 4):i + 5], min(i, 4))) for i in range(len(change))])
    show("Jumps or cuts", [f"{(i + 1) / fps:.2f}" for i in np.flatnonzero((change > 5) & (change > around * 4))])
    if options.loop:
        gap = np.abs(frames[0] - frames[-1]).mean()
        print(f"Loop: the last picture differs from the first by {gap:.1f}. A normal step here is {np.median(change):.1f}, the largest {change.max():.1f}")
    if not any(s["codec_type"] == "audio" for s in info):
        return print("Sound: none")
    sound = np.abs(np.frombuffer(run(["ffmpeg", "-v", "error", "-i", str(options.video), "-map", "0:a:0", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"]), np.float32))
    step = RATE // 100
    level = np.sqrt((sound[:len(sound) // step * step].reshape(-1, step) ** 2).mean(axis=1))
    show("Silent parts", [f"{a:.2f} to {b:.2f}" for a, b in spans(level < 0.0016, 0.01, 0.2)])
    report = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(options.video), "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    loud, peak = re.findall(r"I:\s+(-?[\d.]+|-inf) LUFS", report), re.findall(r"Peak:\s+(-?[\d.]+|-inf) dBFS", report)
    if loud and peak:
        print(f"Loudness: {loud[-1]} LUFS, peak {peak[-1]} dB")
    cues = options.video.with_name(re.sub(r"-with-sound$", "", options.video.stem) + "-cues.json")
    if cues.is_file():
        missed = []
        for cue in json.loads(cues.read_text(encoding="utf-8"))["cues"]:
            if cue["sound"] in ("night", "rain", "wind", "day", "silence") or cue["t"] < 0.1:
                continue
            at = int(cue["t"] * 100)
            before, after = level[max(0, at - 8):max(1, at - 1)], level[at:at + 60]
            if len(after) and after.max() < before.mean() * 1.15 + 0.0005:
                missed.append(f"{cue['sound']} at {cue['t']:.2f}")
        show("Cues you may not hear", missed)


if __name__ == "__main__":
    main()
