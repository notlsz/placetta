"""Turns the lists and the official files into what the shop reads: site/data.json and one small picture of each sign.
  python3 engine/build.py
"""
import json, sys
from pathlib import Path
import numpy as np, pymupdf, opencc
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from signs import SIGNS
from places import PLACES
from titles import T, CITY
from seals import cover, cover_big, whole, SEEN
ROOT = Path(__file__).resolve().parent.parent; SITE = ROOT / "site"; TH = SITE / "thumb"; TW = opencc.OpenCC("s2twp")
LIB = json.loads((ROOT / "official/library.json").read_text()); OWN = json.loads((SITE / "own/own.json").read_text())
# The state's Information and Assistance offices, dir.ca.gov/dwc/IandA.html, read December 23, 2026: the injury notice asks for the nearest.
DWC = {k: v for v, ks in {
 "455 Golden Gate Ave, 2nd Floor, San Francisco": "san-francisco daly-city south-san-francisco burlingame san-mateo san-mateo-county foster-city half-moon-bay belmont san-carlos",
 "1515 Clay St, 6th Floor, Oakland": "oakland alameda berkeley emeryville el-cerrito richmond hayward",
 "224 Airport Parkway, Suite 600, San Jose": "san-jose santa-clara sunnyvale cupertino mountain-view palo-alto los-altos milpitas east-palo-alto menlo-park redwood-city fremont",
 "50 D St, Room 420, Santa Rosa": "santa-rosa petaluma sonoma novato", "320 W 4th St, 9th Floor, Los Angeles": "los-angeles la-county pasadena west-hollywood",
 "4720 Lincoln Blvd, 2nd Floor, Marina del Rey": "santa-monica malibu", "7575 Metropolitan Dr, Suite 202, San Diego": "san-diego"}.items() for k in ks.split()}
def names(i, *city):
    e, z, h, s = T[i]; h = h or TW.convert(z)
    return [e, z, h, s] if not city else [e.format(city[0]), z.format(city[1]), h.format(city[2]), s.format(city[0])]
def paper(sizes):
    w, h = max((b, a) if r in (90, 270) else (a, b) for a, b, r in sizes)[:2]; return "letter" if h <= 800 else "legal" if h <= 1015 else "tabloid"
ORDER = ["multi", "en", "es", "zh", "hant", "vi", "ko", "tl"]
def shape(key):
    """Each page as [width, height, size of its running text, left, top]: the part that holds ink, without the paper's empty margins, in inches and points."""
    out = []
    for p in pymupdf.open(SITE / "official" / f"{key}.pdf"):
        c = {}
        for b in p.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                for s in l["spans"]: z = round(s["size"] * 2) / 2; c[z] = c.get(z, 0) + len(s["text"].strip())
        n, acc, body = sum(c.values()), 0, 0
        for z in sorted(c):
            acc += c[z]
            if acc >= n / 2: body = z; break
        m = p.get_pixmap(dpi=72, colorspace="gray"); a = np.frombuffer(m.samples, "uint8").reshape(m.height, m.stride)[:, :m.width] < 244; ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]; W, H = p.rect.width, p.rect.height
        x0, y0, x1, y1 = (0, 0, W, H) if not len(xs) else (max(xs[0] - 7, 0), max(ys[0] - 7, 0), min(xs[-1] + 8, W), min(ys[-1] + 8, H))
        out.append([round(float(v), 2) for v in ((x1 - x0) / 72, (y1 - y0) / 72, body if n > 40 else 9, x0 / 72, y0 / 72)])      # a page that is one picture: about 9 points, read by eye
    for i in SKIP.get(key, []): out[i] = None
    return out
SKIP = {"city-santa-monica/en": [1], "city-santa-monica/es": [1]}          # a page about hotel workers inside the city's own file
CREW = {s["id"] for s in SIGNS if s["place"] == "crew"} | {m["id"] for p in PLACES for m in p.get("more", []) if m.get("place", "crew") == "crew"}
def files(key):
    crew = key in CREW or key.startswith("city-"); f = {k.split("/")[1]: dict(p=v["pages"], s=paper(v["sizes"]), since=v["since"], u=v["url"], **(dict(g=shape(k)) if crew else {})) for k, v in LIB["files"].items() if k.split("/")[0] == key}; return {l: f[l] for l in ORDER if l in f}
def raw(src, page):
    d = pymupdf.open(src)[page]; W, H = 264, 352
    p = d.get_pixmap(dpi=round(72 * W * 1.02 / d.rect.width) + 1); im = Image.frombytes("RGB", (p.width, p.height), p.samples)
    s = W / im.width; im = im.resize((W, round(im.height * s)), Image.LANCZOS); c = Image.new("RGB", (W, H), "white"); c.paste(im.crop((0, 0, W, H)) if im.height >= H else im, (0, 0 if im.height >= H else (H - im.height) // 2)); return c
def thumb(job, seen):
    src, page, dst, key = job; dst.parent.mkdir(parents=True, exist_ok=True); im, ok = raw(src, page), True
    if key: im, ok = cover(im, key, LIB["files"][key]["sha"], seen, src)                            # no government seal on a picture the shop sells from: engine/seals.py
    im.save(dst, "JPEG", quality=74, optimize=True, progressive=True); return None if ok else key
def cells(k, seen):
    """Every page of a crew notice as the big sheets show it: whole, without its empty margins, no seal. site/cell/<key>-<page>.webp"""
    src = SITE / "official" / f"{k}.pdf"; g = shape(k); d = pymupdf.open(src); n = 0
    for i, p in enumerate(d):
        if not g[i]: continue
        z = 264 / p.rect.width; m = p.get_pixmap(matrix=pymupdf.Matrix(z, z)); im = Image.frombytes("RGB", (m.width, m.height), m.samples).crop((0, 0, 264, m.height)); clean, ok = cover(im, k, LIB["files"][k]["sha"], seen, src, i)
        big = p.get_pixmap(matrix=pymupdf.Matrix(z * 1.5, z * 1.5)); fine = np.asarray(Image.frombytes("RGB", (big.width, big.height), big.samples).crop((0, 0, 396, big.height)).resize((396, round(im.height * 1.5)), Image.LANCZOS)).copy()
        a, b = np.asarray(im).astype(int), np.asarray(clean).astype(int); hid = Image.fromarray(((np.abs(a - b).max(2) > 0) * 255).astype("uint8")); box = [np.array(hid.resize(fine.shape[1::-1], Image.NEAREST)) > 0][0]; fine[box] = np.asarray(clean.resize(fine.shape[1::-1], Image.BICUBIC))[box]
        for q in (whole(k, i, im.height) if ok else []): y0, y1, x0, x1 = (int(v * 1.5) for v in (max(q[1], 0), q[3], max(q[0], 0), q[2])); fine[y0:y1, x0:x1] = np.asarray(clean.resize(fine.shape[1::-1], Image.BICUBIC))[y0:y1, x0:x1]
        w, h, _, x, y = g[i]; s = 396 / (p.rect.width / 72); c = Image.fromarray(fine).crop((round(x * s), round(y * s), round((x + w) * s), round((y + h) * s))); dst = SITE / "cell" / f"{k}-{i + 1}.webp"; dst.parent.mkdir(parents=True, exist_ok=True)
        c.resize((max(1, round(c.width * .8)), max(1, round(c.height * .8))), Image.LANCZOS).save(dst, "WEBP", quality=70, method=6); n += 1
    return n
HAND = {s["id"] for s in SIGNS if s["place"] == "hand"} | {m["id"] for p in PLACES for m in p.get("more", []) if m.get("place") == "hand"}
def pages(k, seen):
    """The notices each worker gets, page by page, the agency's own and whole: what the crew's link shows on a phone. site/page/<key>-<page>.webp
    The first page has a second copy with the agency's seal covered, <key>-0.webp: the shop shows that one when an owner tries the crew's page before paying."""
    d = pymupdf.open(SITE / "official" / f"{k}.pdf")
    for i, p in enumerate(d):
        m = p.get_pixmap(dpi=round(72 * (1150 if p.rect.width < 700 else 1400) / p.rect.width)); dst = SITE / "page" / f"{k}-{i + 1}.webp"; dst.parent.mkdir(parents=True, exist_ok=True); im = Image.frombytes("RGB", (m.width, m.height), m.samples); im.save(dst, "WEBP", quality=58, method=6)
        if not i: cover_big(im, k, LIB["files"][k]["sha"], seen, SITE / "official" / f"{k}.pdf").save(SITE / "page" / f"{k}-0.webp", "WEBP", quality=58, method=6)
    return len(d)
def main():
    signs = [dict(id=s["id"], place=s["place"], need=s["need"], agency=s["agency"], law=s["law"], page=s["page"], t=names(s["id"]), files=files(s["id"]), own=s["id"] in OWN) for s in SIGNS]
    places = []
    for p in PLACES:
        z, h = CITY[p["id"]]; f = files("city-" + p["id"]); r = LIB.get("rates", {}).get(p["id"])                  # r: a rate the daily check read after places.py was written
        places.append(dict(id=p["id"], n=[p["name"], z, h, p["name"]], rate=(r or p)["rate"], small=(r or p).get("small"), since=(r or p)["since"], **(dict(moved=r["seen"]) if r else {}), dwc=DWC[p["id"]], page=p["page"], t=names("city", p["name"], z, h), files=f,
            more=[dict(id=m["id"], place=m.get("place", "crew"), need=m["need"], agency=p["name"], law=m["law"], page=p["page"], t=names(m["id"]), files=files(m["id"]), own=False) for m in p.get("more", [])]))
    lost = [s["id"] for s in signs if not s["files"] and not s["own"]] + [m["id"] for p in places for m in p["more"] if not m["files"]]
    assert not lost, f"no file for {lost}"
    data = dict(day=LIB["day"], state="17.40", signs=signs, places=places, own=OWN)
    (SITE / "data.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
    jobs = [(SITE / "official" / f"{k}.pdf", 0, TH / f"{k}.jpg", k) for k in LIB["files"]]
    for k, o in OWN.items():
        for i, n in enumerate(o["pages"]):
            if o["strips"] is None: jobs.append((SITE / "own" / f"{k}.pdf", i, TH / k / f"{'en' if n == 'full' else n}.jpg", None))
            elif n == "full": jobs.append((SITE / "own" / f"{k}.pdf", i, TH / k / "en.jpg", None))
    fresh = "--all" not in sys.argv; jobs = [j for j in jobs if not (fresh and j[2].exists()) or j[0].stat().st_mtime > j[2].stat().st_mtime]
    seen = json.loads(SEEN.read_text()) if SEEN.exists() else {}; dim = [k for k in (thumb(j, seen) for j in jobs) if k]
    crew = [k for k in LIB["files"] if (k.split("/")[0] in CREW or k.startswith("city-")) and not k.startswith("ca-wo5")]; c = sum(cells(k, seen) for k in crew if not (fresh and (SITE / "cell" / f"{k}-1.webp").exists()) or (SITE / "official" / f"{k}.pdf").stat().st_mtime > (SITE / "cell" / f"{k}-1.webp").stat().st_mtime); print(c, "poster pages")
    n = sum(pages(k, seen) for k in LIB["files"] if k.split("/")[0] in HAND and (not (q := SITE / "page" / f"{k}-0.webp").exists() or (SITE / "official" / f"{k}.pdf").stat().st_mtime > q.stat().st_mtime)); print(n, "pages for the crew's link")
    if dim: print("new or changed, so every picture on them is covered until someone looks (engine/seals.py):", ", ".join(dim))
    print(len(signs), "signs,", len(places), "places,", sum(bool(p["files"]) for p in places), "with a file,", len(jobs), "pictures,", (SITE / "data.json").stat().st_size, "bytes of data")
if __name__ == "__main__": main()
