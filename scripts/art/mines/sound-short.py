"""The upright trailer's sound: a tube that catches on the third try, a clock, a pencil, and a card put on a door."""
import json, sys, wave
import numpy as np
SR = 48000; m = json.load(open(sys.argv[1])); N = int((m["over"] + .2) * SR); X = np.zeros(N, np.float32); rng = np.random.default_rng(3)
def put(t, s, g=1.0): i = int(t * SR); s = s[:max(0, N - i)]; X[i:i + len(s)] += (s * g).astype(np.float32)
env = lambda n, a, d: np.minimum(1, np.arange(n) / max(1, a * SR)) * np.exp(-np.arange(n) / (d * SR)); T = lambda n: np.arange(n) / SR
def hum(d): n = int(d * SR); t = T(n); return (np.sign(np.sin(2 * np.pi * 120 * t)) * .25 + np.sin(2 * np.pi * 240 * t) * .3 + rng.standard_normal(n) * .08) * np.minimum(1, (n - np.arange(n)) / 400)
def clink(): n = int(.09 * SR); t = T(n); return (np.sin(2 * np.pi * 3100 * t) + .6 * np.sin(2 * np.pi * 4700 * t)) * env(n, .0004, .014)
def tock(f): n = int(.08 * SR); t = T(n); return (np.sin(2 * np.pi * f * t) + rng.standard_normal(n) * .3) * env(n, .0004, .009)
def pencil(): n = int(.30 * SR); s = rng.standard_normal(n); s = s - np.convolve(s, np.ones(9) / 9, "same"); w = (.55 + .45 * np.sin(2 * np.pi * 13 * T(n))) * np.sin(np.pi * np.arange(n) / n) ** .5; return s * w * .5
def thud(): n = int(.5 * SR); t = T(n); return np.sin(2 * np.pi * (58 + 70 * np.exp(-t * 34)) * t) * env(n, .002, .11) + rng.standard_normal(n) * env(n, .001, .014) * .35
def note(f, d): n = int(d * 5 * SR); t = T(n); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 6)) * env(n, .004, d)
a, b, c = m["blink"]; put(a, thud(), .5)
for t, d in ((a + .17, .06), (a + .36, .06), (a + .50, .55)): put(t, clink(), .16); put(t, hum(d), .10)
for i, t in enumerate(m["tick"]): put(t, tock(1250 if i % 2 else 980), .22 + .12 * i / max(1, len(m["tick"])))
for i, t in enumerate(m["ring"]): put(t, pencil(), .26); put(t + .22, note([523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66][i % 7], .14), .10)
put(m["card"], thud(), .85)
for f, d in ((196.0, 0), (246.94, .16), (293.66, .32)): put(m["card"] + .55 + d, note(f, .7), .13)
X = np.tanh(X * 1.2); X *= .72 / max(1e-6, np.abs(X).max()); w = wave.open(sys.argv[2], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.repeat((X * 32767).astype("<i2")[:, None], 2, 1).tobytes()); w.close(); print(round(N / SR, 2), "s")
