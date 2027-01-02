#!/usr/bin/env bash
# Every photograph of the store, and everything that goes with them, from shop.ts to src/road/photos/. A few hours on a
# laptop, once; after that nobody waits for any of it. README.md says when.
#
#   scripts/store-photo/make.sh <a folder to work in> [view ...]      (all of them, or only these)
#
# Needs: pip install bpy==5.3.1 numpy pillow opencv-python-headless, gcc, a Chromium (CHROMIUM_PATH), and in the folder
# two skies from polyhaven.com, public domain: rooitou_park_1k.hdr and potsdamer_platz_1k.hdr.
set -euo pipefail
W=$(cd "$1" && pwd); shift; cd "$(git rev-parse --show-toplevel)"; H=scripts/store-photo; S="$W/set"; O="$W/out"; mkdir -p "$S" "$O"
build() { npx esbuild "$1" --bundle --platform="$2" --format="$3" --outfile="$4" --log-level=error; }
build $H/export.ts node esm "$W/export.mjs"; node "$W/export.mjs" "$S"
build $H/sheet-page.ts browser iife "$W/sheet.js"
node --input-type=module -e "
import { chromium } from '$PWD/worker/filer/node_modules/playwright-core/index.mjs'; import { readFileSync, writeFileSync } from 'node:fs';
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH }), p = await b.newPage(); await p.setContent('<body></body>'); await p.addScriptTag({ content: readFileSync('$W/sheet.js', 'utf8') });
const u = await p.evaluate(() => draw({ name: '', frames: [], files: [], door: '', exit: 'EXIT' })); writeFileSync('$S/sheet.png', Buffer.from(u.split(',')[1], 'base64')); await b.close();"
python3 $H/sky.py "$W/rooitou_park_1k.hdr" "$S/sky.hdr"; python3 $H/sky.py "$W/potsdamer_platz_1k.hdr" "$S/city.hdr"
shoot() { python3 -W ignore $H/photo.py "$S" "$@" | grep -v "^Fra\|^Saved\|^Time" || true; }
shoot - whole --props
if [ ! -f "$S/boards.png" ]; then shoot "$S/glass.png" glass 828 465 36 --day=opening; shoot "$S/buns.png" buns 828 465 36 --day=opening; python3 $H/boards.py "$S"; fi
# finished and bare; one that is already there is kept, so it can be stopped and started again
for v in ${*:-whole front open till staff kitchen wall}; do for d in opening today; do
  [ "$v$d" = opentoday ] && continue; f="$O/$v$([ $d = today ] && echo -bare || true).png"; [ -f "$f" ] && continue
  shoot "$f.part.png" "$v" 2050 1350 "$([ $d = today ] && echo 18 || echo 28)" --day=$d; mv "$f.part.png" "$f"
done; done
python3 $H/marks.py "$S" "$W/marks"; python3 $H/pack.py "$O" "$W/marks" src/road/photos; node $H/two.mjs
