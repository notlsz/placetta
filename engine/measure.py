"""How wide each headline is, in ems of the page's own font: [its longest line, and its longest line when the last one may break in two]. The page sets the
largest size that fits: every line whole on a laptop, the last one in two on a phone.
  python3 engine/words.py && python3 engine/measure.py     -> engine/em.json   (again whenever a headline changes)"""
import asyncio, functools, http.server, json, threading
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parent.parent; W = json.loads((ROOT / "out/words.json").read_text())
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8797), functools.partial(H, directory=str(ROOT / "site"))); threading.Thread(target=srv.serve_forever, daemon=True).start(); out = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome")
        for i, c in enumerate(W["CODES"]):
            pg = await b.new_page(); await pg.goto(f"http://127.0.0.1:8797/{W['DIRS'][i]}index.html"); await pg.wait_for_load_state("networkidle")
            jobs = {f"{t[0]}/{c}": [x.replace("{}", "88") for x in W["F"]["h1"][i][1].split("|")] + [t[5][i]] for t in W["TRADES"]}
            out |= await pg.evaluate("""async jobs => { const h = document.querySelector('.say h1'), r = {}, e = document.createElement('span'); e.style.cssText = 'position:absolute;white-space:nowrap;font-size:100px'; h.append(e); const all = Object.values(jobs).flat().join(''); e.textContent = all; await document.fonts.load('900 100px "Big Shoulders Display"', all); await document.fonts.load('900 100px "Noto Black"', all).catch(() => {}); await document.fonts.ready;
                const w = t => { e.textContent = t.trim(); return e.getBoundingClientRect().width / 100; }; for (const [k, l] of Object.entries(jobs)) { const last = l.at(-1), cuts = [...last.matchAll(/\\s|(?<=，)/g)].map(m => m.index).filter(i => i > 0), two = Math.min(w(last), ...cuts.map(i => Math.max(w(last.slice(0, i)), w(last.slice(i))))); r[k] = [Math.max(...l.map(w)), Math.max(...l.slice(0, -1).map(w), two)].map(x => +(x * 1.012).toFixed(2)); } return r; }""", jobs); await pg.close()
        await b.close()
    srv.shutdown(); (ROOT / "engine/em.json").write_text(json.dumps(out, indent=0)); print(len(out), "headlines, from", min(out.values()), "to", max(out.values()), "ems")
asyncio.run(main())
