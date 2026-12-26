"""The sixty advisors' portraits as one picture: site/media/people/advisors.webp, eight across, 128 px each.

    python3 scripts/people/sheet.py

/more.html draws its whale out of them, none larger than 36 px on any screen (site/landing.js, xpSheet). As sixty files of
512 px they were 60 requests, 1.8 MB, and 60 of the 20,000 files the host takes (docs/LESSONS.md, 2026-12-25). Run it after
a portrait here changes, and commit the sheet. The order is the number in the name: the page finds a face by its place.
"""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
N, ACROSS, PX = 60, 8, 128
sheet = Image.new("RGB", (ACROSS * PX, -(-N // ACROSS) * PX), (15, 27, 51))
for k in range(N):
    face = Image.open(os.path.join(HERE, f"advisor-{k + 1}.jpg")).convert("RGB").resize((PX, PX), Image.LANCZOS)
    sheet.paste(face, (k % ACROSS * PX, k // ACROSS * PX))
out = os.path.join(HERE, "../../site/media/people/advisors.webp")
sheet.save(out, "WEBP", quality=86, method=6)
print(os.path.getsize(out) // 1024, "KB", sheet.size)
