"""Hindi lines with Svara-TTS v1 (Kenpath, Apache-2.0), on an ordinary processor. Makes several takes, and keeps the one that a listener (Whisper) understands best."""
import json, re, subprocess, sys, time, unicodedata
import numpy as np, soundfile as sf, torch
from optimum.intel import OVModelForCausalLM
from transformers import AutoTokenizer
from snac import SNAC
from faster_whisper import WhisperModel
NAME = "kenpath/svara-tts-v1-openvino-int4"
tok, model = AutoTokenizer.from_pretrained(NAME), OVModelForCausalLM.from_pretrained(NAME, device="CPU")
snac, ear = SNAC.from_pretrained("hubertsiuzdak/snac_24khz").eval(), WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
def say(voice, text, seed):
    torch.manual_seed(seed); ids = [128000, 128259, 156939] + tok.encode(f"{voice}: {text}", add_special_tokens=False) + [128260, 128009, 128261, 128257]
    out = model.generate(torch.tensor([ids]), attention_mask=torch.ones(1, len(ids), dtype=torch.long), max_new_tokens=min(2400, 300 + len(text) * 22), do_sample=True, temperature=0.75, top_p=0.9, top_k=40, repetition_penalty=1.1, eos_token_id=128258, pad_token_id=128258)[0, len(ids):].tolist()
    a = [t for t in out if t >= 128266 and t < 156938]; a = a[: len(a) // 7 * 7]
    if len(a) < 14: return np.zeros(2400, "float32")
    f = [[max(0, min(4095, t - 128266 - 4096 * i)) for i, t in enumerate(a[k:k + 7])] for k in range(0, len(a), 7)]
    codes = [torch.tensor([[x[0] for x in f]]), torch.tensor([[v for x in f for v in (x[1], x[4])]]), torch.tensor([[v for x in f for v in (x[2], x[3], x[5], x[6])]])]
    with torch.inference_mode(): return snac.decode(codes)[0, 0].numpy()
def trim(x, gate=0.012):
    on = np.where(np.abs(x) > gate)[0]; x = x[max(0, on[0] - 1200): on[-1] + 2400] if len(on) else x; return x / max(1e-4, np.abs(x).max()) * 0.85
plain = lambda s: re.sub(r"[^\u0900-\u097f0-9a-z]", "", unicodedata.normalize("NFC", re.sub(r"<\w+>", "", s)).replace("\u093c", "").replace("ँ", "ं").lower())
def wrong(a, b):
    a, b = plain(a), plain(b); d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1] / max(1, len(a))
def hear(x):
    x16 = np.interp(np.arange(0, len(x), 1.5), np.arange(len(x)), x).astype("float32"); return " ".join(s.text for s in ear.transcribe(x16, language="hi", beam_size=5)[0]).strip()
job = json.load(open("audition/lines.json"))[sys.argv[1]]; gap, whole, notes = np.zeros(int(24000 * job.get("gap", 0.35)), "float32"), [], []
for n, l in enumerate(job["lines"]):
    best = None
    for k in range(job["takes"]):
        t = time.time(); x = trim(say(l["voice"], l["text"], 100 * n + k)); h = hear(x); w = wrong(l["text"], h); print(n, k, l["voice"], f"{len(x) / 24000:.1f}s in {time.time() - t:.0f}s, wrong {w:.0%}: {h}", flush=True)
        if best is None or w < best[0]: best = (w, x, h, k)
        if w == 0: break
    whole += [best[1], gap]; notes.append({"voice": l["voice"], "text": l["text"], "heard": best[2], "wrong": round(best[0], 3), "take": best[3], "seconds": round(len(best[1]) / 24000, 2)})
sf.write("out.wav", np.concatenate(whole), 24000); subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "out.wav", "-af", "loudnorm=I=-16", "-ar", "44100", "-b:a", "128k", f"{sys.argv[1]}.mp3"], check=True); json.dump(notes, open(f"{sys.argv[1]}.json", "w"), ensure_ascii=False, indent=1)
