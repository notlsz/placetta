"""The shopfront for the page: python3 scripts/art/run/pack.py <folder front.py wrote> site/img/run
Two sizes each, 1760 and 880 wide (a phone takes the small one). Of the awning only its light is used (src/run/ui/Front.tsx
paints the brand's stripe and lights it with this), so it is kept as a gray picture with an edge. The things in the window are
packed by ../emoji/pack.py, which lets go of their shadows before the picture ends."""
import os, sys
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
for k, q in (("front", 80), ("awning", 78)):
    im = Image.open(f"{src}/{k}.png").convert("RGBA"); im.putpixel((im.width - 1, 0), (0, 0, 0, 0))  # the renderer leaves one black pixel in this corner
    if k == "awning": g = im.convert("L"); im = Image.merge("RGBA", (g, g, g, im.getchannel("A")))
    im.save(f"{out}/{k}.webp", quality=q, alpha_quality=86, method=6); im.resize((880, 547), Image.LANCZOS).save(f"{out}/{k}-m.webp", quality=q, alpha_quality=84, method=6); print(k, im.size, os.path.getsize(f"{out}/{k}.webp") // 1024, "KB")
