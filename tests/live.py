"""The finished pages exactly as they go out, before they go out: www.placetta.com/postnofines/ passes through to the branch's address, everything a page loads comes from
that address with its real security headers, and the checkout answers from Supabase's. All three are played by this machine. Then one free start, three taps, $49 kept, every
file downloaded, a nail salon's $29, a city page, a scanned poster.   python3 tests/live.py"""
import asyncio, json, mimetypes, os, re, subprocess, sys, urllib.request
from pathlib import Path
import pymupdf; pymupdf.TOOLS.mupdf_display_errors(False)
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parent.parent; SITE = ROOT / "site"; OUT = ROOT / "out" / "live"; OUT.mkdir(parents=True, exist_ok=True); PORT = 8795; LOCAL = f"http://127.0.0.1:{PORT}/"; HOME = "https://www.placetta.com/postnofines/"; FILES = "https://post-no-fines.placetta.pages.dev/"; TILL = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/post-no-fines"
mimetypes.add_type("font/woff2", ".woff2"); mimetypes.add_type("text/javascript", ".js"); mimetypes.add_type("image/webp", ".webp")
rules = []                                                                 # Cloudflare's _headers: every matching block, in order; "! Name" takes a name away again
for l in (SITE / "_headers").read_text().split("\n"):
    if l.startswith("/"): rules.append((re.compile("^" + re.escape(l).replace(r"\*", ".*") + "$"), []))
    elif l.strip(): rules[-1][1].append(l.strip())
def heads(path):
    h = {}
    for r, ls in rules:
        if r.match(path):
            for l in ls:
                if l.startswith("! "): h.pop(l[2:], None)
                else: k, v = l.split(": ", 1); h[k] = f"{h[k]}, {v}" if k in h else v
    return h
ok = 0; bad = []
def check(name, good, got=""):
    global ok
    if good: ok += 1
    else: bad.append(name); print("FAIL", name, str(got)[:500])
async def main():
    subprocess.run(["node", "engine/shop.mjs", "--live"], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    srv = subprocess.Popen(["node", "--no-warnings", str(ROOT / "server/tests/shop-server.mjs")], env={**os.environ, "PORT": str(PORT), "PNF_PAGE": HOME, "MAIL": "0"}, stdout=subprocess.PIPE); srv.stdout.readline(); errs, asked, seen = [], [], {"pages": 0, "files": 0, "till": 0}
    async def page(route):
        u = route.request.url.split("#")[0].split("?")[0]; path = "/" + u[len(HOME):]; f = SITE / path[1:]; seen["pages"] += 1; f = f / "index.html" if f.is_dir() else f
        check(f"only pages go through placetta.com: {path}", f.suffix in (".html", ""), path); await (route.fulfill(status=200, headers={**heads(path), "Content-Type": "text/html; charset=utf-8"}, body=f.read_bytes()) if f.is_file() else route.fulfill(status=404, body="no " + path))
    async def file(route):
        u = route.request.url.split("#")[0].split("?")[0]; path = "/" + u[len(FILES):]; f = SITE / path[1:]; seen["files"] += 1; await (route.fulfill(status=200, headers={**heads(path), "Content-Type": mimetypes.guess_type(f.name)[0] or "application/octet-stream"}, body=f.read_bytes()) if f.is_file() else route.fulfill(status=404, body="no " + path))
    async def till(route):
        q = route.request; seen["till"] += 1; r = urllib.request.Request(LOCAL + "go" + (("?" + q.url.split("?")[1]) if "?" in q.url else ""), data=(q.post_data or "").encode() if q.method == "POST" else None, method=q.method, headers={"Content-Type": q.headers.get("content-type", "text/plain")})
        try: x = urllib.request.urlopen(r); code = x.status
        except urllib.error.HTTPError as e: x = e; code = e.code
        await route.fulfill(status=code, headers=dict(x.headers), body=x.read())
    async def stripe(route):
        i = route.request.url.split("/")[-1]; form = json.loads(urllib.request.urlopen(LOCAL + "_pay?id=" + i).read()); asked.append(form); await route.fulfill(status=200, content_type="text/html", body=f"<script>location.replace({json.dumps(form['success_url'].replace('{CHECKOUT_SESSION_ID}', i))})</script>")      # a redirect would slip past this machine to the real site
    async def ctx(b, **k):
        c = await b.new_context(**k); await c.route(lambda u: True, lambda r: r.abort()); await c.route("https://www.placetta.com/track.js", lambda r: r.fulfill(status=200, content_type="text/javascript", body="")); await c.route(HOME + "**", page); await c.route(FILES + "**", file); await c.route(TILL + "**", till); await c.route("https://checkout.stripe.com/**", stripe); await c.route(re.compile("^(blob|data):"), lambda r: r.continue_()); return c
    def watch(p, who): p.on("pageerror", lambda e: errs.append(f"{who} {e}")); p.on("console", lambda m: errs.append(f"{who} {m.text} {m.location.get('url', '')}") if m.type == "error" else None)
    try:
        async with async_playwright() as pw:
            b = await pw.chromium.launch(channel="chrome")
            for start, w, h, touch, name, loc, city in (("", 390, 844, True, "Lucky Spoon", "en-US", "oakland"), ("vi/nail-salons/", 390, 844, True, "Lotus Nails", "vi-VN", ""), ("zh/san-jose/", 1440, 900, False, "福满堂", "zh-CN", "san-jose")):
                c = await ctx(b, viewport=dict(width=w, height=h), has_touch=touch, is_mobile=touch, locale=loc, accept_downloads=True); pg = await c.new_page(); watch(pg, name); before = len(asked); await pg.goto(HOME + start); await pg.wait_for_load_state("networkidle"); check(f"{name}: letters, pictures and scripts arrive", await pg.evaluate("document.fonts.check('900 40px \"Big Shoulders Display\"')&&[...document.images].filter(i=>i.loading!=='lazy').every(i=>i.naturalWidth>0)"))
                await pg.fill("#name", name); await pg.fill("#staff", "3"); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT / f"{name}-1.png"); await pg.locator(".ask .buy").click()
                if "san-jose" not in start:
                    await pg.wait_for_selector("#keepit", timeout=20000); link = await pg.get_attribute("#seeit", "href"); check(f"{name}: the crew's link is on placetta.com", link.startswith(HOME + "crew/#"), link)
                    for who, l in (("Ana", "es-US"), ("Lan", "vi-VN"), ("Wei", "zh-CN")):
                        c2 = await ctx(b, viewport=dict(width=390, height=844), locale=l, has_touch=True, is_mobile=True); p = await c2.new_page(); watch(p, who); await p.goto(link); await p.wait_for_selector("#tap"); await p.wait_for_load_state("networkidle"); check(f"{name}: {who} sees the notice itself", await p.evaluate("[...document.querySelectorAll('.leaf img')].slice(0,1).every(i=>i.naturalWidth>600)")); await p.fill("#me", who); await p.locator("#tap .buy").click(); await p.wait_for_selector(".state"); await c2.close()
                    await pg.wait_for_selector(".tally.done", timeout=20000); check(f"{name}: the list turns green by itself", True); await pg.screenshot(path=OUT / f"{name}-2.png"); await pg.locator("#keepit").click()
                    if city: await pg.wait_for_timeout(300); await pg.select_option("#city", city); await pg.locator("#pay").click()
                await pg.wait_for_selector("#get-proof", state="attached", timeout=20000); await pg.wait_for_timeout(600); check(f"{name}: the right price, once", [f["line_items[0][price_data][unit_amount]"] for f in asked[before:]] == (["4900"] if city else ["2900"]), asked[before:]); check(f"{name}: back on placetta.com", pg.url.startswith(HOME + "wall/#cs_test_"), pg.url)
                for k in ([] if "san-jose" in start else ["proof"]) + (["posters", "signs", "hand"] if city else ["hand"]):
                    async with pg.expect_download(timeout=120000) as d: await pg.locator("#get-" + k).click()
                    x = await d.value; f = OUT / f"{name}-{k}.pdf"; await x.save_as(f); check(f"{name}: {k} opens", len(pymupdf.open(f)) >= 1)
                async with pg.expect_download() as d: await pg.locator("#cal").click()
                x = await d.value; await x.save_as(OUT / f"{name}.ics"); check(f"{name}: the reminders open", (OUT / f"{name}.ics").read_text().count("BEGIN:VEVENT") == (3 if city else 2)); await pg.screenshot(path=OUT / f"{name}-3.png"); await c.close()
            says = json.loads(urllib.request.urlopen(LOCAL + "_receipts").read()); check("three receipts, each with a link to its page", len(says) == 3 and all(HOME + "wall/#pnf_" in m["says"] for m in says), says)
            c = await ctx(b, viewport=dict(width=390, height=844)); pg = await c.new_page(); watch(pg, "scan"); await pg.goto(HOME); code = await pg.evaluate("async()=>{const {code}=await import('" + FILES + "rules.js');return code({name:'Lucky Spoon',city:'oakland',staff:3,crew:['es'],menu:[]},'2026-12-24')}"); await pg.goto(HOME + "ok/#" + code); await pg.reload(); await pg.wait_for_selector(".state"); check("a scanned poster opens", "Lucky Spoon" in await pg.inner_text("#app")); await pg.screenshot(path=OUT / "scan.png"); await b.close()
    except Exception as e: print("stopped:", str(e)[:1500], errs[:8]); bad.append("stopped")
    finally: srv.terminate()
    check("no errors, nothing blocked by the pages' own rules", not errs, errs[:6]); print(f"{ok} passed, {len(bad)} failed;", seen); return bool(bad)
if __name__ == "__main__": sys.exit(asyncio.run(main()))
