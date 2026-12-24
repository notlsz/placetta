"""The pictures people see when a page is shared: site/share/<trade>-<code>.jpg (1200 x 630, one for every start page), site/share-<code>.jpg for the city pages, and tall ones
for WeChat Moments, RED and Instagram: out/kit/*.jpg (1080 x 1440). They are the page's own first screen, so they always look like the page behind the link.
  python3 engine/share.py --at https://www.placetta.com/postnofines/     the tall ones carry a code to scan, once the shop is live there
"""
import asyncio, functools, http.server, os, shutil, subprocess, sys, threading
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parent.parent; KIT = ROOT / "out" / "kit"; KIT.mkdir(parents=True, exist_ok=True); AT = sys.argv[sys.argv.index("--at") + 1] if "--at" in sys.argv else ""
sys.path.insert(0, str(ROOT / "engine")); from words import CODES, DIRS; from free import TRADES
YOURS = ["Scan and type your name", "扫码，输入您的店名", "掃碼，輸入您的店名", "Escanee y escriba el nombre de su negocio", "Quét mã rồi gõ tên quán của quý vị", "스캔하고 가게 이름을 입력하세요"]
OFF = ".tongues,.ask .box,.ask .safe,.mine,main>section:not(.hero),footer,.bar{display:none!important}body{overflow:hidden}*{animation:none!important;transition:none!important}.go .say{align-self:auto}"
WIDE = OFF + """.top{padding:36px 56px 0}.mark{font-size:36px}.hero.go{display:block;position:relative;height:566px;min-height:0;padding:118px 0 0 56px}.go .say,.go .ask{width:650px}.go .say h1{--s:min(92px,calc(640px/var(--em)))!important}:lang(ko) .go .say h1{--s:min(78px,calc(640px/var(--em)))!important}
.go .sub{font-size:25px;margin-top:20px;max-width:25em}.go .ask{margin-top:26px;display:block}.go .ask .buy{width:auto;padding:0 38px;height:72px;font-size:25px}.go .stage{position:absolute;left:640px;right:0;top:0;height:566px;min-height:0;margin:0}.go .clay.cooker{left:20px;top:36px;width:430px}.go .clay:not(.cooker){left:-34px;top:92px;width:460px}.go .lcd{font-size:25px}
.go .mini{width:264px;right:34px;bottom:0;top:auto}.go .mini .scr{min-height:0;height:350px}.go .mini .tally{padding:26px 16px 20px!important}.go .mini .tally b{font-size:27px!important;white-space:nowrap}:lang(vi) .go .mini .tally b,:lang(es) .go .mini .tally b,:lang(ko) .go .mini .tally b{font-size:22px!important}.plain{height:64px;display:flex;align-items:center;justify-content:center;padding:0 40px;font-size:14px}"""
TALL = OFF + """.ask{display:none!important}.top{padding:60px 72px 0}.mark{font-size:58px}.hero.go{height:1344px;min-height:0;padding:178px 72px 0;display:flex;flex-direction:column;gap:0}.go .say h1{--s:min(120px,calc(936px/var(--em2)))!important}.go .sub{font-size:38px;margin-top:30px;max-width:none}
.go .stage{position:absolute;left:0;right:0;bottom:96px;height:500px;min-height:0;margin:0;padding:0}.go .clay.cooker{left:150px;top:auto;bottom:6px;width:430px}.go .clay:not(.cooker){left:60px;top:auto;bottom:-14px;width:560px}.coded .go .clay.cooker{left:276px;width:410px}.coded .go .clay:not(.cooker){left:210px;width:510px}.go .lcd{font-size:25px}
.go .mini{width:372px;right:64px;top:92px;bottom:auto;align-self:start;border-radius:58px 58px 0 0;padding:13px 13px 0}.go .mini .scr{border-radius:46px 46px 0 0;min-height:0;height:900px}.go .mini .tally.done{padding:40px 26px 30px!important}.go .mini .tally b{font-size:41px!important;white-space:nowrap}:lang(vi) .go .mini .tally b,:lang(es) .go .mini .tally b,:lang(ko) .go .mini .tally b{font-size:32px!important}.scr>.tally+ul{padding:14px 16px 0!important}.scr>.tally+ul li{padding:16px 20px!important}.scr>.tally+ul b,.scr>.tally+ul span{font-size:24px!important}
.plain{height:96px;display:flex;align-items:center;justify-content:center;padding:0 60px;font-size:19px}.code{position:absolute;z-index:9;left:72px;bottom:44px;width:222px;background:#fff;border-radius:26px;padding:16px;font-weight:750;font-size:20px;line-height:1.25;text-align:center}.code svg{display:block;width:100%;margin-bottom:12px}main,body{position:relative}"""
TALLS = [("restaurants", i) for i in range(6)] + [("nail-salons", 0), ("nail-salons", 4), ("contractors", 0), ("contractors", 3), ("laundries", 5), ("boba-shops", 1), ("boba-shops", 2)]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else None
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8798), functools.partial(H, directory=str(ROOT / "site"))); threading.Thread(target=srv.serve_forever, daemon=True).start(); (ROOT / "site/share").mkdir(exist_ok=True)
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome")
        async def shot(slug, i, w, h, css, path, at=""):
            pg = await b.new_page(viewport=dict(width=w, height=h), reduced_motion="reduce"); await pg.goto(f"http://127.0.0.1:8798/{DIRS[i]}{'' if slug == 'restaurants' else slug + '/'}index.html"); await pg.add_style_tag(content=css)
            await pg.evaluate("t => { const s = document.getElementById('demo'); s.innerHTML = document.querySelector('.done1 .scr').innerHTML; const l = document.getElementById('lcd'); if (l) l.textContent = '17:59'; }", "")
            if at:
                await pg.add_script_tag(path=str(ROOT / "site/lib/qrcode.js")); await pg.evaluate("""([u, t]) => { const q = qrcode(0, 'M'); q.addData(u); q.make(); const n = q.getModuleCount(); let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
                    const e = document.createElement('div'); e.className = 'code'; e.innerHTML = `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path d="${d}"/></svg>`; e.append(t); document.querySelector('.stage').append(e); document.body.classList.add('coded'); }""", [at, YOURS[i]])
            await pg.wait_for_load_state("networkidle"); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(120); await pg.screenshot(path=path, type="jpeg", quality=84); await pg.close()
        for t in TRADES:
            for i, c in enumerate(CODES):
                if not only or f"{t[0]}-{c}" in only: await shot(t[0], i, 1200, 630, WIDE, ROOT / "site/share" / f"{t[0]}-{c}.jpg")
        for slug, i in TALLS:
            if not only or f"{slug}-{CODES[i]}" in only: await shot(slug, i, 1080, 1440, TALL, KIT / f"{slug}-{CODES[i]}.jpg", AT and f"{AT}{DIRS[i]}{'' if slug == 'restaurants' else slug + '/'}")
        await b.close()
    srv.shutdown()
    if not only:
      for c in CODES[:4]: shutil.copy(ROOT / "site/share" / f"restaurants-{c}.jpg", ROOT / "site" / f"share-{c}.jpg")            # the city pages and Stripe's receipt
if __name__ == "__main__":
    build = lambda *a: subprocess.run(["node", "engine/shop.mjs", *a], cwd=ROOT, env={**os.environ, "PNF_GO": "../go"}, check=True, stdout=subprocess.DEVNULL); build()
    try: asyncio.run(main())
    finally: build("--live")
