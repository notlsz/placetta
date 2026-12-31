"""The music of /ask, /demo and both films: 'Vanguard' by Scott Buckley, released under CC-BY 4.0 (www.scottbuckley.com.au), set to the films' clock and cut.
   TRACK=<Vanguard.mp3>. Its bar is 2.7 seconds; played 81/80 as fast, a fifth of a semitone up, it is 32 twelfths of a second, and a twelfth is five frames of
   a film. Bar 26 is where everything comes in after the silence; every joint here is on a bar line."""
import hashlib, os, subprocess
from kit import *
U = 4000; BAR = 32 * U; SHA = "e3eaf7e0e8727f06db9ceb6b93324bee73cf37f44370a1228da516800bffadff"
def _track():
    p = os.environ.get("TRACK", "Vanguard.mp3"); b = open(p, "rb").read(); assert hashlib.sha256(b).hexdigest() == SHA, "another file, or another version of it: the bars would not be where they are written"
    c = f"{CACHE}/track-{SHA[:12]}.npy"
    if not os.path.exists(c): x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64); np.save(c, sg.resample_poly(x, 80, 81, axis=0).astype(np.float32))
    return np.load(c).astype(np.float64)
X = _track(); at = lambda bar: int(round((70.814 + (bar - 26) * 8 / 3) * SR)); FIRST, LAST = 1.486, 223.785   # the first blow of the track, and the last
def lay(out, u, bar, units, g=0.0, fin=.012, fout=.030):
    """This many twelfths of the track from this bar (24.5: from its middle), so that the bar line falls on u."""
    early = sec(.012) if u else 0; a = at(bar) - early; x = X[a:a + int(units * U) + early + sec(fout)].copy(); f, z = sec(fin), sec(fout); x[:f] *= np.sin(np.linspace(0, np.pi / 2, f))[:, None]; x[-z:] *= np.cos(np.linspace(0, np.pi / 2, z))[:, None]; i = int(round(u * U)) - early; m = min(len(x), len(out) - i); out[i:i + m] += x[:m] * db(g)
def ring(out, u, bar, g=0.0, back=.55, secs=3.2):
    """What the hall says after everybody has stopped: the last half second before this bar, heard only as the room gives it back."""
    x = X[at(bar) - sec(back):at(bar)].copy(); x[-sec(.02):] *= np.linspace(1, 0, sec(.02))[:, None]; y = np.vstack([x, np.zeros((sec(secs), 2))]); R = hall(3.6, .004, 4200, 11, 6, 1.3); w = np.column_stack([sg.oaconvolve(y[:, c], R[:, c])[:len(y)] for c in (0, 1)])[sec(back):]; w *= np.exp(-np.arange(len(w)) / SR / 1.1)[:, None]; i = int(round(u * U)); m = min(len(w), len(out) - i); out[i:i + m] += w[:m] * db(g)
def blow(out, u, when, secs, g=0.0, z=.8):
    """One of its great blows, alone."""
    a = int(when * SR); x = X[a:a + sec(secs)].copy(); x[:sec(.002)] *= np.linspace(0, 1, sec(.002))[:, None]; x[-sec(z):] *= np.linspace(1, 0, sec(z))[:, None] ** 1.5; i = int(round(u * U)); m = min(len(x), len(out) - i); out[i:i + m] += x[:m] * db(g)
