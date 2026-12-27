# The page's sign (src/site/lit.ts) against the photographed one, on the film's own wall, letter for letter:
#   python3 scripts/art/lit/compare.py <letters.py's folder> <plate2x.png>        (pip install OpenEXR opencv-python-headless numpy)
# Adds the kinds of light up as a camera would, has the page's maker draw a sign on the same footprint, prints how far apart the two are in
# steps of 255, and writes unlit.png and lit.png: the photographed one above, the page's below.
import os, re, subprocess, sys, cv2, numpy as np, OpenEXR
src, plate = sys.argv[1:3]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../.."); FACE, BACK = 1.25, 4.4      # how strongly the lamps burn, before the sheet and at the wall
rd = lambda n: list(OpenEXR.File(f"{src}/{n}.exr").channels().values())[0].pixels[:, :, 2::-1].astype(np.float32)      # b, g, r
bare, off, idm = rd("bare"), rd("off"), rd("id"); lit = rd("face") * FACE + rd("back") * BACK; h, w = bare.shape[:2]; P = cv2.resize(cv2.imread(plate)[220:720, 480:2600], (w, h), interpolation=cv2.INTER_AREA)
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); enc = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)
def tone(x, k=.62): return np.clip(np.where(x < k, x, k + (1 - k) * (1 - np.exp(-(x - k) / (1 - k)))), 0, 1)                # straight in the dark, rolling over to white where it is bright
pl = lin(P.astype(np.float32) / 255); a = np.clip(idm.sum(2, keepdims=True), 0, 1); g = pl.mean(2); seams = np.clip(g / np.maximum(cv2.GaussianBlur(g, (0, 0), 22), 1e-4), .35, 1.5)[:, :, None]; street = np.median(g) / np.median(bare.mean(2))
def photo(on):
    x = (pl * np.clip(off / np.maximum(bare, 1e-5), 0, 1.4) + seams * lit * on) * (1 - a) + (off * street + lit * on) * a; x = cv2.GaussianBlur(x, (0, 0), .55); b = np.clip(x - .5, 0, 4)
    return (enc(tone(x + sum(cv2.GaussianBlur(b, (0, 0), s) * k for s, k in ((3, .05), (12, .035), (45, .03))))) * 255 + .5).astype(np.uint8)
np.dstack([P[:, :, ::-1], np.full((h, w), 255, np.uint8)]).tofile(src + "/plate.bin"); # the footprint as the camera saw it, turned to face us as the page's maker takes it (its TO, in dots of the picture)
to = np.array([*map(float, re.search(r"const TO = \[(.+?)\]", open(ROOT + "/src/site/lit.ts").read())[1].split(",")), 1]).reshape(3, 3); k = np.array([[1.6, 0, -240 * 1.6 - .5], [0, 1.6, -110 * 1.6 - .5], [0, 0, 1]])
cv2.warpPerspective(np.clip(rd("foot").sum(2) * 255, 0, 255).astype(np.uint8), k @ to @ np.linalg.inv(k), (w, h), flags=cv2.INTER_CUBIC).tofile(src + "/foot.bin")
js = f'''import {{ readFileSync, writeFileSync }} from "node:fs"; import {{ light, wall }} from "./src/site/lit"; const D = {src!r} + "/", w = {w}, h = {h}, dot = new Uint8ClampedArray(readFileSync(D + "plate.bin")), s = light({{ w, h, k: 1.6, cover: new Uint8ClampedArray(readFileSync(D + "foot.bin")) }}, wall(dot, w, h, 1.6)), o = new Uint8ClampedArray(w * h * 6);
for (let p = 0; p < w * h * 4; p++) if (p % 4 < 3) {{ const q = p - (p % 4) + 3, i = (p >> 2) * 6 + (p % 4), v = dot[p] + (s.off[p] - dot[p]) * s.off[q] / 255; o[i] = v; o[i + 3] = v + (s.on[p] - v) * s.on[q] / 255; }} writeFileSync(D + "page.bin", o);'''
subprocess.run(["npx", "esbuild", "--bundle", "--platform=node", "--format=esm", "--loader=ts", f"--outfile={src}/page.mjs", "--log-level=error"], input=js.encode(), cwd=ROOT, check=True); subprocess.run(["node", f"{src}/page.mjs"], check=True); page = np.fromfile(src + "/page.bin", np.uint8).reshape(h, w, 6); near = cv2.dilate((a[:, :, 0] > .5).astype(np.uint8), np.ones((90, 90))) > 0; ys, xs = np.where(near); cut = np.s_[ys.min():ys.max(), xs.min():xs.max()]
for name, on, mine in (("unlit", 0, page[:, :, 2::-1]), ("lit", 1, page[:, :, 5:2:-1])):
    real = photo(on); d = np.abs(real.astype(np.float32) - mine).mean(2)[near]; print(f"{name}: {d.mean():.1f} of 255 apart on and round the letters, 95% within {np.percentile(d, 95):.0f}"); cv2.imwrite(f"{src}/{name}.png", np.vstack([real[cut], mine[cut]]))
