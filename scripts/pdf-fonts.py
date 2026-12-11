#!/usr/bin/env python3
"""Makes site/fonts/pdf/: the Chinese font the app's own PDFs embed (src/pdfDoc.ts).

The site already serves Noto Sans SC as about a hundred small WOFF2 slices, each covering a set of characters
(site/fonts/fonts.css, unicode-range). A PDF needs plain TrueType, and pdf-lib's fontkit misreads WOFF2's packed
outlines, so each regular-weight slice is unpacked once here to a .ttf, and index.json says which characters each one
holds. A document's title and large numbers are set in Newsreader, the
landing page's serif, unpacked the same way at one weight (newsreader-500.ttf).

The app fetches only the slices a document's own characters need (a report in Chinese: about a megabyte, once)
and embeds only the glyphs it draws.

Run after the site's Noto Sans SC slices change:  python3 scripts/pdf-fonts.py   (needs: pip install fonttools brotli)
"""
import json, os, re
from fontTools.ttLib import TTFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site", "fonts")
css = open(os.path.join(ROOT, "fonts.css"), encoding="utf8").read() + open(os.path.join(ROOT, "fonts-zh-web.css"), encoding="utf8").read()
out = os.path.join(ROOT, "pdf")
os.makedirs(out, exist_ok=True)
index = []
for block in re.findall(r"@font-face\s*{([^}]*)}", css):
    if "'Noto Sans SC'" not in block or not re.search(r"font-weight:\s*400\b", block):
        continue
    src = re.search(r"url\(([^)]+noto-sans-sc-([a-z0-9-]+?)-400-normal\.woff2)\)", block)
    rng = re.search(r"unicode-range:\s*([^;]+);", block)
    if not src or not rng:
        continue
    ranges = []
    for r in rng.group(1).split(","):
        a, _, b = r.strip().upper().replace("U+", "").partition("-")
        ranges.append([int(a, 16), int(b or a, 16)])
    f = TTFont(os.path.join(ROOT, src.group(1)))
    f.flavor = None
    name = f"sc-{src.group(2)}.ttf"
    f.save(os.path.join(out, name))
    index.append([name, ranges])
# The display serif (the landing page's Newsreader), fixed at one weight and optical size, for a document's title and
# its large numbers. Latin only: anything it doesn't hold falls back to the fonts above.
from fontTools.varLib import instancer
nr = TTFont(os.path.join(ROOT, "files", "newsreader-latin-opsz-normal.woff2"))
nr.flavor = None
instancer.instantiateVariableFont(nr, {"wght": 500, "opsz": 40}, inplace=True)
nr.save(os.path.join(out, "newsreader-500.ttf"))

json.dump({"family": "Noto Sans SC", "weight": 400, "slices": index}, open(os.path.join(out, "index.json"), "w"), separators=(",", ":"))
print(len(index), "slices,", sum(os.path.getsize(os.path.join(out, n)) for n, _ in index), "bytes; newsreader", os.path.getsize(os.path.join(out, "newsreader-500.ttf")))
