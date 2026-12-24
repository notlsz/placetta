"""Does anything run off the screen, in any language, for any trade or city, at any width? Is the button on the first screen? And does every page load clean?   python3 tests/fit.py"""
import asyncio, functools, http.server, os, subprocess, sys, threading
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parent.parent; SITE = ROOT / "site"; sys.path.insert(0, str(ROOT / "engine")); from free import TRADES
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
OUT = """()=>{const W=document.documentElement.clientWidth;return [...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>W+1||r.left<-1)&&!e.closest('.stage,.roomy,.pic,.desk1,dialog,.today>div:first-child')}).map(e=>e.tagName+'.'+e.className+' '+(e.textContent||'').slice(0,30)).slice(0,4).concat(document.documentElement.scrollWidth>W+1?['the page scrolls sideways '+document.documentElement.scrollWidth]:[])}"""
# the button without scrolling; the first two lines of the headline never break; no words under the pictures on a laptop
FOLD = """()=>{const b=document.querySelector('.ask .buy').getBoundingClientRect(),o=[],W=innerWidth,m=document.querySelector('.mini').getBoundingClientRect(),h=e=>Math.round(e.getBoundingClientRect().height/parseFloat(getComputedStyle(e).lineHeight));if(b.bottom>innerHeight)o.push('the button is below the first screen: '+Math.round(b.bottom));
 const n=[...document.querySelectorAll('.say .ln')].map(e=>e.getClientRects().length);if(n.slice(0,2).some(x=>x>1))o.push('the headline breaks '+n);if(n[2]>(W>900?1:2))o.push('the last line breaks '+n);if(W>900){const r=Math.max(...[...document.querySelectorAll('.say .ln,.sub,.ask .buy')].map(e=>e.getBoundingClientRect().right));if(r>m.left)o.push('words under the phone')}return o}"""
async def main():
    subprocess.run(["node", "engine/shop.mjs"], cwd=ROOT, env={**os.environ, "PNF_GO": "../go"}, check=True, stdout=subprocess.DEVNULL)      # the live pages load from the branch's own address; here everything is local
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8799), functools.partial(H, directory=str(SITE))); threading.Thread(target=srv.serve_forever, daemon=True).start(); bad, n = [], 0; U = "http://127.0.0.1:8799/"
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome")
        async def starts(jobs):
            nonlocal n
            for d, t, w, h in jobs:
                pg = await b.new_page(viewport=dict(width=w, height=h)); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None); await pg.goto(f"{U}{d}{t}index.html"); await pg.wait_for_load_state("networkidle"); r = await pg.evaluate(OUT) + await pg.evaluate(FOLD)
                await pg.fill("#name", "The Extraordinarily Long Restaurant Name of Señor Nguyễn & Sons"); await pg.fill("#staff", "1234"); await pg.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))"); r += [f"with 1234 people: {x}" for x in await pg.evaluate(OUT) + await pg.evaluate(FOLD) if "headline" not in x]; n += 2
                if r or errs: bad.append((d, t, w)); print("FAIL", (d + t) or "en", w, h, r[:4], errs[:3])
                await pg.close()
        jobs = [(d, "" if t[0] == "restaurants" else t[0] + "/", w, h) for d in ("", "zh/", "hant/", "es/", "vi/", "ko/") for t in TRADES for w, h in ([(320, 640), (360, 740), (390, 844), (768, 1024), (1024, 768), (1366, 680), (1440, 900), (1920, 1080)] if t[0] in ("restaurants", "nail-salons", "contractors") else [(360, 740), (1366, 680)])]
        await asyncio.gather(*(starts(jobs[i::3]) for i in range(3)))
        for d in ("", "zh/", "hant/", "es/"):
            for w in (320, 360, 390, 768, 1024, 1366, 1920):
                pg = await b.new_page(viewport=dict(width=w, height=844)); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
                await pg.goto(f"{U}{d}san-francisco/index.html"); await pg.wait_for_selector("#stack.live"); await pg.wait_for_load_state("networkidle"); cities = await pg.evaluate("[...document.querySelector('#city').options].map(o=>o.value)")
                await pg.fill("#name", "The Extraordinarily Long Restaurant Name of Señor Nguyễn & Sons"); r = []
                for c in cities if w in (360, 1366) else cities[:3]:
                    await pg.select_option("#city", c); await pg.evaluate("new Promise(r=>requestAnimationFrame(r))"); r += [(c, x) for x in await pg.evaluate(OUT)]; n += 1
                await pg.locator("#stack").click(); r += [("whole wall", x) for x in await pg.evaluate("()=>{const d=document.querySelector('#view');return d.scrollWidth>d.clientWidth+1?['viewer '+d.scrollWidth]:[]}")]; await pg.locator(".vtop button").click()
                await pg.goto(f"{U}{d}mountain-view/index.html"); await pg.wait_for_selector("#stack.live"); r += [("mountain-view page", x) for x in await pg.evaluate(OUT)]; n += 1
                if r or errs: bad.append((d, w, r[:3], errs[:3])); print("FAIL", d or "en", w, r[:3], errs[:3])
                await pg.close()
        await b.close()
    srv.shutdown(); print(f"{n} screens, {len(bad)} with a problem"); return bool(bad)
if __name__ == "__main__":
    try: code = asyncio.run(main())
    finally: subprocess.run(["node", "engine/shop.mjs", "--live"], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    sys.exit(code)
