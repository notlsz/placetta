#!/usr/bin/env python3
"""Makes site/fonts/hero/noto-serif-sc-hero-400.<hash>.woff2: the few Noto Serif SC glyphs the Chinese landing headline draws.

The headline (/zh and /zh-hant, the <h1>) is set in Noto Serif SC 400. Its characters sit in five of the family's 97
slices, about 190 KB, and the pages preloaded all five so the headline never drew in another face and moved
(docs/LESSONS.md, 2026-12-10). On a phone that was most of the wait before the first screen: Lighthouse 72 with them,
92 without (2026-12-10). This file holds only the headline's own glyphs, for both scripts, in a few KB; the pages
preload it alone, and scripts/fonts.mjs lists it last in fonts-zh.css so the headline's characters come from it.

A character the headline gains later is simply drawn from its usual slice (same family, same metrics) until this is
run again; `npm run test:seo` says when that is.

Run after the Chinese headline changes:  npm run fonts:hero   (this script, then npm run fonts and npm run seo)
(needs: pip install fonttools brotli)
"""
import json, os, re, sys
from io import BytesIO
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options
from fontTools.merge import Merger

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")
FILES = os.path.join(ROOT, "fonts", "files")
HERO = os.path.join(ROOT, "fonts", "hero")
INDEX = os.path.join(HERO, "hero.json")
os.makedirs(HERO, exist_ok=True)


def headline(page):
    html = open(os.path.join(ROOT, page), encoding="utf8").read()
    m = re.search(r"<h1\b[^>]*>([\s\S]*?)</h1>", html)
    if not m:
        sys.exit(f"{page}: no <h1>")
    return re.sub(r"<[^>]+>|&[a-z#0-9]+;", "", m.group(1))


# Chinese characters and their punctuation, its quotes and dashes with it: those are written outside the Chinese blocks, and a headline with a pair
# of them moved when their slice came, 20 seconds in on a slow phone (2026-12-30). Latin letters and digits in a headline are Newsreader's
chars = sorted({c for page in ("zh.html", "zh-hant.html") for c in headline(page) if ord(c) >= 0x2E80 or c in "“”‘’—…"})
if not chars:
    sys.exit("the headlines hold no Chinese characters")
# and the space. A browser sets a line by the first face in the stack that holds a space (its "primary font"), so
# without one here the headline's line was set by whichever face came next: a 53 KB slice downloaded for its space
# alone, and until it arrived the system's serif, 5px off (docs/LESSONS.md, 2026-12-10)
chars = [" "] + chars

# the slices are in the sheet a device without the fonts is given; fonts-zh.css holds only the device's own (docs/LESSONS.md, 2026-12-10)
css = open(os.path.join(ROOT, "fonts", "fonts-zh-web.css"), encoding="utf8").read()
slices = {}
for block in re.findall(r"@font-face\s*{([^}]*)}", css):
    if "'Noto Serif SC'" not in block or not re.search(r"font-weight:\s*400\b", block):
        continue
    src = re.search(r"url\(files/(noto-serif-sc-\d+-400-normal\.woff2)\)", block)
    rng = re.search(r"unicode-range:\s*([^;]+);", block)
    if not src or not rng:
        continue
    for part in rng.group(1).split(","):
        a, _, b = part.strip()[2:].partition("-")
        lo, hi = int(a, 16), int(b or a, 16)
        for c in chars:
            if lo <= ord(c) <= hi:
                slices.setdefault(src.group(1), set()).add(c)

found = set().union(*slices.values()) if slices else set()
missing = [c for c in chars if c not in found]
if missing:
    sys.exit("no Noto Serif SC 400 slice holds: " + "".join(missing))

parts = []
for name in sorted(slices):
    font = TTFont(os.path.join(FILES, name))
    opts = Options()
    opts.layout_features = ["*"]   # whatever the slices do to these characters (kern, locl), this file does too
    opts.name_IDs = [1, 2, 4, 6]
    opts.notdef_outline = True
    opts.drop_tables += ["BASE", "STAT", "vhea", "vmtx"]
    sub = Subsetter(opts)
    sub.populate(unicodes=[ord(c) for c in slices[name]])
    sub.subset(font)
    buf = BytesIO()
    font.flavor = None
    font.save(buf)
    buf.seek(0)
    parts.append(buf)

if len(parts) == 1:
    merged = TTFont(parts[0])
else:
    paths = []
    for i, buf in enumerate(parts):
        p = os.path.join(HERO, f".part-{i}.ttf")
        open(p, "wb").write(buf.read())
        paths.append(p)
    try:
        merged = Merger().merge(paths)
    finally:
        for p in paths:
            os.remove(p)

have = set(merged.getBestCmap())
lost = [c for c in chars if ord(c) not in have]
if lost:
    sys.exit("the merged font lost: " + "".join(lost))
merged.flavor = "woff2"
merged.recalcTimestamp = False          # the same glyphs are the same bytes on any day: the slices' own dates
src_head = TTFont(os.path.join(FILES, sorted(slices)[0]))["head"]
merged["head"].created, merged["head"].modified = src_head.created, src_head.modified
out = BytesIO()
merged.save(out)
# named by its content: /fonts/hero/ is cached for a year (vercel.json), so a new headline is a new file
import hashlib
for old in os.listdir(HERO):
    if old.endswith(".woff2"):
        os.remove(os.path.join(HERO, old))
OUT = os.path.join(HERO, f"noto-serif-sc-hero-400.{hashlib.sha256(out.getvalue()).hexdigest()[:10]}.woff2")
open(OUT, "wb").write(out.getvalue())
json.dump({"file": "hero/" + os.path.basename(OUT), "family": "Noto Serif SC", "weight": 400, "chars": "".join(chars)},
          open(INDEX, "w", encoding="utf8"), ensure_ascii=False)
open(INDEX, "a", encoding="utf8").write("\n")
print(f"hero font: {len(chars)} characters from {len(slices)} slices, {os.path.getsize(OUT)} bytes: {''.join(chars)}")
