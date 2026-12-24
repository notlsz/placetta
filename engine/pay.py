"""The picture on Stripe's page: what the money buys. site/pay/wall-<code>.jpg is the poster and the finished list, site/pay/list-<code>.jpg the proof and the finished list.
Square, on the shop's own yellow, so on Stripe's yellow page it has no edges.   python3 engine/pay.py"""
import asyncio, base64, functools, http.server, os, subprocess, sys, threading
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / "site" / "pay"; OUT.mkdir(exist_ok=True); sys.path.insert(0, str(ROOT / "engine")); from words import CODES, DIRS
CSS = """body{margin:0;overflow:hidden}*{animation:none!important;transition:none!important}.scene{position:relative;width:800px;height:800px;background:#ffc62b;overflow:hidden}.scene>.sheet1{position:absolute;box-shadow:0 34px 60px -24px rgb(60 36 0/.75)}
.scene .post1{left:64px;top:64px;width:470px;transform:rotate(-3deg)}.scene .page2{left:58px;top:120px;width:500px;height:566px;box-sizing:border-box;background:#fff;padding:44px 40px;transform:rotate(-3deg);font-size:19px;line-height:1.35}.page2 b{font:900 44px/1 var(--big);display:block}.page2 p{font-weight:750;font-size:21px;margin:12px 0 16px}.page2 ul{list-style:none;margin:0;padding:0}.page2 li{display:grid;grid-template-columns:86px 1fr;gap:12px;padding:16px 0;border-top:1px solid #d9d9d9;font-weight:560}.page2 li b{font:750 19px/1.35 var(--sans)}
.scene .phone{position:absolute;right:52px;left:auto;top:auto;bottom:0;width:318px;margin:0;transform:none;box-sizing:border-box;border-radius:50px 50px 0 0;padding:12px 12px 0;background:#000;box-shadow:0 26px 60px -18px rgb(60 36 0/.8)}.scene .scr{position:relative;left:0;top:0;transform:none;width:auto;height:442px;min-height:0;border-radius:39px 39px 0 0;overflow:hidden;background:#fff}.scene .scr .tally.done{padding:30px 20px 26px!important}.scene .scr .tally b{font-size:31px!important;white-space:nowrap}:lang(vi) .scene .scr .tally b,:lang(es) .scene .scr .tally b,:lang(ko) .scene .scr .tally b{font-size:25px!important}"""
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    subprocess.run(["node", "engine/shop.mjs"], cwd=ROOT, env={**os.environ, "PNF_GO": "../go"}, check=True, stdout=subprocess.DEVNULL)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8785), functools.partial(H, directory=str(ROOT / "site"))); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = "http://127.0.0.1:8785/"
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome"); c = await b.new_context(viewport=dict(width=1440, height=2000), device_scale_factor=1.4, reduced_motion="reduce"); pg = await c.new_page()
        await pg.goto(U + "san-francisco/index.html"); await pg.wait_for_selector("#stack.live"); await pg.wait_for_load_state("networkidle"); await pg.wait_for_timeout(800)      # the poster itself, whole and straight
        await pg.add_style_tag(content=".top,.stack .poster:not(.p0),.stage .mag,.stage .phone,.plain,.bar{display:none!important}.stage,.stack{overflow:visible!important}.stack .poster{transform:none!important;box-shadow:none!important}"); poster = base64.b64encode(await pg.locator(".stack .p0 .sheet").screenshot(type="jpeg", quality=95)).decode()
        c = await b.new_context(viewport=dict(width=800, height=800), reduced_motion="reduce")
        for i, code in enumerate(CODES):
            pg = await c.new_page(); await pg.goto(f"{U}{DIRS[i]}index.html"); await pg.wait_for_load_state("networkidle"); await pg.add_style_tag(content=CSS)
            for kind in ("wall", "list"):
                await pg.evaluate("""([kind, src]) => { window.done1 ??= document.querySelector('.done1 .scr').innerHTML; const s = document.createElement('div'); s.className = 'scene'; const rows = [['Maria', 'Español'], ['Linh', 'Tiếng Việt'], ['Wei', '简体中文'], ['Jun', '한국어']];
                  s.innerHTML = (kind === 'wall' ? `<img class="sheet1 post1" src="data:image/jpeg;base64,${src}">` : `<div class="sheet1 page2" lang="en"><b>Who got the 2027 notices</b><p>Lotus Nails</p><ul>${rows.map(([n, l]) => `<li><b>${n}</b><span>Jan 12, 2027<br>${l}</span></li>`).join('')}</ul></div>`) + `<div class="phone"><div class="scr">${done1}</div></div>`; document.body.replaceChildren(s); }""", [kind, poster])
                await pg.evaluate("Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))).then(()=>document.fonts.ready)"); await pg.wait_for_timeout(150); await pg.screenshot(path=OUT / f"{kind}-{code}.jpg", type="jpeg", quality=88)
            await pg.close()
        await b.close()
    srv.shutdown(); subprocess.run(["node", "engine/shop.mjs", "--live"], cwd=ROOT, check=True, stdout=subprocess.DEVNULL); print(len(list(OUT.glob("*.jpg"))), "pictures", round(sum(f.stat().st_size for f in OUT.glob("*.jpg")) / 1e6, 2), "MB")
if __name__ == "__main__": asyncio.run(main())
