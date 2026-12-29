"""The phone's lines, one file: python3 phone.py <lines.json>
lines.json: [[the words exactly as src/door/data.ts has them, take.wav, [[from, to], …], semitones?], …], times in seconds inside the take. A line of
more than one piece is put together with as much quiet between two of them as there was, but never more than four tenths of a second.
Writes site/say/phone-<mark>.mp3, and where each line is in it: src/door/said.ts and the list in site/door-sw.js. One file, so that what is
played, and so who is standing at the counter, is in no request."""
import hashlib, json, os, re, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfilt

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."); SR, GAP = 24000, .7
takes = {}
def take(f):
    if f not in takes: x, sr = sf.read(f, dtype="float32"); x = x if x.ndim == 1 else x.mean(1); takes[f] = x if sr == SR else resample_poly(x, SR, sr).astype(np.float32)
    return takes[f]
def shift(x, st):
    """A semitone or two lower or higher, the throat kept."""
    if not st: return x
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"rubberband=pitch={2 ** (st / 12):.5f}:formant=preserved:pitchq=quality", "-f", "f32le", "-"], input=x.tobytes(), stdout=subprocess.PIPE, check=True); return np.frombuffer(p.stdout, np.float32).copy()
hp = butter(2, 110, "highpass", fs=SR, output="sos"); out, said, at = [np.zeros(int(.3 * SR), np.float32)], {}, .3
def piece(f, a, b):
    x = sosfilt(hp, take(f)[max(0, int((a - .04) * SR)):int((b + .1) * SR)]).astype(np.float32); i, j = int(.015 * SR), int(.08 * SR); x[:i] *= np.linspace(0, 1, i); x[-j:] *= np.linspace(1, 0, j) ** 1.5; return x
for words, f, cuts, *st in json.load(open(sys.argv[1])):
    x = piece(f, *cuts[0])
    for (_, z), (a, b) in zip(cuts, cuts[1:]): x = np.concatenate([x, np.zeros(int(max(0, min(a - z, .4) - .14) * SR), np.float32), piece(f, a, b)])
    x = shift(x, st[0] if st else 0)
    e = np.convolve(x ** 2, np.ones(int(.3 * SR)) / int(.3 * SR), "same"); x *= .135 / np.sqrt(e[e > e.max() * .04].mean())      # each line as loud as the next
    said[words] = [round(at, 2), round(at + len(x) / SR + .03, 2)]; out += [x, np.zeros(int(GAP * SR), np.float32)]; at += len(x) / SR + GAP
w = np.concatenate(out); raw = "/tmp/phone.wav" if os.path.isdir("/tmp") else "phone.wav"; sf.write(raw, w, SR, subtype="FLOAT")
mp3 = subprocess.run(["ffmpeg", "-v", "error", "-i", raw, "-af", "alimiter=limit=0.84:attack=2:release=50:level=disabled", "-ac", "1", "-ar", str(SR), "-c:a", "libmp3lame", "-b:a", "40k", "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3", "-"], stdout=subprocess.PIPE, check=True).stdout; os.remove(raw)
mark = hashlib.sha1(mp3).hexdigest()[:8]; d = os.path.join(ROOT, "site/say"); os.makedirs(d, exist_ok=True)
for f in os.listdir(d):
    if f.startswith("phone-"): os.remove(os.path.join(d, f))
open(os.path.join(d, f"phone-{mark}.mp3"), "wb").write(mp3)
open(os.path.join(ROOT, "src/door/said.ts"), "w").write("/* Written by scripts/voice/phone.py: the recording of the phone's lines, and where each is in it, in seconds. */\nexport const FILE = \"/say/phone-%s.mp3\";\nexport const SAID: Record<string, readonly [number, number]> = {\n%s};\n" % (mark, "".join(f"  {json.dumps(k, ensure_ascii=False)}: [{v[0]}, {v[1]}],\n" for k, v in said.items())))
p = os.path.join(ROOT, "site/door-sw.js"); s = open(p).read(); s2 = re.sub(r'"/say/phone-[0-9a-f]+\.mp3"', f'"/say/phone-{mark}.mp3"', s); open(p, "w").write(s2)
print(f"{len(said)} lines, {len(w) / SR:.1f} s, {len(mp3) // 1000} KB, phone-{mark}.mp3", "" if s2 != s or mark in s else "(add it to site/door-sw.js)")
