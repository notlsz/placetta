"""python3 scripts/play-sound/tl.py: eight bars with everybody playing, and how loud each part is by octave. loops.py and films.py ask it with HEAR=<file.npy>."""
import time; from score import *
def look(x, name):
    X = np.abs(np.fft.rfft(x.mean(1) * np.hanning(len(x)))) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR); b = [X[(f >= c / 1.414) & (f < c * 1.414)].sum() for c in (31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000)]; b = 10 * np.log10(np.array(b) / max(b) + 1e-12); print(f"{name:7s} {loud(x):6.1f} LUFS  peak {20*np.log10(np.abs(x).max()+1e-9):5.1f}  octaves {' '.join(f'{v:4.0f}' for v in b)}  side {10*np.log10(((x[:,0]-x[:,1])**2).sum()/((x.sum(1))**2).sum()+1e-9):5.1f}")
if __name__ == "__main__":
    t = time.time(); s = Song(8, True)
    for k, c in enumerate(LOOP):
        a = k * BAR; strokes(s, a, c, seed=k); two_step(s, a, k); skins(s, a, k); subs(s, a, c); reese(s, a, c, k=k); stabs(s, a, c); tune(s, a, k); wall(s, a, c); sing(s, a, c); 
    crash(s, 0); crash(s, 4 * BAR); o = desk(s); print("made in", round(time.time() - t, 1), "s")
    for k, v in o.items(): look(v, k)
    m = sum(o.values()); look(m, "all"); x = master(m, -9.5); look(x, "master")
