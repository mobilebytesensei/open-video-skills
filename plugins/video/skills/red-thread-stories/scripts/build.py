#!/usr/bin/env python3
"""Build a Red Thread story video from story.json. Needs Pillow, numpy and ffmpeg.

  python3 build.py story.json --sheet sheet.jpg   one frame for each shot
  python3 build.py story.json --out story.mp4     the full video
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

STEP = 12  # pictures a second, for a hand-made feel
INK, PAPER = (24, 21, 20), (240, 230, 210)
VIDEO = {".mp4", ".mov", ".webm", ".mkv", ".m4v"}
MOVES = {"in", "out", "left", "right", "up", "down", "still"}
ZOOM = 1.12
FONTS = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
]


def stop(message):
    sys.exit(f"Error: {message}")


def duration(path):
    command = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)]
    return float(subprocess.run(command, capture_output=True, text=True, check=True).stdout)


def load_story(path):
    story = json.loads(path.read_text(encoding="utf-8"))
    base = path.resolve().parent
    if not story.get("shots"):
        stop("story.json has no shots")
    for number, shot in enumerate(story["shots"], 1):
        shot["path"] = base / shot["file"]
        if not shot["path"].is_file():
            stop(f"shot {number}: {shot['file']} was not found")
        if float(shot.get("seconds", 0)) <= 0:
            stop(f"shot {number}: `seconds` must be more than 0")
        if shot.setdefault("move", "in") not in MOVES:
            stop(f"shot {number}: `move` must be one of {', '.join(sorted(MOVES))}")
    for key in ("voice", "music", "font"):
        if story.get(key):
            story[key] = base / story[key]
            if not story[key].is_file():
                stop(f"{key}: {story[key].name} was not found")
    story["size"] = (int(story.get("width", 1080)), int(story.get("height", 1920)))
    if any(side < 64 or side % 2 for side in story["size"]):
        stop("width and height must be even numbers of at least 64")
    if story.get("voice"):
        gap = duration(story["voice"]) + 0.6 - sum(float(s["seconds"]) for s in story["shots"])
        if gap > 0:
            story["shots"][-1]["seconds"] = float(story["shots"][-1]["seconds"]) + gap
        elif gap < -1.5:
            print(f"Note: the shots run {-gap:.1f} seconds past the voice")
    return story


def print_look(image, red):
    """Turn a picture into ink, paper and one red."""
    pixels = np.asarray(image.filter(ImageFilter.MedianFilter(3)), dtype=np.int16)
    r, g, b = pixels[..., 0], pixels[..., 1], pixels[..., 2]
    light = (r * 3 + g * 6 + b) // 10
    is_red = (r > 110) & (r - np.maximum(g, b) > 70) & (np.abs(g - b) < 60)
    rows, columns = np.indices(light.shape)
    hatch = (rows + columns) % 14 < 6  # carved lines for the middle tones
    is_ink = (light < 85) | ((light < 145) & hatch)
    out = np.empty(pixels.shape, dtype=np.uint8)
    out[:] = PAPER
    out[is_ink] = INK
    out[is_red] = red
    return Image.fromarray(out).filter(ImageFilter.GaussianBlur(0.7))


def textures(size):
    """Four sheets of paper grain, swapped on every step."""
    random = np.random.default_rng(7)
    small = (size[0] // 2, size[1] // 2)
    sheets = []
    for _ in range(4):
        grain = random.normal(247, 6, (small[1], small[0])).clip(215, 255).astype(np.uint8)
        sheets.append(Image.fromarray(grain).resize(size).convert("RGB"))
    return sheets


def move_frame(image, size, move, progress):
    """Crop a moving window from an image that is ZOOM times larger than the frame."""
    if move in ("in", "out"):
        scale = 1 - (1 - 1 / ZOOM) * (progress if move == "in" else 1 - progress)
        width, height = image.width * scale, image.height * scale
        x, y = (image.width - width) / 2, (image.height - height) / 2
        return image.resize(size, Image.BILINEAR, box=(x, y, x + width, y + height))
    spare_x, spare_y = image.width - size[0], image.height - size[1]
    x, y = spare_x / 2, spare_y / 2
    if move in ("left", "right"):
        x = spare_x * (progress if move == "right" else 1 - progress)
    if move in ("up", "down"):
        y = spare_y * (progress if move == "down" else 1 - progress)
    return image.crop((round(x), round(y), round(x) + size[0], round(y) + size[1]))


def shot_frames(shot, story, red, only=None):
    size = story["size"]
    big = (round(size[0] * ZOOM), round(size[1] * ZOOM))
    count = max(1, round(float(shot["seconds"]) * STEP))
    look = shot.get("look", story.get("look", True))
    wanted = [only if only is not None else i for i in range(count)][: 1 if only is not None else count]
    if shot["path"].suffix.lower() not in VIDEO:
        with Image.open(shot["path"]) as source:
            image = ImageOps.fit(ImageOps.exif_transpose(source).convert("RGB"), big, Image.LANCZOS)
        image = print_look(image, red) if look else image
        for index in wanted:
            yield move_frame(image, size, shot["move"], index / max(1, count - 1))
        return
    crop = f"fps={STEP},scale={big[0]}:{big[1]}:force_original_aspect_ratio=increase,crop={big[0]}:{big[1]}"
    command = ["ffmpeg", "-v", "error", "-i", str(shot["path"]), "-vf", crop, "-frames:v", str(max(wanted) + 1),
               "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    reader = subprocess.Popen(command, stdout=subprocess.PIPE)
    image = None
    for index in range(max(wanted) + 1):  # a clip that ends early holds its last picture
        data = reader.stdout.read(big[0] * big[1] * 3)
        if len(data) == big[0] * big[1] * 3:
            image = Image.frombytes("RGB", big, data)
            if index in wanted or only is None:
                image = print_look(image, red) if look else image
        if image is None:
            stop(f"{shot['file']} has no readable pictures")
        if index in wanted:
            yield move_frame(image, size, shot["move"], index / max(1, count - 1))
    reader.stdout.close()
    reader.wait()


def load_font(story, pixels):
    for path in [story.get("font"), *FONTS]:
        if path and Path(path).is_file():
            return ImageFont.truetype(str(path), pixels)
    return ImageFont.load_default(pixels)


def caption_label(text, story):
    """A torn-paper label with ink letters, wrapped to the frame."""
    width = story["size"][0]
    font = load_font(story, round(width * 0.062))
    ruler = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    lines, line = [], ""
    for word in text.split():
        trial = f"{line} {word}".strip()
        if line and ruler.textlength(trial, font=font) > width * 0.78:
            lines.append(line)
            line = word
        else:
            line = trial
    block = "\n".join([*lines, line])
    left, top, right, bottom = ruler.multiline_textbbox((0, 0), block, font=font, spacing=12, align="center")
    pad = round(width * 0.03)
    label = Image.new("RGBA", (int(right - left) + pad * 2, int(bottom - top) + pad * 2), (*PAPER, 255))
    draw = ImageDraw.Draw(label)
    draw.rectangle((0, 0, label.width - 1, label.height - 1), outline=INK, width=max(3, width // 270))
    draw.multiline_text((pad - left, pad - top), block, font=font, fill=INK, spacing=12, align="center")
    return label


def add_caption(frame, now, story, labels):
    for number, caption in enumerate(story.get("captions") or []):
        if float(caption["start"]) <= now < float(caption["end"]) and caption["text"].strip():
            if number not in labels:
                labels[number] = caption_label(caption["text"], story)
            label = labels[number]
            y = min(round(frame.height * 0.8 - label.height / 2), frame.height - label.height)
            frame.paste(label, ((frame.width - label.width) // 2, y), label)
            return


def build_sheet(story, red, out):
    grain, labels, thumbs, start = textures(story["size"])[0], {}, [], 0.0
    for shot in story["shots"]:
        middle = round(float(shot["seconds"]) * STEP) // 2
        frame = ImageChops.multiply(next(shot_frames(shot, story, red, middle)), grain)
        add_caption(frame, start + middle / STEP, story, labels)
        thumbs.append(frame.resize((270, round(270 * frame.height / frame.width))))
        start += float(shot["seconds"])
    columns = min(5, len(thumbs))
    rows = -(-len(thumbs) // columns)
    width, height = thumbs[0].size
    sheet = Image.new("RGB", (columns * (width + 10) + 10, rows * (height + 10) + 10), "white")
    for index, thumb in enumerate(thumbs):
        sheet.paste(thumb, (10 + index % columns * (width + 10), 10 + index // columns * (height + 10)))
    sheet.save(out, quality=88)


def build_video(story, red, out):
    counts = [max(1, round(float(s["seconds"]) * STEP)) for s in story["shots"]]
    total = sum(counts) / STEP
    command = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
               "-s", "{}x{}".format(*story["size"]), "-r", str(STEP), "-i", "-"]
    filters, mix = [], []
    for key in ("voice", "music"):
        if story.get(key):
            command += (["-stream_loop", "-1"] if key == "music" else []) + ["-i", str(story[key])]
            index = len(mix) + 1
            level = "volume=1" if key == "voice" else f"volume=0.16,afade=t=out:st={max(0, total - 2):.2f}:d=2"
            filters.append(f"[{index}:a]aresample=48000,{level},apad,atrim=0:{total:.3f}[{key}]")
            mix.append(f"[{key}]")
    if mix:
        filters.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,loudnorm=I=-14:TP=-1.5,aresample=48000[audio]")
        command += ["-filter_complex", ";".join(filters), "-map", "0:v", "-map", "[audio]", "-c:a", "aac", "-b:a", "192k"]
    command += ["-r", "24", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p",
                "-t", f"{total:.3f}", "-movflags", "+faststart", str(out)]
    writer = subprocess.Popen(command, stdin=subprocess.PIPE)
    grain, labels, index = textures(story["size"]), {}, 0
    for shot in story["shots"]:
        for frame in shot_frames(shot, story, red):
            frame = ImageChops.multiply(frame, grain[index % 4])
            add_caption(frame, index / STEP, story, labels)
            writer.stdin.write(frame.tobytes())
            index += 1
    writer.stdin.close()
    if writer.wait():
        stop("ffmpeg could not write the video")
    print(f"Wrote {out} ({total:.1f} seconds)")


def main():
    parser = argparse.ArgumentParser(description="Build a Red Thread story video")
    parser.add_argument("story", type=Path)
    parser.add_argument("--out", type=Path)
    parser.add_argument("--sheet", type=Path)
    options = parser.parse_args()
    if not (options.out or options.sheet):
        parser.error("give --sheet, --out or both")
    story = load_story(options.story)
    red = tuple(int(str(story.get("red", "#C8281E")).lstrip("#")[i:i + 2], 16) for i in (0, 2, 4))
    if options.sheet:
        build_sheet(story, red, options.sheet)
        print(f"Wrote {options.sheet}")
    if options.out:
        build_video(story, red, options.out)


if __name__ == "__main__":
    main()
