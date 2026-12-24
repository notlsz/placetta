"""Handing a game in, in two steps. Run from anywhere.
python3 making/handin.py key 2027-01-01                      makes that order's one-time key, keeps it in a file here, and prints the SQL that leaves its hash in the order
python3 making/handin.py send 2027-01-01 "Dad: The Game" game.html    hands it in, then opens the play link once in a phone-sized Chrome and leaves handed-in.png to look at"""
import hashlib, json, os, re, secrets, sys, tempfile, urllib.error, urllib.request
TILL = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/day-rate"
if len(sys.argv) < 3 or not re.fullmatch(r"20\d\d-\d\d-\d\d", sys.argv[2]): sys.exit(__doc__)
what, day = sys.argv[1], sys.argv[2]
KEY = os.path.join(tempfile.gettempdir(), f"somebody-{day}.key")
if what == "key":
    k = secrets.token_hex(24)
    f = os.open(KEY, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600); os.write(f, k.encode()); os.close(f)
    print(f"update public.day_rate_days set note = 'key:{hashlib.sha256(k.encode()).hexdigest()}' where day = '{day}' and status in ('sold', 'done') returning day, name, job, face, lang, status, redo;")
elif what == "send" and len(sys.argv) == 5:
    title, html = sys.argv[3], open(sys.argv[4], encoding="utf8").read()
    q = urllib.request.Request(f"{TILL}?deliver={day}", json.dumps({"title": title, "html": html}).encode(), {"Content-Type": "application/json", "x-day-key": open(KEY).read(), "User-Agent": "Mozilla/5.0 (Somebody: The Game, the maker)"})
    try: a = json.load(urllib.request.urlopen(q, timeout=60))
    except urllib.error.HTTPError as e: sys.exit(f"not taken ({e.code}): {e.read().decode()[:200]}")
    print(json.dumps(a))
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        chrome = next((x for x in ("/usr/bin/google-chrome", "/usr/bin/chromium") if os.path.exists(x)), None)
        b = p.chromium.launch(executable_path=chrome, args=["--no-sandbox"]); g = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        g.goto(a["play"]); g.wait_for_timeout(5000); g.screenshot(path="handed-in.png")
        inside = g.frames[1].evaluate("document.title + ', ' + document.body.innerText.length + ' letters'") if len(g.frames) > 1 else "nothing"
        print("The play page says:", g.inner_text("#cap"), "\nIn the frame:", inside, "\nNow look at handed-in.png"); b.close()
else: sys.exit(__doc__)
