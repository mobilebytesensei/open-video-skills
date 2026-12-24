#!/usr/bin/env python3
"""Join pictures, clips, voice, music, sounds and captions. Needs Pillow, numpy and ffmpeg.

  python3 build.py story.json --sheet sheet.jpg   one frame for each shot
  python3 build.py story.json --out story.mp4     the full video
"""
import argparse
import json
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps, features

INK, PAPER = (24, 21, 20), (240, 230, 210)
VIDEO = {".mp4", ".mov", ".webm", ".mkv", ".m4v"}
LOOKS = ("plain", "print")
MOVES = {"in", "out", "left", "right", "up", "down", "still"}
ZOOM = 1.12
FONTS = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
    "/System/Library/Fonts/Kohinoor.ttc",
    "/System/Library/Fonts/Supplemental/Arial Unicode.ttf",
    "C:/Windows/Fonts/Nirmala.ttc",
    "C:/Windows/Fonts/Nirmala.ttf",
    "C:/Windows/Fonts/msyhbd.ttc",
    "C:/Windows/Fonts/segoeuib.ttf",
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
    if isinstance(story.get("captions"), str):
        captions = base / story["captions"]
        if not captions.is_file():
            stop(f"captions: {story['captions']} was not found")
        story["captions"] = json.loads(captions.read_text(encoding="utf-8"))
    for number, sound in enumerate(story.get("sounds") or [], 1):
        sound["path"] = base / sound.get("file", "")
        if not sound["path"].is_file() or float(sound.get("at", 0)) < 0:
            stop(f"sound {number}: check its `file` and `at`")
    if story.setdefault("look", "plain") not in LOOKS:
        stop(f"`look` must be one of {', '.join(LOOKS)}")
    story["fps"] = int(story.get("fps", 12 if story["look"] == "print" else 24))
    if not 8 <= story["fps"] <= 60:
        stop("`fps` must be between 8 and 60")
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
    if size is None:
        return [None]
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
    count = max(1, round(float(shot["seconds"]) * story["fps"]))
    look = shot.get("look", story["look"]) == "print"
    wanted = [only if only is not None else i for i in range(count)][: 1 if only is not None else count]
    if shot["path"].suffix.lower() not in VIDEO:
        with Image.open(shot["path"]) as source:
            image = ImageOps.fit(ImageOps.exif_transpose(source).convert("RGB"), big, Image.LANCZOS)
        image = print_look(image, red) if look else image
        for index in wanted:
            yield move_frame(image, size, shot["move"], index / max(1, count - 1))
        return
    crop = f"fps={story['fps']},scale={big[0]}:{big[1]}:force_original_aspect_ratio=increase,crop={big[0]}:{big[1]}"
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


def has_letters(font, letters):
    blank = bytes(font.getmask("\U0010FFFF"))
    return all(bytes(font.getmask(letter)) != blank for letter in letters)


def load_font(story, pixels):
    """Pick a bold font that can write every letter in the captions."""
    if "font_path" not in story:
        text = "".join(c["text"] for c in story.get("captions") or [])
        letters = sorted({c for c in text if c.isalpha()})
        choices = [story.get("font"), *FONTS]
        rare = next((c for c in letters if ord(c) > 0x24F), None)
        if rare and shutil.which("fc-match"):
            for weight in (":bold", ""):
                found = subprocess.run(["fc-match", "-f", "%{file}", f"{weight}:charset={ord(rare):x}"], capture_output=True, text=True)
                choices.insert(1, found.stdout.strip())
        story["font_path"] = next((str(p) for p in choices if p and Path(p).is_file()
                                   and has_letters(ImageFont.truetype(str(p), 40), letters)), None)
        if story["font_path"] is None and letters:
            stop("no font here can write the captions. Set `font` to a font for this language, such as one from Google Noto Fonts")
        joined = any(unicodedata.combining(c) or unicodedata.category(c) == "Mc" or "\u0590" <= c <= "\u08ff" for c in text)
        if joined and not features.check("raqm"):
            print("Note: letters in this script may not join correctly here. Install Pillow with Raqm support, or check the captions closely")
    if story["font_path"]:
        return ImageFont.truetype(story["font_path"], pixels)
    return ImageFont.load_default(pixels)


def caption_label(text, story):
    """A torn-paper label with ink letters, wrapped to the frame."""
    width = story["size"][0]
    base = min(story["size"])
    font = load_font(story, round(base * 0.062))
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
    if len(block) > 14 and "\n" not in block and ruler.textlength(block, font=font) > width * 0.9:
        half = -(-len(block) // 2)  # languages written without spaces
        block = f"{block[:half]}\n{block[half:]}"
    left, top, right, bottom = ruler.multiline_textbbox((0, 0), block, font=font, spacing=12, align="center")
    pad = round(base * 0.03)
    label = Image.new("RGBA", (int(right - left) + pad * 2, int(bottom - top) + pad * 2), (*PAPER, 255))
    draw = ImageDraw.Draw(label)
    draw.rectangle((0, 0, label.width - 1, label.height - 1), outline=INK, width=max(2, base // 270))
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


def paper(story):
    return textures(story["size"] if story["look"] == "print" else None)


def add_grain(frame, grain):
    return ImageChops.multiply(frame, grain) if grain else frame


def has_audio(path):
    command = ["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", str(path)]
    return bool(subprocess.run(command, capture_output=True, text=True).stdout.strip())


def audio_tracks(story, starts, total):
    """List (file, input options, filter) for every sound in the video."""
    tracks = []
    fade = f"afade=t=out:st={max(0, total - 2):.2f}:d=2"
    if story.get("voice"):
        tracks.append((story["voice"], [], "volume=1"))
    if story.get("music"):
        tracks.append((story["music"], ["-stream_loop", "-1"], f"volume={float(story.get('music_volume', 0.16))},{fade}"))
    for sound in story.get("sounds") or []:
        delay = round(float(sound.get("at", 0)) * 1000)
        tracks.append((sound["path"], [], f"volume={float(sound.get('volume', 0.5))},adelay={delay}:all=1"))
    for shot, start in zip(story["shots"], starts):
        if shot.get("sound") and shot["path"].suffix.lower() in VIDEO and has_audio(shot["path"]):
            cut = f"atrim=0:{float(shot['seconds']):.3f}"
            tracks.append((shot["path"], [], f"{cut},volume={float(shot['sound'])},adelay={round(start * 1000)}:all=1"))
    return tracks


def build_sheet(story, red, out):
    grain, labels, thumbs, start = paper(story)[0], {}, [], 0.0
    for shot in story["shots"]:
        middle = round(float(shot["seconds"]) * story["fps"]) // 2
        frame = add_grain(next(shot_frames(shot, story, red, middle)), grain)
        add_caption(frame, start + middle / story["fps"], story, labels)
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
    fps = story["fps"]
    counts = [max(1, round(float(s["seconds"]) * fps)) for s in story["shots"]]
    total = sum(counts) / fps
    starts = [sum(counts[:i]) / fps for i in range(len(counts))]
    command = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
               "-s", "{}x{}".format(*story["size"]), "-r", str(fps), "-i", "-"]
    filters, mix = [], []
    for index, (path, options, effect) in enumerate(audio_tracks(story, starts, total), 1):
        command += [*options, "-i", str(path)]
        filters.append(f"[{index}:a]aresample=48000,aformat=channel_layouts=stereo,{effect},apad,atrim=0:{total:.3f}[a{index}]")
        mix.append(f"[a{index}]")
    if mix:
        filters.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,loudnorm=I=-14:TP=-1.5,aresample=48000[audio]")
        command += ["-filter_complex", ";".join(filters), "-map", "0:v", "-map", "[audio]", "-c:a", "aac", "-b:a", "192k"]
    command += ["-r", str(max(24, fps)), "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p",
                "-t", f"{total:.3f}", "-movflags", "+faststart", str(out)]
    writer = subprocess.Popen(command, stdin=subprocess.PIPE)
    grain, labels, index = paper(story), {}, 0
    for shot in story["shots"]:
        for frame in shot_frames(shot, story, red):
            frame = add_grain(frame, grain[index % len(grain)])
            add_caption(frame, index / fps, story, labels)
            writer.stdin.write(frame.tobytes())
            index += 1
    writer.stdin.close()
    if writer.wait():
        stop("ffmpeg could not write the video")
    print(f"Wrote {out} ({total:.1f} seconds)")


def main():
    parser = argparse.ArgumentParser(description="Build a video from story.json")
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
