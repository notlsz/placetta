"""The film's sound, made here from sines and noise: a tick for every click as it was made, a note for every square worked out, paper for every
box, and one chord at the end. python3 sound.py marks.json out.wav"""
import json, sys
import numpy as np
SR = 48000; m = json.load(open(sys.argv[1])); N = int((m["over"] + .3) * SR); L = np.zeros(N, np.float32); R = np.zeros(N, np.float32); rng = np.random.default_rng(7)
def put(t, s, g=1.0, pan=0.0):
    i = int(t * SR); s = s[:max(0, N - i)]; L[i:i + len(s)] += s * g * (1 - max(0, pan)) ; R[i:i + len(s)] += s * g * (1 + min(0, pan))
env = lambda n, a, d: np.minimum(1, np.arange(n) / max(1, a * SR)) * np.exp(-np.arange(n) / (d * SR))
def tick(f, d=.010): n = int(.06 * SR); t = np.arange(n) / SR; return ((np.sin(2 * np.pi * f * t) * .7 + rng.standard_normal(n) * .22) * env(n, .0006, d)).astype(np.float32)
def note(f, d=.32, a=.004): n = int(d * 5 * SR); t = np.arange(n) / SR; return ((np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6) + .12 * np.sin(6 * np.pi * f * t) * np.exp(-t * 11)) * env(n, a, d) * .5).astype(np.float32)
def paper(d=.03): n = int(.12 * SR); s = rng.standard_normal(n); s = np.convolve(s, np.ones(5) / 5, "same") - np.convolve(s, np.ones(40) / 40, "same"); return (s * env(n, .003, d)).astype(np.float32)
def thud(): n = int(.3 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * (70 + 60 * np.exp(-t * 40)) * t) * env(n, .002, .06) + rng.standard_normal(n) * env(n, .001, .012) * .25).astype(np.float32)
S = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5, 1568.0, 1760.0]   # one scale, so whatever falls together agrees
k = len(m["run"])
for i, t in enumerate(m["run"]): put(t, tick(1500 + 1500 * i / k), .20, float(rng.uniform(-.5, .5)))
for f, d in ((523.25, 0), (783.99, .09), (1046.5, .18)): put(m["won"] + .05 + d, note(f, .5), .26)
for t in m["look"]: n = int(.7 * SR); s = rng.standard_normal(n); s = np.convolve(s, np.ones(24) / 24, "same"); w = np.sin(np.pi * np.arange(n) / n) ** 2; put(t, (s * w).astype(np.float32), .16)
for i, t in enumerate(m["decide"]): put(t, note(S[i % len(S)], .16), .13, float(rng.uniform(-.4, .4)))
for t in m["act"]: put(t, tick(2100, .014), .26)
for t, n in m["box"]: put(t, paper(), min(.5, .16 + .03 * n), float(rng.uniform(-.4, .4)))
for t in m["form"]: put(t, thud(), .42)
for f in (130.81, 261.63, 392.0, 523.25, 659.25): n = int((m["over"] - m["last"] + .2) * SR); t = np.arange(n) / SR; a = np.minimum(1, t / .7) * np.minimum(1, np.maximum(0, (n / SR - t) / 1.4)); put(m["last"], (np.sin(2 * np.pi * f * t + .6 * np.sin(2 * np.pi * .3 * t)) * a).astype(np.float32), .055)
x = np.stack([L, R], 1); x = np.tanh(x * 1.1); x *= .72 / max(1e-6, np.abs(x).max())
import wave
w = wave.open(sys.argv[2], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close(); print(round(N / SR, 2), "s")
