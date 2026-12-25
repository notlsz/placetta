"""What the screens over the counter show: two pictures taken on this same set, and between them the store's own color,
where the page writes its name.   python3 boards.py <folder>"""
import sys
from PIL import Image, ImageFilter, ImageDraw
f = sys.argv[1]; s = Image.new("RGB", (2048, 2048), (0, 0, 0))
for i, name in ((0, "glass"), (2, "buns")):
    p = Image.open(f"{f}/{name}.png").convert("RGBA"); q = Image.new("RGBA", p.size, (188, 178, 164, 255)); q.alpha_composite(p); s.paste(q.convert("RGB").resize((552, 310), Image.LANCZOS), (i * 560 + 4, 1380))
g = Image.new("RGB", (552, 310)); d = ImageDraw.Draw(g)
for y in range(310): t = y / 309; d.line([(0, y), (552, y)], fill=(int(24 + 10 * (1 - t)), int(42 + 12 * (1 - t)), int(52 + 14 * (1 - t))))
s.paste(g, (564, 1380)); s.save(f"{f}/boards.png")
