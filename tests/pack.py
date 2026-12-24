"""Builds real files for several very different restaurants in a real browser, then opens each one and checks it: every notice on a poster against the agency's
own page, the code by scanning it, the small signs and hand-outs page by page.   python3 tests/pack.py [name ...]"""
import asyncio, base64, copy, json, sys, threading, http.server, functools
from pathlib import Path
import cv2, numpy as np, pymupdf
from PIL import Image, ImageFilter
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / "out" / "packs"; OUT.mkdir(parents=True, exist_ok=True); pymupdf.TOOLS.mupdf_display_errors(False)
CASES = {
 "sf-chinese": (dict(name="Golden Wok 金鑊飯店", city="san-francisco", staff=24, crew=["es", "zh"], menu=["zh"], alcohol="meal", sinks=3, doors=2, payday="Every other Friday by 5 pm, at the restaurant or by direct deposit", manager="Mei Chen", hospital="Chinese Hospital, 415-982-2400", insurer="State Compensation Insurance Fund", claims="State Fund claims", claimsPhone="888-782-8338"), 1),
 "la-bar": (dict(name="Bar Sonido", city="los-angeles", staff=30, crew=["es", "ko"], menu=["ko"], alcohol="bar", raw=True), 3),
 "san-jose": (dict(name="Phở Hương Việt", city="san-jose", staff=8, crew=["vi", "es"], menu=["vi"], alcohol="none", norestroom=True), 0),
 "alone": (dict(name="Little Counter", city="other", staff=0, crew=[], menu=[]), 0),
 "chain-berkeley": (dict(name="Big Burger", city="berkeley", staff=140, brand=900, fast=True, crew=["es", "zh", "hant", "vi", "ko", "tl"], menu=["es", "zh", "hant", "vi", "ko", "tl"], raw=True), 2),
}
PAGE = """<!doctype html><meta charset=utf-8><link rel=stylesheet href=shop.css><link rel=stylesheet href=fonts/zh.css><script src=lib/pdf-lib.min.js></script><script src=lib/qrcode.js></script><script type=module>
import {build,HOME} from './pack.js'; import {uncode,wall} from './rules.js'; const D=await(await fetch('data.json')).json(); const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
window.uncode=uncode; window.HOME=HOME; window.count=a=>wall(a,D).length; window.late=(day,ids)=>{D.day=day;for(const [id,l] of ids)(id.startsWith('city-')?D.places.find(p=>'city-'+p.id===id):D.signs.find(s=>s.id===id)).files[l].since=day};
window.go=async(a,ui,kind,size='big',since='')=>{const t=performance.now(),r=await build(kind,a,D,{ui,size,since});return{...r,bytes:0,pdf:b64(r.bytes),ms:Math.round(performance.now()-t)}};window.ready=1</script>"""
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path == "/_t.html": b = PAGE.encode(); self.send_response(200); self.send_header("Content-Type", "text/html"); self.end_headers(); self.wfile.write(b)
        else: super().do_GET()
    def guess_type(self, p): return "text/javascript" if str(p).endswith(".js") else super().guess_type(p)
SIZES = {"letter": (612, 792), "legal": (612, 1008), "tabloid": (792, 1224)}
def grey(p, dpi, clip=None): m = p.get_pixmap(dpi=dpi, colorspace=pymupdf.csGRAY, clip=clip); return np.frombuffer(m.samples, "uint8").reshape(m.height, m.stride)[:, :m.width]
soft = lambda a: np.asarray(Image.fromarray(a).filter(ImageFilter.GaussianBlur(1.6)), "float32")
def faithful(page, put):
    """The worst difference between a notice on the poster and the same page of the agency's file, in grey levels over 14-pixel blocks."""
    full, worst = grey(page, 72), (0, "")
    for p in put:
        if p.get("link"): continue
        x, y, w, h = (round(p[k] * 72) for k in "xywh"); a = full[y:y + h, x:x + w]; src = pymupdf.open(ROOT / "site/official" / f"{p['key']}.pdf")[p["i"]]; W, H_, _, l, t = p["box"]; r = src.cropbox if src.rotation == 0 else src.rect; r = src.rect
        g = np.asarray(Image.fromarray(grey(src, 144, pymupdf.Rect(l * 72, t * 72, (l + W) * 72, (t + H_) * 72))).resize((a.shape[1], a.shape[0]), Image.LANCZOS)); e = np.abs(soft(a) - soft(g)); b = np.asarray(Image.fromarray(e).resize((max(1, a.shape[1] // 14), max(1, a.shape[0] // 14)), Image.BOX)); worst = max(worst, (float(b.max()), f"{p['key']} page {p['i'] + 1}"))
    return worst
def scan(page): m = page.get_pixmap(dpi=100, clip=pymupdf.Rect(page.rect.width * .85, 0, page.rect.width, page.rect.height * .09)); a = np.frombuffer(m.samples, "uint8").reshape(m.height, m.stride)[:, :m.width * m.n].reshape(m.height, m.width, m.n)[:, :, 0].copy(); return cv2.QRCodeDetector().detectAndDecode(a)[0]
def papers(d): return [next((n for n, (W, H_) in SIZES.items() if abs(p.rect.width - W) < 4 and abs(p.rect.height - H_) < 4), f"odd {p.rect.width:.0f}x{p.rect.height:.0f}") for p in d]
async def main(only):
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8791), functools.partial(H, directory=str(ROOT / "site"))); threading.Thread(target=srv.serve_forever, daemon=True).start(); bad = 0
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome"); pg = await b.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "favicon" not in (m.location or {}).get("url", "") else None)
        await pg.goto("http://127.0.0.1:8791/_t.html"); await pg.wait_for_function("window.ready")
        async def make(name, a, ui, kind, size="big", since=""):
            r = await pg.evaluate("v=>go(...v)", [a, ui, kind, size, since]); raw = base64.b64decode(r.pop("pdf")); (OUT / f"{name}-{kind}{'' if size == 'big' else '-small'}.pdf").write_bytes(raw); d = pymupdf.open(stream=raw, filetype="pdf"); probs = []
            if len(d) != r["sheets"]: probs.append(f"{len(d)} pages, expected {r['sheets']}")
            if any(True for p in d for _ in p.widgets() or []): probs.append("form fields left open")
            if any((grey(p, 24 if kind != "posters" else 8) < 200).mean() < .002 for p in d): probs.append("a blank page")
            return r, d, probs, len(raw) / 1e6
        def say(name, what, d, mb, r, probs, more=""): nonlocal bad; bad += len(probs); print(f"{name:15} {what:9} {len(d):3} pages {mb:5.1f} MB {r['ms'] / 1000:4.1f} s {more}", "PROBLEMS " + "; ".join(probs[:6]) if probs else "ok", flush=True)
        for name, (a, ui) in CASES.items():
            if only and name not in only: continue
            for size in ("big", "small") if a["staff"] else ():
                r, d, probs, mb = await make(name, a, ui, "posters", size); want = (36, 48) if size == "big" else (24, 36); worst = (0, "")
                for p, big in zip(d, r["big"]):
                    if (round(p.rect.width / 72, 1), round(p.rect.height / 72, 1)) != want: probs.append("not the size it says")
                    worst = max(worst, faithful(p, big["put"])); text = scan(p); back = await pg.evaluate("t=>t.startsWith(HOME+'ok/#')?uncode(t.slice((HOME+'ok/#').length)):null", text)
                    if not back or back["a"]["name"] != a["name"] or back["a"]["city"] != a["city"]: probs.append(f"the code doesn't open this restaurant: {text[:80]}")
                if worst[0] > 48: probs.append(f"{worst[1]} differs from the agency's page by {worst[0]:.0f}")
                say(name, f"posters {want[0]}", d, mb, r, probs, f"smallest text {min(x['pt'] for x in r['big']):.1f} pt, furthest from the original {worst[0]:.0f} of 255,")
            for kind in ("signs", "hand"):
                if kind == "hand" and not a["staff"]: continue
                r, d, probs, mb = await make(name, a, ui, kind); q = papers(d); text = " ".join(p.get_text() for p in d)
                if any(x.startswith("odd") for x in q): probs.append("odd paper: " + ",".join(sorted({x for x in q if x.startswith("odd")})))
                for o in r["order"]:
                    if q[o["no"] - 1] != o["paper"]: probs.append(f"page {o['no']} should be {o['paper']} ({o['id']}), is {q[o['no'] - 1]}")
                if kind == "signs" and sum(o["id"] == "wash" for o in r["order"]) != a.get("sinks", 2): probs.append("not one wash sign per sink")
                say(name, kind, d, mb, r, probs)
        if not only or "july" in only:                                       # a summer day when three notices change: only those come out, at the size of their place on the poster
            await pg.evaluate("late('2027-07-01', [['city-san-francisco','multi'],['ca-psl','es'],['rights','es'],['ca-payday','en']])"); a = CASES["sf-chinese"][0]; r, d, probs, mb = await make("july", a, 0, "new", "big", "2026-12-24"); text = " ".join(p.get_text() for p in d); q = papers(d)
            if not ("Minimum Wage Ordinance" in text and "HORAS DE ENFERMEDAD" in text and "Payday Notice" not in text and "PAYDAY NOTICE" not in text): probs.append("not the notices that changed")
            if q[:3].count("letter") + q[:3].count("legal") + q[:3].count("tabloid") != 3 or len(d) > 14: probs.append(f"{len(d)} pages on {q}")
            say("july", "new", d, mb, r, probs)
        if errs: bad += 1; print("errors on the page:", errs[:5])
        await b.close()
    srv.shutdown(); print("all files ok" if not bad else f"{bad} problems"); return 1 if bad else 0
if __name__ == "__main__": sys.exit(asyncio.run(main(sys.argv[1:])))
