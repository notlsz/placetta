"""The phone's lines, one file: python3 scripts/voice/phone.py        (45 seconds on two cores; no graphics card)

Says every line of scripts/voice/phone.json with Gradium's Phonon (31M, English, Apache 2.0: github.com/gradium-ai/xn-ptts), in a voice from its
own catalog, masters each the same way, and lays them in one file. One file, so that what is played, and so who is standing at the
counter, is in no request. Writes site/say/phone-<mark>.mp3, where each line is in it (src/door/said.ts), and its name in site/door-sw.js.

    pip install --no-deps --target <somewhere> ptts      # its runner, 40 MB; the model (65 MB) and the voice come by themselves
    PYTHONPATH=<somewhere> python3 scripts/voice/phone.py [--voice Zoey] [--out wav]
"""
import hashlib, json, os, re, subprocess, sys
import librosa, numpy as np, soundfile as sf
import ptts

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); SR = 24000; RNG = np.random.default_rng(3); _m = {}


def say(text, voice, seed, t, pace):
    """The same words, seed, temperature and pace give the same sound: to the sample in one run, to the ear in the next."""
    if pace not in _m: _m[pace] = ptts.TTS("hf://gradium/phonon-31m-en", lang="en", quant="q8", conditions={"duration_delta": float(pace)})
    return np.asarray(_m[pace].synth(text, voice=voice, seed=seed, temperature=t), np.float32)


def level(x, h=240): return 20 * np.log10(np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)) + 1e-7)


def trim(x, greeted=False):
    """From the first sound to the last. greeted: from the longest quiet on, so the "Hi!" in front, there only to lift her voice, is gone."""
    e = level(x); on = np.where(e > e.max() - 36)[0]; a, b = on[0], on[-1] + 1
    if greeted:
        loud = e > e.max() - 30; best, run = (0, 0), 0
        for i in range(a, b):
            run = 0 if loud[i] else run + 1
            if run > best[0] and i < b - 30: best = (run, i)
        a = best[1] + 1
    a, b = max(0, a * 240 - int(.02 * SR)), min(len(x), b * 240 + int(.09 * SR)); y = x[a:b].copy(); f, g = int(.012 * SR), int(.06 * SR); y[:f] *= np.linspace(0, 1, f); y[-g:] *= np.linspace(1, 0, g) ** 1.5; return y


def breathe(x, most=.34):
    """A pause longer than a breath is shortened in its middle; nothing she says is touched."""
    e = level(x); q = e < e.max() - 38; out, i, n = [], 0, len(q)
    while i < n:
        j = i
        while j < n and q[j] == q[i]: j += 1
        s = x[i * 240:j * 240]
        if q[i] and 0 < i and j < n and len(s) > most * SR: h = int(most * SR / 2); a, b = s[:h].copy(), s[-h:].copy(); a[-96:] *= np.linspace(1, 0, 96); b[:96] *= np.linspace(0, 1, 96); s = np.r_[a, b]
        out.append(s); i = j
    out.append(x[n * 240:]); return np.concatenate(out)


def tape(x, k):
    """A hair faster, as a tape is: pitch, pace and throat together. A pitch shifter takes a voice apart, and what comes back is rough, which is heard as age."""
    return librosa.resample(x, orig_sr=round(SR * k), target_sr=SR, res_type="soxr_vhq") if k != 1 else x


# the model's voices are soft on top, as if recorded with a cloth over the microphone: what is over 2,600 Hz comes up, which is where a voice is young and a consonant is clear
BRIGHT = "highpass=f=85,equalizer=f=230:t=q:w=.8:g=-2.2,highshelf=f=2600:g=5.5:t=q:w=.6,equalizer=f=4300:t=q:w=1.1:g=2.2,highshelf=f=7500:g=2.5,deesser=i=.25:m=.5:f=.5,acompressor=threshold=-22dB:ratio=2.2:attack=6:release=90:makeup=2"
# (Zoey is bright already)
SOFT = BRIGHT.replace("g=5.5", "g=1.5").replace("g=2.2,highshelf", "g=.8,highshelf").replace("f=7500:g=2.5", "f=7500:g=.8")


def ff(x, chain):
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", chain, "-f", "f32le", "-ar", str(SR), "-ac", "1", "-"], input=x.astype(np.float32).tobytes(), capture_output=True, check=True); return np.frombuffer(p.stdout, np.float32).copy()


def room(x, wet=-23.):
    """A small room: three early echoes and a short tail, so the voice stands somewhere."""
    n = int(.22 * SR); t = np.arange(n) / SR; h = np.random.default_rng(3).standard_normal(n) * np.exp(-t / .045) * (t > .009); h[int(.0113 * SR)] += 9; h[int(.0171 * SR)] -= 7; h[int(.0237 * SR)] += 5; h /= np.sqrt((h ** 2).sum()); z = np.r_[x, np.zeros(n)]; return z + np.convolve(z, h)[:len(z)] * 10 ** (wet / 20)


def loud(x, want=-19.): e = level(x); on = e > e.max() - 26; return x * 10 ** ((want - 10 * np.log10((10 ** (e[on] / 10)).mean())) / 20)


def master(x, k=1.05, greeted=False, eq=BRIGHT):
    y = tape(breathe(trim(x, greeted)), k); y = room(loud(ff(np.r_[np.zeros(1200), y, np.zeros(1200)], eq)[1000:])); p = np.abs(y).max(); return y * (.89 / p if p > .89 else 1)


def main():
    J = json.load(open(HERE + "/phone.json")); arg = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None; voice = arg("--voice") or J["voice"]; eq = SOFT if voice == "Zoey" else BRIGHT
    out, at, T = [np.zeros(int(.3 * SR))], {}, .3
    for shown, given, seed, t, pace, *cut in J["say"]:
        y = master(say(given, voice, seed, t, pace), J["tape"], bool(cut), eq); at[shown] = [round(T, 2), round(T + len(y) / SR - .16, 2)]; out += [y, np.zeros(int(.45 * SR))]; T += len(y) / SR + .45
    x = np.concatenate(out).astype(np.float32); x += RNG.standard_normal(len(x)).astype(np.float32) * 10 ** (-66 / 20)
    if arg("--out"): sf.write(arg("--out"), x, SR); print(round(len(x) / SR, 1), "s"); return
    raw = "/tmp/phone.wav"; sf.write(raw, x, SR, subtype="FLOAT")
    mp3 = subprocess.run(["ffmpeg", "-v", "error", "-i", raw, "-af", "alimiter=limit=0.88:attack=2:release=50:level=disabled", "-ac", "1", "-ar", str(SR), "-c:a", "libmp3lame", "-b:a", "64k", "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3", "-"], capture_output=True, check=True).stdout
    mark = hashlib.sha1(mp3).hexdigest()[:8]; d = ROOT + "/site/say"; os.makedirs(d, exist_ok=True)
    for f in os.listdir(d):
        if re.fullmatch(r"phone-[0-9a-f]{8}\.mp3", f): os.remove(f"{d}/{f}")
    open(f"{d}/phone-{mark}.mp3", "wb").write(mp3)
    open(ROOT + "/src/door/said.ts", "w").write("/* Written by scripts/voice/phone.py: the recording of the phone's lines, and where each is in it, in seconds. */\nexport const FILE = \"/say/phone-%s.mp3\";\nexport const SAID: Record<string, readonly [number, number]> = {\n%s};\n" % (mark, "".join(f"  {json.dumps(w, ensure_ascii=False)}: [{a}, {b}],\n" for w, (a, b) in at.items())))
    p = ROOT + "/site/door-sw.js"; s = open(p).read(); s2 = re.sub(r'"/say/phone-[0-9a-f]+\.mp3"', f'"/say/phone-{mark}.mp3"', s)
    if s2 != s: s2 = re.sub(r'"placetta-door-(\d+)"', lambda m: f'"placetta-door-{int(m[1]) + 1}"', s2)   # a new name for what a phone keeps, so it lets go of the last recording
    open(p, "w").write(s2); print(f"{len(at)} lines, {len(x) / SR:.1f} s, {len(mp3) // 1000} KB, phone-{mark}.mp3")


if __name__ == "__main__": main()
