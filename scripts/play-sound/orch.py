"""Real instruments: a list of notes goes in, sound comes out (FluidSynth over MuseScore General, MIT and CC0)."""
import struct, subprocess, os, tempfile, numpy as np
SR = 48000; SF = "/usr/share/sounds/sf3/MuseScore_General_Full.sf3"; PPQ = 960; TICK = PPQ * 3.0   # ticks a second, at 180 beats a minute
def var(n):
    b = [n & 127]; n >>= 7
    while n: b.append((n & 127) | 128); n >>= 7
    return bytes(reversed(b))
def render(jobs, gain=.5):
    """jobs: {name: (bank, program, length in seconds, [(time, seconds, note, velocity), ...])} -> {name: stereo array}. One after another in one file, so each comes out alone."""
    ev = []; at = .25; win = {}
    for name, (bank, prog, length, notes) in jobs.items():
        ch = 9 if bank == 128 else 0; t0 = at; ev.append((t0 - .1, 0, bytes([0xB0 | ch, 0, 0 if bank == 128 else bank]))); ev.append((t0 - .1, 1, bytes([0xC0 | ch, prog]))); ev.append((t0 - .1, 1, bytes([0xB0 | ch, 7, 127]))); ev.append((t0 - .1, 1, bytes([0xB0 | ch, 11, 127])))
        for t, d, n, v in notes:
            if t < 0: d += t; t = 0
            if d <= 0: continue
            ev.append((t0 + t, 3, bytes([0x90 | ch, int(n), int(max(1, min(127, v)))]))); ev.append((t0 + t + d, 2, bytes([0x80 | ch, int(n), 0])))
        win[name] = (t0, length); at += length + 1.5
    ev.sort(key=lambda e: (e[0], e[1])); body = b""; last = 0
    body += var(0) + b"\xff\x51\x03" + struct.pack(">I", 333333)[1:]
    for t, _, m in ev: k = int(round(t * TICK)); body += var(k - last) + m; last = k
    body += var(PPQ * 2) + b"\xff\x2f\x00"; mid = b"MThd" + struct.pack(">IHHH", 6, 0, 1, PPQ) + b"MTrk" + struct.pack(">I", len(body)) + body
    with tempfile.TemporaryDirectory() as d:
        open(d + "/a.mid", "wb").write(mid); subprocess.run(["fluidsynth", "-ni", "-q", "-g", str(gain), "-r", str(SR), "-R", "0", "-C", "0", "-o", "synth.polyphony=512", "-O", "s24", "-T", "wav", "-F", d + "/a.wav", SF, d + "/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", d + "/a.wav", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2); out = {}
    for name, (t0, length) in win.items(): a = int(t0 * SR); n = int(length * SR); y = x[a:a + n]; out[name] = np.vstack([y, np.zeros((n - len(y), 2), np.float32)]) if len(y) < n else y.copy()
    return out
