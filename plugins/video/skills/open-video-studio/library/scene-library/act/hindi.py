"""Records Hindi lines with a voice that was made for Indian languages, and that acts: Svara-TTS v1 by Kenpath (Apache-2.0), on an ordinary processor.

    node record.mjs --list lines.json --language hi          every line of the Hindi templates
    python act/hindi.py lines.json --out acted --part 3/20 --have old

Makes several takes of a line, and keeps the one that a listener (Whisper) understands best. For each line: <key>.mp3, and <key>.json with its words in time.
Needs: pip install torch "optimum[openvino]" transformers snac soundfile faster-whisper, and ffmpeg with rubberband."""
import argparse, json, os, re, shutil, subprocess, sys, time, unicodedata

MADE = "svara-1"  # raise the number to record everything again
VOICES = {"hf_alpha": "Hindi (Female)", "hf_beta": "Maithili (Female)", "hm_omega": "Hindi (Male)", "hm_psi": "Maithili (Male)"}
TAGS = {"angry": "anger", "menace": "anger", "worried": "fear", "scared": "fear", "secret": "fear", "suspense": "fear", "sad": "sad", "crying": "sad", "desperate": "sad", "tired": "sad", "happy": "happy", "excited": "happy", "laughing": "happy", "proud": "happy", "hopeful": "happy", "shocked": "surprise", "surprised": "surprise"}

# ---- Numbers and letters as Hindi words ----
N = """शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चौवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे""".split()
assert len(N) == 100
LETTERS = dict(zip("ABCDEFGHIJKLMNOPQRSTUVWXYZ", "ए बी सी डी ई एफ़ जी एच आई जे के एल एम एन ओ पी क्यू आर एस टी यू वी डब्ल्यू एक्स वाई ज़ेड".split()))
def number(n, year=False):
    if n < 100: return N[n]
    if year and 1100 <= n < 2000: return f"{N[n // 100]} सौ" + (f" {N[n % 100]}" if n % 100 else "")
    for size, word in ((10**7, "करोड़"), (10**5, "लाख"), (1000, "हज़ार"), (100, "सौ")):
        if n >= size: return f"{number(n // size)} {word}" + (f" {number(n % size)}" if n % size else "")
def aloud(text):
    def one(m):
        raw = m.group(0); whole, _, rest = raw.replace(",", "").partition(".")
        if rest == "5" and int(whole) > 2: return "साढ़े " + number(int(whole))
        return number(int(whole), "," not in raw) + ((" दशमलव " + " ".join(N[int(d)] for d in rest)) if rest else "")
    text = text.replace("₹", "").replace("%", " प्रतिशत"); text = re.sub(r"(?<=\D)-(?=\d)", " ", text); text = re.sub(r"\d[\d,]*(?:\.\d+)?", one, text)
    return re.sub(r"[A-Z]+", lambda m: " " + " ".join(LETTERS[c] for c in m.group(0)) + " ", text).replace("  ", " ").strip()
plain = lambda s: re.sub(r"[^\u0900-\u097fa-z]", "", unicodedata.normalize("NFD", aloud(s.upper()).lower()).replace("\u093c", "").replace("\u0901", "\u0902").replace("।", ""))
def distance(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1]
wrong = lambda said, heard: distance(plain(said), plain(heard)) / max(1, len(plain(said)))

# ---- When each word is said, and how the mouth looks ----
def times(shown, heard, seconds):
    """Every letter of the heard words has a time. The letters of the text are laid along them, and give each word its start and end."""
    clock = [(c, a + (b - a) * i / max(1, len(plain(w))), a + (b - a) * (i + 1) / max(1, len(plain(w)))) for w, a, b in heard for i, c in enumerate(plain(w))]
    said = [(c, n) for n, w in enumerate(shown) for c in plain(w)]
    if not clock or not said: return [[round(seconds * i / len(shown), 2), round(seconds * (i + 1) / len(shown), 2)] for i in range(len(shown))]
    A, B = len(said), len(clock); cost = [[0] * (B + 1) for _ in range(A + 1)]
    for i in range(A + 1): cost[i][0] = i
    for j in range(B + 1): cost[0][j] = j
    for i in range(1, A + 1):
        for j in range(1, B + 1): cost[i][j] = min(cost[i - 1][j] + 1, cost[i][j - 1] + 1, cost[i - 1][j - 1] + (said[i - 1][0] != clock[j - 1][0]))
    got = {}; i, j = A, B
    while i and j:
        if cost[i][j] == cost[i - 1][j - 1] + (said[i - 1][0] != clock[j - 1][0]): i, j = i - 1, j - 1; k = got.setdefault(said[i][1], [clock[j][1], clock[j][2]]); k[0] = min(k[0], clock[j][1]); k[1] = max(k[1], clock[j][2])
        elif cost[i][j] == cost[i - 1][j] + 1: i -= 1
        else: j -= 1
    out, at = [], 0.0
    for n in range(len(shown)):
        if n in got: a, b = max(at, got[n][0]), got[n][1]
        else:
            after = next(((m, got[m][0]) for m in range(n + 1, len(shown)) if m in got), (len(shown), seconds)); a = at; b = at + max(0.05, (after[1] - at) / (after[0] - n))
        b = min(seconds, max(a + 0.05, b)); out.append([round(a, 2), round(b, 2)]); at = b
    return out
SHAPES = {"ा": (1, 0), "आ": (1, 0), "ि": (.4, -.7), "ी": (.4, -.9), "इ": (.4, -.7), "ई": (.4, -.9), "ु": (.35, .8), "ू": (.35, 1), "उ": (.35, .8), "ऊ": (.35, 1), "े": (.55, -.5), "ै": (.75, -.4), "ए": (.55, -.5), "ऐ": (.75, -.4), "ो": (.6, .8), "ौ": (.75, .6), "ओ": (.6, .8), "औ": (.75, .6), "ॉ": (.8, .5), "ऑ": (.8, .5), "अ": (.65, 0)}
def mouth(shown, when, seconds):
    keys = [(0.0, 0.0, 0.0)]
    for w, (a, b) in zip(shown, when):
        w = aloud(w); marks = []
        for i, c in enumerate(w):
            if c in SHAPES: marks[-1:] = [SHAPES[c]] if marks and not (c in "अआइईउऊएऐओऔऑ") else marks[-1:] + [SHAPES[c]]
            elif "\u0915" <= c <= "\u0939" and w[i + 1:i + 2] != "\u094d": marks += ([(0, 0)] if c in "पफबभम" else []) + [(.6, 0) if i + 1 < len(w) else (.25, 0)]
        for i, (o, r) in enumerate(marks): keys.append((a + (b - a) * (i + .4) / max(1, len(marks)), o, r))
        keys.append((b, .1, 0))
    keys.append((seconds, 0, 0)); keys.sort(key=lambda k: k[0]); out, j = [], 0
    for f in range(int(seconds * 30) + 1):
        t = f / 30
        while j + 2 < len(keys) and keys[j + 1][0] <= t: j += 1
        p, q = keys[j], keys[j + 1]; k = min(1, max(0, (t - p[0]) / max(.02, q[0] - p[0]))); out.append([round(p[1] + (q[1] - p[1]) * k, 2), round(p[2] + (q[2] - p[2]) * k, 2)])
    return out

if __name__ == "__main__":
    o = argparse.ArgumentParser(); o.add_argument("lines"); o.add_argument("--out", default="acted"); o.add_argument("--have"); o.add_argument("--part", default="1/1"); o.add_argument("--count", action="store_true"); o.add_argument("--takes", type=int, default=4); o = o.parse_args()
    part, parts = map(int, o.part.split("/")); os.makedirs(o.out, exist_ok=True); lines = json.load(open(o.lines)); todo = []
    for l in lines:
        old = o.have and os.path.join(o.have, l["key"] + ".json")
        if old and os.path.exists(old) and json.load(open(old)).get("made") == MADE:
            if part == 1 and not o.count: [shutil.copy(os.path.join(o.have, f"{l['key']}.{e}"), o.out) for e in ("json", "mp3")]
        else: todo.append(l)
    todo.sort(key=lambda l: (-len(l["text"]), l["key"])); todo = todo[part - 1::parts]; print(f"{len(todo)} lines to record in part {part} of {parts}")
    if o.count: print(f"count={len(todo)}", file=open(os.environ["GITHUB_OUTPUT"], "a") if "GITHUB_OUTPUT" in os.environ else sys.stdout)
    if o.count or not todo: sys.exit()
    import numpy as np, soundfile as sf, torch
    from optimum.intel import OVModelForCausalLM
    from transformers import AutoTokenizer
    from snac import SNAC
    from faster_whisper import WhisperModel
    NAME = "kenpath/svara-tts-v1-openvino-int4"; tok, model = AutoTokenizer.from_pretrained(NAME), OVModelForCausalLM.from_pretrained(NAME, device="CPU"); snac, ear = SNAC.from_pretrained("hubertsiuzdak/snac_24khz").eval(), WhisperModel("large-v3-turbo", device="cpu", compute_type="int8")
    def say(voice, text, seed):
        torch.manual_seed(seed); ids = [128000, 128259, 156939] + tok.encode(f"{voice}: {text}", add_special_tokens=False) + [128260, 128009, 128261, 128257]
        made = model.generate(torch.tensor([ids]), attention_mask=torch.ones(1, len(ids), dtype=torch.long), max_new_tokens=min(2400, 250 + len(text) * 14), do_sample=True, temperature=0.75, top_p=0.9, top_k=40, repetition_penalty=1.1, eos_token_id=128258, pad_token_id=128258)[0, len(ids):].tolist()
        a = [t for t in made if 128266 <= t < 156938]; a = a[: len(a) // 7 * 7]
        if len(a) < 14: return np.zeros(2400, "float32")
        f = [[max(0, min(4095, t - 128266 - 4096 * i)) for i, t in enumerate(a[k:k + 7])] for k in range(0, len(a), 7)]
        with torch.inference_mode(): return snac.decode([torch.tensor([[x[0] for x in f]]), torch.tensor([[v for x in f for v in (x[1], x[4])]]), torch.tensor([[v for x in f for v in (x[2], x[3], x[5], x[6])]])])[0, 0].numpy()
    def tidy(x):  # cut the silence, and give every line the same loudness
        on = np.where(np.abs(x) > 0.012)[0]; x = x[max(0, on[0] - 720): on[-1] + 2400] if len(on) else x; loud = x[np.abs(x) > 0.02]; x = x * (0.13 / max(1e-3, float(np.sqrt(np.mean(loud**2))) if len(loud) else 1)); return np.tanh(x * 1.0) if np.abs(x).max() > 0.98 else x
    def hear(x):
        x16 = np.interp(np.arange(0, len(x), 1.5), np.arange(len(x)), x).astype("float32"); return [(w.word.strip(), w.start, w.end) for s in ear.transcribe(x16, language="hi", beam_size=5, word_timestamps=True)[0] for w in s.words]
    for l in todo:
        shown = l["text"].split(); text = aloud(l.get("spell") or l["text"]); tag = TAGS.get(l["feel"]) if l["power"] > 0.35 else None; voice = VOICES.get(l["voice"], "Hindi (Female)"); best = None; seed = int(l["key"], 36) % 100000
        for k in range(o.takes + 2):
            if k >= o.takes and best[0] < 0.2: break
            t = time.time(); x = tidy(say(voice, f"{text} <{tag}>" if tag else text, seed + k)); words = hear(x); heard = " ".join(w[0] for w in words); w = wrong(text, heard); rate = len(plain(text)) / (len(x) / 24000); w += 0.3 if not 5 < rate < 26 else 0
            print(l["key"], k, voice, tag or "-", f"{len(x) / 24000:.1f}s in {time.time() - t:.0f}s, wrong {w:.0%}: {heard}", flush=True)
            if best is None or w < best[0]: best = (w, x, words, heard)
            if w <= 0.04: break
        w, x, words, heard = best; pitch, pace = min(1.2, max(0.9, l["pitch"] ** 0.6)), min(1.12, max(0.92, l["pace"] ** 0.5)); base = os.path.join(o.out, l["key"]); sf.write(base + ".wav", x, 24000)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", base + ".wav", "-af", f"rubberband=tempo={pace:.3f}:pitch={pitch:.3f}", "-ar", "24000", "-ac", "1", "-b:a", "96k", base + ".mp3"], check=True); os.remove(base + ".wav")
        seconds = len(x) / 24000 / pace; when = times(shown, [(q, a / pace, b / pace) for q, a, b in words], seconds)
        json.dump({"made": MADE, "voice": voice, "tag": tag or "", "text": l["text"], "heard": heard, "wrong": round(w, 3), "seconds": round(seconds, 3), "words": when, "mouth": mouth(shown, when, seconds)}, open(base + ".json", "w"), ensure_ascii=False)
