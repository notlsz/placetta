"""The things in the window and behind the counter, on two pictures in place of twenty: python3 scripts/art/run/sheets.py <folder things.py wrote> site/img/run
The host takes 20,000 files and the site is near it (docs/LESSONS.md, 2026-12-25), and a page that shows eight of them asks once. Which is where is
src/run/sheets.ts, in the same order; npm run test:run opens both. Each is packed by ../emoji/pack.py first, which lets go of its shadow."""
import os, re, subprocess, sys, tempfile
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; here = os.path.dirname(os.path.abspath(__file__)); body = open(here + "/../../../src/run/sheets.ts").read(); S, N = 320, 4
with tempfile.TemporaryDirectory() as t:
    for name, row in re.findall(r'^  (\w+): \[([^\]]+)\]', body, re.M):
        things = re.findall(r'"(\w+)"', row); subprocess.run([sys.executable, here + "/../emoji/pack.py", src, t, str(S), *things], check=True, stdout=subprocess.DEVNULL); sheet = Image.new("RGBA", (N * S, -(-len(things) // N) * S), (0, 0, 0, 0))
        for i, k in enumerate(things): im = Image.open(f"{t}/{k}.webp").convert("RGBA"); sheet.paste(im.resize((S - 4, round((S - 4) * im.height / im.width)), Image.LANCZOS), (i % N * S + 2, i // N * S + 2))
        sheet.save(f"{out}/{name}.webp", quality=86, alpha_quality=90, method=6); print(name, sheet.size, os.path.getsize(f"{out}/{name}.webp") // 1024, "KB")
