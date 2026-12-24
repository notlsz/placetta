"""python3 making/check.py game.html "Dad" [folder for the pictures]
Plays a finished game the way the play page does: in a frame that can't reach anything, under a 70-pixel bar, at six sizes, in Chrome and in Safari's engine.
Busy fingers on five of them and nobody on the sixth, then once more from the end. Prints what is wrong and leaves pictures to look at. Takes about four minutes."""
import asyncio, http.server, os, random, re, sys, threading, time
from playwright.async_api import async_playwright
SRC, NAME = sys.argv[1], sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else "checks"; os.makedirs(OUT, exist_ok=True); HTML = open(SRC, encoding="utf8").read(); BAD = []
CHROME = next((p for p in ("/usr/bin/google-chrome", "/usr/bin/chromium") if os.path.exists(p)), None)
def no(s): BAD.append(s); print("NO  ", s, flush=True)
def ok(s): print("ok  ", s, flush=True)
def look(s): print("look", s, flush=True)
HOST = '<!DOCTYPE html><style>html,body{margin:0}body{display:grid;grid-template-rows:70px minmax(0,1fr);height:100vh;overflow:hidden;font:700 16px sans-serif;background:#ffd24d}p{margin:0;padding:24px}iframe{width:100%;height:100%;border:0;display:block;background:#fff}</style><p>The bar above the game</p><iframe id="f" sandbox="allow-scripts allow-popups allow-forms allow-modals allow-downloads"></iframe><script>window.heard=[];addEventListener("message",e=>{if(e.data&&e.data.game)heard.push([performance.now()/1000,e.data.game])});window.tell=m=>document.getElementById("f").contentWindow.postMessage({game:m},"*")</script>'
class Page(http.server.BaseHTTPRequestHandler):   # Chrome falls over when the frame sits in an empty tab, so the bar and the frame come from here
    def do_GET(self): self.send_response(200 if self.path == "/" else 404); self.send_header("Content-Type", "text/html; charset=utf-8"); self.end_headers(); self.path == "/" and self.wfile.write(HOST.encode())
    def log_message(self, *a): pass
SERVER = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Page); HERE = f"http://127.0.0.1:{SERVER.server_port}/"; threading.Thread(target=SERVER.serve_forever, daemon=True).start()
FIT = """() => { const out = [], W = innerWidth, H = innerHeight, seen = e => { for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === "none" || s.visibility === "hidden" || +s.opacity < .05) return false; } return true; };
  const d = document.documentElement; if (d.scrollWidth > W + 1) out.push(`scrolls sideways: ${d.scrollWidth} in ${W}`); if (d.scrollHeight > H + 1 && getComputedStyle(d).overflowY !== "hidden" && getComputedStyle(document.body).overflowY !== "hidden") out.push(`scrolls down: ${d.scrollHeight} in ${H}`);
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; n = walk.nextNode();) { const t = n.data.trim(), e = n.parentElement; if (!t || !e || /^(SCRIPT|STYLE)$/.test(e.tagName) || e.closest("svg") || !seen(e)) continue; const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (!b.width) continue; if (b.right < 0 || b.left > W || b.bottom < 0 || b.top > H) continue;
    if (b.left < -1 || b.right > W + 1 || b.top + b.height * .2 < -1 || b.bottom - b.height * .2 > H + 1) out.push(`words cut off by the edge: "${t.slice(0, 40)}"`); if (parseFloat(getComputedStyle(e).fontSize) < 13.5) out.push(`small words (${getComputedStyle(e).fontSize}): "${t.slice(0, 40)}"`); }
  for (const e of document.querySelectorAll("button,a[href],input")) { if (!seen(e)) continue; const b = e.getBoundingClientRect(); if (b.width && b.height && (b.height < 40 || b.width < 40)) out.push(`hard to tap (${b.width | 0} by ${b.height | 0}): "${(e.innerText || e.ariaLabel || e.id || e.tagName).slice(0, 30)}"`); }
  return [...new Set(out)]; }"""
def reading():
    kb = len(HTML.encode()) / 1024; (ok if kb < 1500 else no)(f"{kb:.0f} KB")
    for want, why in ((r"<!doctype html>", "a doctype"), (r'<meta[^>]+name="viewport"', "a viewport line"), (r"<title>[^<]+</title>", "a title"), (r"<html[^>]+lang=", "its language on <html>")): re.search(want, HTML, re.I) or no("missing: " + why)
    NAME in HTML or no(f'the name "{NAME}" is nowhere in it')
    for bad, why in ((r"""(?:src|href)\s*=\s*["']https?://(?!(?:cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)/)""", "loads something from the web"), (r"@import|url\(\s*['\"]?https?:", "loads a font or picture from the web"), (r"\bfetch\(|XMLHttpRequest|WebSocket|sendBeacon", "talks to the internet"), (r"localStorage|sessionStorage|indexedDB|document\.cookie", "uses storage, which throws in the frame"), (r"\balert\(|\bprompt\(|\bconfirm\(", "opens a browser pop-up")): re.search(bad, HTML) and no(why)
    text = re.sub(r"data:[a-z/+0-9-]+;base64,[A-Za-z0-9+/=]+", "", HTML); n = len(re.findall("[\u2014\u00b7\u2022]", text)); n and look(f"{n} em dashes, middle dots or bullets in the file. None may be in words people read")
async def view(b, kind, w, h, touch, idle, press):
    tag = f"{kind} {w}x{h}{' (nobody touches it)' if idle else ''}"; file = f"{OUT}/{kind}-{w}x{h}{'-idle' if idle else ''}"; c = await b.new_context(viewport={"width": w, "height": h}, has_touch=touch, device_scale_factor=2 if kind == "safari" else 1); g = await c.new_page(); errs = []
    g.on("pageerror", lambda e: errs.append("error: " + str(e)[:160])); g.on("console", lambda m: errs.append("console: " + m.text[:160]) if m.type == "error" and "404" not in m.text else None); g.on("request", lambda r: errs.append("asked for " + r.url[:90]) if r.url.startswith("http") and not r.url.startswith(HERE) and not re.match(r"https://(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)/", r.url) else None)
    await g.goto(HERE); await g.evaluate("h => { document.getElementById('f').srcdoc = h; }", HTML)
    async def heard(what, s, skip=0):
        end = time.time() + s
        while time.time() < end:
            m = [x for x in await g.evaluate("heard") if what in x[1]]
            if len(m) > skip: return m[skip]
            await g.wait_for_timeout(120)
        return None
    async def shot(n): await g.screenshot(path=f"{file}-{n}.png")
    async def fits(when):
        for x in await g.frames[1].evaluate(FIT): no(f"{tag}, {when}: {x}")
    await heard("ready", 5) or no(f"{tag}: never said ready"); await g.wait_for_timeout(1200); await shot("1-start"); await fits("before the start")
    t0 = None
    if press:   # a button, the way a person starts it: the biggest first
        how = "no button on the start screen"
        for x, y in await g.frames[1].evaluate("() => [...document.querySelectorAll('button')].map(e => [e.getBoundingClientRect(), e]).filter(([r, e]) => r.width * r.height > 0 && e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))).sort((a, b) => b[0].width * b[0].height - a[0].width * a[0].height).map(([r]) => [r.x + r.width / 2, r.y + r.height / 2])") or [[w / 2, (h - 70) / 2]]:
            await (g.touchscreen.tap(x, y + 70) if touch else g.mouse.click(x, y + 70)); t0 = await heard("started", 1.5)
            if t0: break
    else: await g.evaluate("tell({go:true})"); how = "not even the page's own go"; t0 = await heard("started", 3)
    if not t0: no(f"{tag}: {how} starts it"); await shot("stuck"); await c.close(); return
    end, shots, score = time.time() + 170, [(4, "2-early"), (18, "3-middle"), (38, "4-late")], None; began = time.time()
    while time.time() < end and not score:
        if not idle:
            x, y = random.uniform(.08, .92) * w, 70 + random.uniform(.12, .94) * (h - 70)
            if random.random() < .3: await g.mouse.move(x, y); await g.mouse.down(); await g.mouse.move(random.uniform(.08, .92) * w, 70 + random.uniform(.2, .9) * (h - 70), steps=5); await g.mouse.up()
            else: await (g.touchscreen.tap(x, y) if touch else g.mouse.click(x, y))
        await g.wait_for_timeout(random.randint(120, 420))
        if shots and time.time() - began > shots[0][0]: n = shots.pop(0)[1]; await shot(n); n == "3-middle" and await fits("while playing")
        score = next((x for x in await g.evaluate("heard") if "score" in x[1] and x[0] > t0[0]), None)
    if not score: no(f"{tag}: it never ended")
    else:
        s, v = score[0] - t0[0], score[1]["score"]; isinstance(v, (int, float)) or no(f"{tag}: the score isn't a number: {v!r}"); (ok if 25 <= s <= 100 else no)(f"{tag}: ends after {s:.0f} seconds with {v}"); await g.wait_for_timeout(2500); await shot("5-end"); await fits("at the end"); n = len([x for x in await g.evaluate("heard") if "started" in x[1]]); await g.evaluate("tell({go:true})"); await heard("started", 3, n) or no(f"{tag}: can't be played again")
        await g.wait_for_timeout(1500); await shot("6-again")
    for e in dict.fromkeys(errs): no(f"{tag}: {e}")
    await c.close()
async def main():
    reading()
    async with async_playwright() as p:
        ch = await p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
        try: wk = await p.webkit.launch()
        except Exception: wk = ch; look("Safari's engine isn't installed (python3 -m playwright install webkit), so Chrome played those two as well")
        for part in (((ch, "chrome", 390, 844, True, False, True), (wk, "safari", 375, 667, True, True, False)), ((wk, "safari", 390, 844, True, False, True), (ch, "chrome", 1280, 800, False, False, True)), ((ch, "chrome", 768, 1024, True, False, False), (ch, "chrome", 844, 390, True, False, False))): await asyncio.gather(*(view(*v) for v in part))
        await ch.close()
        if wk is not ch: await wk.close()
    print(f"\n{len(BAD)} things to fix. Pictures in {OUT}/: look at every one." if BAD else f"\nNothing broken. Now look at every picture in {OUT}/: a script can't see whether it's any good.")
asyncio.run(main()); sys.exit(1 if BAD else 0)
