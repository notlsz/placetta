"""A form drawn ahead (src/stills): the picture of its first page, so the first form a new customer sees is there at
once, without a PDF reader of two megabytes (src/SheetView.tsx). Run it when the agency revises the form:

    python3 scripts/sheet-still.py irs-ss4 src/forms/pdf/irs-fss4-2026-12.pdf

It writes src/stills/<form>.webp (1400 px wide, eight greys, lossless: a printed page is ink and paper), and then the
boxes beside it with the app's own reader (npm run test:sheet -- --still). Needs poppler and Pillow. """
import os, subprocess, sys, tempfile
from PIL import Image

form, pdf = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else f"public/forms/{sys.argv[1]}.pdf"
with tempfile.TemporaryDirectory() as d:
    subprocess.run(["pdftoppm", "-scale-to-x", "1400", "-scale-to-y", "-1", "-f", "1", "-l", "1", "-singlefile", "-png", pdf, f"{d}/p"], check=True)
    Image.open(f"{d}/p.png").convert("L").quantize(8).convert("L").save(f"src/stills/{form}.webp", lossless=True, method=6)
print(form, os.path.getsize(f"src/stills/{form}.webp"), "bytes")
subprocess.run(["node", "scripts/sheet-test.mjs", form, "--still"], check=True)
