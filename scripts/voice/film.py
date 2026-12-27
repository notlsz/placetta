"""Puts a new voice in a film: python3 film.py <the film's music.wav> <narration.wav> <cuts.json> <out.wav>
cuts.json: [[from, to, start in the film, the latest it may end, another take?, semitones?], …], one for each phrase, in seconds.
The music is the film's own with the old voice lifted off it (Demucs v4, htdemucs: everything but "vocals"). It steps back while she talks.
Then, as loud as it was: ffmpeg -af "volume=…dB,alimiter=limit=0.86:level=disabled", and into the film with the picture copied: -c:v copy."""
import json, subprocess, sys
import numpy as np, soundfile as sf, librosa
from scipy.signal import butter, sosfilt
music, nar, spec, out = sys.argv[1:5]; SR = 48000
rest, sr = sf.read(music, dtype="float32", always_2d=True); rest = librosa.resample(rest.T, orig_sr=sr, target_sr=SR).T; N = len(rest)
hp = butter(2, 75, "highpass", fs=SR, output="sos"); takes = {}
def take(f):
    """A take, once read kept: the narration, or the one a line names for itself."""
    if f not in takes: v, sr = sf.read(f, dtype="float32"); v = v if v.ndim == 1 else v.mean(1); takes[f] = sosfilt(hp, librosa.resample(v, orig_sr=sr, target_sr=SR)).astype(np.float32)
    return takes[f]
voice = np.zeros(N, np.float32); said = []


def stretch(x, k, st=0.):
    """A little quicker or slower, the throat kept; and the pitch, unless a line asks for a semitone or two."""
    if abs(k - 1) < .012 and not st: return x
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"rubberband=tempo={k:.4f}:pitch={2 ** (st / 12):.5f}:formant=preserved:pitchq=quality:transients=smooth", "-f", "f32le", "-"], input=x.astype(np.float32).tobytes(), stdout=subprocess.PIPE, check=True); return np.frombuffer(p.stdout, np.float32).copy()


for a, b, at, end, *more in json.load(open(spec)):
    v = take(more[0] if more and more[0] else nar); st = more[1] if len(more) > 1 else 0.
    x = v[max(0, int((a - .03) * SR)):int((b + .12) * SR)].copy(); room = end - at; k = min(1.12, max(1.0, len(x) / SR / room)); x = stretch(x, k, st); f = int(.012 * SR); x[:f] *= np.linspace(0, 1, f); g = int(.09 * SR); x[-g:] *= np.linspace(1, 0, g) ** 1.5; i = int(at * SR); x = x[:N - i]; voice[i:i + len(x)] += x; said.append((round(at, 2), round(at + len(x) / SR, 2), round(k, 3)))
# each line as loud as the next, then a gentle hand on the peaks
def loud(x): e = np.convolve(x ** 2, np.ones(int(.4 * SR)) / int(.4 * SR), "same"); return np.sqrt(e[e > e.max() * .03].mean())
want = .085
for at, to, _ in said: i, j = int(at * SR), int(to * SR); voice[i:j] *= want / max(1e-4, loud(voice[i:j]))
env = np.zeros(N, np.float32); r = 0.; A, R = np.exp(-1 / (.004 * SR)), np.exp(-1 / (.11 * SR)); step = 16
lev = np.abs(voice); lev = lev[:N // step * step].reshape(-1, step).max(1); e = np.zeros(len(lev), np.float32); A, R = A ** step, R ** step
for i, q in enumerate(lev): r = q + (r - q) * (A if q > r else R); e[i] = r
gain = np.where(e > .16, (.16 / np.maximum(e, 1e-6)) ** .55, 1.); gain = np.interp(np.arange(N), np.arange(len(gain)) * step, gain).astype(np.float32); voice *= gain
# the music steps back while she talks, and comes up between
on = np.zeros(N // 480 + 1, np.float32)
for at, to, _ in said: on[int((at - .18) * 100):int((to + .05) * 100)] = 1
k = np.exp(-np.linspace(0, 5, 60)); s = np.zeros_like(on); r = 0.
for i, q in enumerate(on): r = r + (q - r) * (.16 if q > r else .045); s[i] = r
duck = 10 ** (-6.0 * np.interp(np.arange(N), np.arange(len(s)) * 480, s) / 20); mix = rest * duck[:, None].astype(np.float32) * .70
wide = np.stack([voice, voice], 1); mix = mix + wide * 1.30; sf.write(out, mix, SR, subtype="FLOAT"); print(said)
