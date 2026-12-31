"""The first customer: rain, the bell over the door, her voice, and everybody she knows. python3 scripts/voice/first.py
What the home page's "Hear it" plays (site/yes-more.js). Nothing in it is a recording of anybody or of any place: the words are said by
Phonon (scripts/voice/phone.json, "first"), and the rain, the bell and fifteen pairs of hands are made here from noise and sines.
Writes site/say/first-<mark>.mp3 and its name in site/yes-more.js."""
import hashlib, json, os, re, subprocess, numpy as np, soundfile as sf, librosa
from scipy.signal import butter, fftconvolve, sosfilt
from phone import HERE, ROOT, level, master, say

SR, T = 44100, 9.2; n = int(T * SR); t = np.arange(n) / SR; L, R = np.zeros(n), np.zeros(n); J = json.load(open(HERE + "/phone.json"))["first"]
band = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], "band", fs=SR, output="sos"), x)
up = lambda x: librosa.resample(np.asarray(x, np.float32), orig_sr=24000, target_sr=SR)


def put(y, at, pan=0., g=1.):
    i = int(at * SR); y = y[:max(0, n - i)]; a = (pan + 1) * np.pi / 4; L[i:i + len(y)] += y * g * np.cos(a) * 1.2; R[i:i + len(y)] += y * g * np.sin(a) * 1.2


def rain(seed):
    k = np.random.default_rng(seed); w = k.standard_normal(n); y = band(w, 700, 7800, 1) * .55 + band(w, 180, 900, 1) * .25; d = np.zeros(n)
    for at in k.uniform(0, T, int(T * 95)):
        i, m, f = int(at * SR), int(k.uniform(.002, .007) * SR), k.uniform(1400, 5200)
        if i + m < n: d[i:i + m] += np.sin(2 * np.pi * f * np.arange(m) / SR) * np.exp(-np.arange(m) / m * 4) * k.uniform(.1, .7)
    return y * .05 + d * .045


def bell(f0, g):
    x = np.arange(int(1.5 * SR)) / SR; return g * sum(a * np.sin(2 * np.pi * f0 * k * x + k) * np.exp(-x / d) for k, a, d in ((1, .9, .42), (2.006, .42, .26), (2.74, .5, .2), (4.07, .26, .11), (5.43, .18, .07)))


def clap(k):
    m = int(.03 * SR); x = np.arange(m) / SR; c = k.uniform(850, 1900); return band(k.standard_normal(m + 400), c * .55, min(9000, c * 2.6), 1)[400:] * np.exp(-x / k.uniform(.0028, .0065))


sky = np.minimum(1, t / .5) * np.minimum(1, (T - t) / 1.1); L += rain(1) * sky; R += rain(2) * sky
for at, f, g in ((.55, 2090, .16), (.63, 2112, .10), (.80, 2083, .13), (.93, 2106, .07), (1.10, 2090, .05)): put(bell(f, g), at, .35)
text, seed, temp, pace = J["her"]; her = up(master(say(text, "Marlowe", seed, temp, pace))); put(her, 1.42, -.05, .95); end = 1.42 + len(her) / SR - .25
for p in range(15):   # fifteen pairs of hands, each at its own pace
    k = np.random.default_rng(100 + p); at = end + abs(k.normal(0, .16)) + .02 * p; step, pan, g, stop = k.uniform(.185, .27), k.uniform(-.95, .95), k.uniform(.10, .24), T - k.uniform(.1, 1.5)
    while at < stop: put(clap(k), at, pan, g * (1 if at < T - 2.2 else max(0, (T - at) / 2.2))); at += step * k.uniform(.9, 1.1)
k = np.random.default_rng(5)
for i, (voice, text, seed, temp, pace) in enumerate(J["friends"]):
    x = say(text, voice, seed, temp, pace); e = level(x); on = np.where(e > e.max() - 30)[0]; x = x[max(0, on[0] * 240 - 200):on[-1] * 240 + 1200]; x = x / np.sqrt((x[np.abs(x) > .02] ** 2).mean() + 1e-9) * .09; put(up(x), end + .02 + .20 * i + k.uniform(-.05, .1), k.uniform(-.9, .9), k.uniform(.55, .95))
ir = np.random.default_rng(3).standard_normal(int(.9 * SR)) * np.exp(-np.arange(int(.9 * SR)) / SR / .17); ir[:int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())   # a street: there are walls across the road
x = np.stack([L + fftconvolve(L, ir)[:n] * .16, R + fftconvolve(R, np.roll(ir, 331))[:n] * .16], 1); x /= np.abs(x).max() / .86; sf.write("/tmp/first.wav", x.astype(np.float32), SR)
mp3 = subprocess.run(["ffmpeg", "-v", "error", "-i", "/tmp/first.wav", "-af", "loudnorm=I=-16:TP=-1.2:LRA=11", "-ar", str(SR), "-c:a", "libmp3lame", "-b:a", "96k", "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3", "-"], capture_output=True, check=True).stdout
mark = hashlib.sha1(mp3).hexdigest()[:8]; d = ROOT + "/site/say"
for f in os.listdir(d):
    if re.fullmatch(r"first-(customer|[0-9a-f]{8})\.mp3", f): os.remove(f"{d}/{f}")
open(f"{d}/first-{mark}.mp3", "wb").write(mp3); p = ROOT + "/site/yes-more.js"; s = open(p, encoding="utf8").read(); s2 = re.sub(r'"/say/first-[0-9a-z]+\.mp3"', f'"/say/first-{mark}.mp3"', s); open(p, "w", encoding="utf8").write(s2); print(f"first-{mark}.mp3, {len(mp3) // 1000} KB, her words end at {end:.2f} s of {T}")
