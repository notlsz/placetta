"""The street's colour, as a camera sees a street at night: the clip came graded in teal and orange, as every made-up picture is. The blue
   comes down by nearly half and the orange by a quarter, the lamps go nearer white, and what is dark comes up enough to be seen.
     python3 scripts/art/street/grade.py street.cube      (what sharp.py gives ffmpeg; dark.py calls it itself)"""
import numpy as np, sys
def grade(rgb):                                                                   # 0 to 1, red first
    v = np.asarray(rgb, np.float32); r, g, b = v[..., 0], v[..., 1], v[..., 2]; y = .299 * r + .587 * g + .114 * b
    warm = np.clip((r - b) * 2.2, 0, 1); cold = np.clip((b - r) * 3.2, 0, 1); o = y[..., None] + (v - y[..., None]) * (1 - .24 * warm - .46 * cold)[..., None]
    o[..., 2] += warm * y * .03; o[..., 0] -= warm * y * .03; o = np.clip(o, 0, 1); return np.clip(o + .3 * o * np.exp(-o / .10), 0, 1)
def cube(path, n=33):
    a = np.linspace(0, 1, n, dtype=np.float32); b, g, r = np.meshgrid(a, a, a, indexing="ij"); o = grade(np.stack([r, g, b], axis=-1)).reshape(-1, 3)
    open(path, "w").write(f"LUT_3D_SIZE {n}\n" + "\n".join("%.5f %.5f %.5f" % tuple(t) for t in o) + "\n")
if __name__ == "__main__": cube(sys.argv[1])
