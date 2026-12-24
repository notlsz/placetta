"""Covers government seals and logos on the small pictures the shop sells from. The buyer's own file is never touched: it holds the agencies' pages as they are.

Why: California Business and Professions Code 17533.6(a) bars a private company from selling with a government seal or emblem that could suggest approval.
Boxes are in pixels of the 264 x 352 picture, one list for each poster family, read off the pictures on December 23, 2026.
The boxes serve the very files that were checked that day. When an agency changes a file or adds one, every picture and every curved drawing on its first page is
covered instead, which hides all of today's seals too (tests/seals.py). To give new files their own boxes: look at them, add boxes, run  python3 engine/seals.py --checked
"""
import json, sys
from pathlib import Path
import numpy as np, pymupdf
from PIL import Image, ImageFilter
ROOT = Path(__file__).resolve().parent.parent; SEEN = ROOT / "engine" / "seals.json"
BOX = {
 "berkeley-hours": [(10, 10, 44, 44)], "ca-chem": [(220, 22, 252, 46), (12, 302, 86, 342)], "ca-emergency": [(18, 303, 68, 328)], "ca-ff": [(218, 2, 260, 44)],
 "ca-injury": [(226, 7, 253, 34)], "ca-mw": [(216, 2, 260, 44)], "ca-safety": [(214, 4, 260, 29)], "ca-wo5": [(104, 70, 160, 126)], "city-alameda": [(14, 8, 54, 50)],
 "city-berkeley": [(10, 11, 48, 50)], "city-burlingame": [(14, 9, 60, 49, 150, 4)], "city-cupertino": [(16, 20, 66, 70)], "city-daly-city": [(31, 9, 77, 53)],
 "city-east-palo-alto": [(12, 14, 52, 55)], "city-el-cerrito": [(12, 271, 100, 318)], "city-emeryville": [(30, 30, 62, 62)], "city-foster-city": [(12, 8, 60, 55, 150, 4), (14, 55, 60, 57, 66, 57)],
 "city-half-moon-bay": [(12, 8, 69, 49, 150, 4)], "city-hayward": [(194, 248, 248, 302)], "city-la-county": [(114, 33, 152, 71)], "city-los-angeles": [(11, 15, 50, 53), (206, 15, 252, 50)],
 "city-malibu": [], "city-menlo-park": [(14, 8, 60, 49, 150, 4)], "city-milpitas": [(24, 22, 62, 62)], "city-oakland": [(206, 4, 264, 58)], "city-palo-alto": [(6, 306, 116, 339)],
 "city-pasadena": [(102, 274, 158, 329)], "city-richmond": [(10, 16, 66, 49), (204, 15, 247, 59)], "city-san-carlos": [(23, 24, 68, 67)], "city-san-diego": [(10, 2, 52, 42)],
 "city-san-francisco": [(8, 2, 48, 42)], "city-san-mateo-county": [(15, 9, 59, 49, 150, 4)], "city-san-mateo": [(13, 8, 58, 49, 150, 4)], "city-santa-monica": [(18, 302, 42, 330)],
 "city-sonoma": [(10, 15, 46, 52)], "city-south-san-francisco": [(3, 13, 59, 72)], "crd-leave": [(176, 10, 252, 47)], "crd-preg": [(178, 10, 254, 48)], "crd-trans": [(176, 10, 252, 48)],
 "crd-work": [(146, 10, 254, 54)], "edd": [(178, 58, 264, 100)], "emeryville-hours": [(84, 8, 178, 31, 20, 12)], "emeryville-service": [(4, 18, 44, 60)], "harass": [(150, 10, 258, 54)],
 "la-chance": [(110, 22, 154, 66)], "la-county-chance": [(3, 4, 52, 48), (194, 319, 262, 350, 120, 344)], "rights": [(14, 4, 96, 52)], "san-diego-sick": [(80, 304, 180, 344)],
 "sf-chain": [(8, 10, 50, 51)], "sf-chance": [(6, 2, 56, 48)], "sf-emergency": [(5, 6, 50, 48)], "sf-family": [(4, 2, 54, 50)], "sf-health": [(2, 0, 54, 46)], "sf-military": [(3, 0, 55, 50)],
 "sf-parent": [(8, 0, 56, 46)], "sf-parity": [(6, 1, 52, 46)], "sf-sick": [(5, 1, 55, 48)], "survivor": [(181, 34, 262, 74)], "us-eeoc": [(10, 14, 58, 60)], "us-fmla": [(150, 326, 190, 352)],
 "us-userra": [(5, 6, 259, 40, 9, 46), (4, 309, 260, 339, 100, 306)]}
ONLY = {
 "city-alameda/es": [(12, 17, 54, 58)], "city-cupertino/hant": [(28, 26, 74, 78)], "city-emeryville/es": [(12, 43, 43, 71)], "city-emeryville/zh": [(17, 18, 55, 58)],
 "city-hayward/es": [(176, 244, 222, 295)], "city-hayward/zh": [(193, 246, 244, 296)], "city-milpitas/es": [(14, 31, 52, 73)], "city-milpitas/ko": [(24, 33, 63, 76)],
 "city-milpitas/tl": [(11, 28, 54, 74)], "city-milpitas/vi": [(20, 30, 51, 70)], "city-milpitas/zh": [(28, 28, 70, 74)], "city-san-carlos/es": [(22, 37, 67, 86)],
 "city-richmond/es": [(10, 10, 66, 43), (208, 9, 250, 50)], "city-south-san-francisco/tl": [(4, 12, 58, 63)], "us-fmla/es": []}  # "family/language": boxes, where one language is laid out differently
# The big sheets show whole pages, so their lower ends and their second pages count too. Same pixels (264 wide), measured from the top of the page.
LOW = {"city-burlingame": [(155, 378, 247, 413)], "city-foster-city": [(165, 386, 247, 419)], "city-half-moon-bay": [(156, 387, 247, 423)], "city-menlo-park": [(161, 378, 247, 412)], "city-san-mateo-county": [(160, 377, 247, 412)],
 "city-san-mateo": [(169, 393, 252, 420)], "city-la-county": [(93, 381, 170, 423)], "city-malibu": [(14, 379, 42, 406), (128, 379, 158, 406)], "us-lie": [(15, 371, 80, 401)], "us-mw": [(15, 371, 81, 401)], "us-fmla": [(151, 328, 187, 364)], "us-fmla/es": [(11, 364, 45, 396)]}
NEXT = {"city-oakland": [(206, 0, 264, 52), (8, 314, 60, 341)], "city-palo-alto": [(6, 302, 112, 336), (154, 52, 256, 150)], "city-malibu": [], "city-east-palo-alto": [(10, 11, 50, 50)], "city-santa-monica": [(16, 296, 44, 325)],
 "crd-work": [(176, 9, 254, 49)], "ca-injury": [(224, 11, 254, 37)], "us-eeoc": [], "sf-chain": [], "ca-psl": []}
def whole(key, page, h):
    """Boxes for a whole page, h pixels tall at 264 wide."""
    f = key.split("/")[0]; up = (352 - h) // 2 if h < 352 else 0; first = [(b[0], b[1] - up, b[2], b[3] - up, *((b[4], b[5] - up) if len(b) > 4 else ())) for b in boxes(key)]
    return (first if page == 0 else NEXT[f] if f in NEXT else first) + LOW.get(key, LOW.get(f, []))
def boxes(key): return ONLY.get(key, BOX.get(key.split("/")[0], []))
def art(src, page=0, tall=352):
    """([small pictures and drawings], [large ones]) on a page, in pixels of the 264 x 352 picture, or of the whole page when its height is given."""
    p = pymupdf.open(src)[page]; r = p.rect; s = 264 / r.width; top = 0 if r.height * s >= tall else (tall - round(r.height * s)) // 2; small, large = [], []
    def put(b):
        b = pymupdf.Rect(b) * p.rotation_matrix; b.normalize(); b &= r
        if b.is_empty or min(b.width, b.height) * s < 7: return
        q = max(int(b.x0 * s) - 2, 0), max(int(b.y0 * s) + top - 2, 0), min(int(b.x1 * s) + 3, 264), min(int(b.y1 * s) + top + 3, tall)
        if q[2] > q[0] and q[3] > q[1]: (large if q[2] - q[0] > 132 or q[3] - q[1] > 148 else small).append(q)
    for i in p.get_image_info(): put(i["bbox"])
    n = lambda d: len(d["items"]) if len(d["items"]) >= 30 else sum(i[0] == "c" for i in d["items"])   # curves, or one shape made of many short lines
    bent = [d for d in p.get_drawings() if n(d)]
    for c in p.cluster_drawings(drawings=bent, x_tolerance=2, y_tolerance=2) if bent else []:
        if sum(n(d) for d in bent if c.contains(d["rect"])) >= 16: put(c)
    return small, large
def fill(a, x0, y0, x1, y1, sx=None, sy=None):
    """The colour found at (sx, sy) if given, one flat colour where the box sits on one colour, otherwise a soft blend from its edges."""
    if sx is not None: a[y0:y1, x0:x1] = np.median(a[sy - 1:sy + 2, sx - 1:sx + 2].reshape(-1, 3), 0); return
    H, W = a.shape[:2]; x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, W), min(y1, H)
    side = [a[y, x0:x1] for y in (y0 - 1, y1) if 0 <= y < H] + [a[y0:y1, x] for x in (x0 - 1, x1) if 0 <= x < W]; e = np.concatenate(side); m = np.median(e, 0)
    if (np.abs(e - m).max(1) < 26).mean() > .62: a[y0:y1, x0:x1] = m; return
    h, w = y1 - y0, x1 - x0; g = np.zeros((h + 2, w + 2, 3)); g[1:-1, 1:-1] = m; soft = lambda v: np.stack([np.convolve(np.pad(v[:, c], 4, "edge"), np.ones(9) / 9, "valid") for c in range(3)], 1)
    top, bot = (a[y0 - 1, x0:x1] if y0 else None), (a[y1, x0:x1] if y1 < H else None); lef, rig = (a[y0:y1, x0 - 1] if x0 else None), (a[y0:y1, x1] if x1 < W else None)
    pick = lambda v, o: soft(v if v is not None else o if o is not None else np.repeat(m[None], h if v is lef or v is rig else w, 0))
    g[0, 1:-1], g[-1, 1:-1], g[1:-1, 0], g[1:-1, -1] = pick(top, bot), pick(bot, top), pick(lef, rig), pick(rig, lef)
    for _ in range(500): g[1:-1, 1:-1] = (g[:-2, 1:-1] + g[2:, 1:-1] + g[1:-1, :-2] + g[1:-1, 2:]) / 4
    a[y0:y1, x0:x1] = g[1:-1, 1:-1]
def cover(im, key, sha, seen, src, page=None):
    """The picture without a seal, and True if it is the very page that was checked. `page`: im is that whole page, not the shop's 264 x 352 cut of the first."""
    known = seen.get(key) == sha; a = np.asarray(im, float).copy()
    if known:
        for b in boxes(key) if page is None else whole(key, page, im.height): fill(a, *b)
    else:
        small, large = art(src) if page is None else art(src, page, im.height); dim = np.asarray(im.filter(ImageFilter.GaussianBlur(9)), float)
        for x0, y0, x1, y1 in large: a[y0:y1, x0:x1] = dim[y0:y1, x0:x1]
        for b in small: fill(a, *b)
    return Image.fromarray(a.clip(0, 255).astype("uint8")), known
def cover_big(im, key, sha, seen, src):
    """The same for a first page at reading size: the boxes grow with the picture."""
    z = im.width / 264; tall = round(im.height / z); up = lambda b: tuple(round(v * z) for v in b); a = np.asarray(im, float).copy()
    if key.startswith("rights/"):                                          # the state's name runs beside its seal here, so the picture starts below both, at the notice's own yellow title
        r = a[:, round(a.shape[1] * .03)]; y = next((i for i in range(round(len(r) * .1), round(len(r) * .4)) if r[i][0] > 225 and 165 < r[i][1] < 235 and r[i][2] < 90), 0)
        if y: return Image.fromarray(a[y:].clip(0, 255).astype("uint8"))
    if seen.get(key) == sha:
        for b in whole(key, 0, tall): fill(a, *up(b))
    else:
        small, large = art(src, 0, tall); dim = np.asarray(im.filter(ImageFilter.GaussianBlur(9 * z)), float)
        for x0, y0, x1, y1 in map(up, large): a[y0:y1, x0:x1] = dim[y0:y1, x0:x1]
        for b in small: fill(a, *up(b))
    return Image.fromarray(a.clip(0, 255).astype("uint8"))
if __name__ == "__main__" and "--checked" in sys.argv:
    from build import LIB
    SEEN.write_text(json.dumps({k: v["sha"] for k, v in sorted(LIB["files"].items())}, indent=0)); print("marked", len(LIB["files"]), "pictures as checked")
