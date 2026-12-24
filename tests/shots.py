"""Pictures of the shop at phone and laptop size, and the layout faults a picture can hide."""
import asyncio, functools, http.server, sys, threading
from pathlib import Path
from playwright.async_api import async_playwright
sys.path.insert(0, str(Path(__file__).resolve().parent)); from pack import H, ROOT
OUT = ROOT / "out" / "shots"; OUT.mkdir(parents=True, exist_ok=True)
async def main(paths):
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8793), functools.partial(H, directory=str(ROOT / "site"))); threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome")
        for path in paths:
            for name, w, h in (("wide", 1440, 900), ("phone", 390, 844), ("small", 360, 740)):
                pg = await b.new_page(viewport=dict(width=w, height=h), device_scale_factor=1); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
                await pg.goto(f"http://127.0.0.1:8793/{path}"); await pg.wait_for_load_state("networkidle"); slug = (path.replace("/index.html", "").replace("/", "_") or "home").replace("index.html", "home")
                await pg.screenshot(path=OUT / f"{slug}-{name}.png")
                over = await pg.evaluate("""()=>{const W=document.documentElement.clientWidth,o=[];for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1))o.push(e.tagName+'.'+e.className);if(e.scrollWidth>e.clientWidth+2&&e.clientWidth&&getComputedStyle(e).display!=='inline')o.push((getComputedStyle(e).overflow!=='visible'?'cut ':'spills ')+e.tagName+'.'+e.className)}return [...new Set(o)].slice(0,8)}""")
                await pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}scrollTo(0,0)}"); await pg.wait_for_load_state("networkidle"); await pg.screenshot(path=OUT / f"{slug}-{name}-full.png", full_page=True)
                print(path, name, "overflow:", over, "errors:", errs[:3]); await pg.close()
        await b.close()
    srv.shutdown()
asyncio.run(main(sys.argv[1:] or ["index.html", "zh/index.html"]))
