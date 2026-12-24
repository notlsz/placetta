"""Makes a light copy of each official file for the shop: same words, same layout, same vector text.

Drops the design program's private data, brings photos above 310 dpi down to 220 and saves the heaviest ones as lighter JPEGs. Every page is then drawn before and after and
compared; a copy that looks different is thrown away and the original is used instead.
  python3 engine/slim.py [key ...]      reads official/, writes site/official/; with keys, only those
"""
import json, sys, os, io, concurrent.futures as cf
from pathlib import Path
import pikepdf, pymupdf as fitz, numpy as np
from PIL import Image
fitz.TOOLS.mupdf_display_errors(False)
ROOT = Path(__file__).resolve().parent.parent; OFF = ROOT / "official"; OUT = ROOT / "site" / "official"

def look(doc):
    """Each page at 60 dpi in gray, averaged over 3 by 3 blocks, so only a real change of shape or tone counts, not a softer edge."""
    out = []
    for p in doc:
        m = p.get_pixmap(dpi=60, colorspace=fitz.csGRAY, annots=True); a = np.frombuffer(m.samples, np.uint8).reshape(m.height, m.width)[:m.height // 3 * 3, :m.width // 3 * 3]
        out.append(a.reshape(m.height // 3, 3, m.width // 3, 3).mean((1, 3)))
    return out
def flat(raw, limit=1_200_000):
    """A page drawn with megabytes of tiny shapes (the Spanish military notice has eight engraved seals) becomes one 300 dpi picture."""
    d = fitz.open(stream=raw, filetype="pdf"); heavy = [p.number for p in d if sum(len(d.xref_stream_raw(x)) for x in p.get_contents()) > limit]
    if not heavy: return raw
    out = fitz.open()
    for p in d:
        if p.number not in heavy: out.insert_pdf(d, from_page=p.number, to_page=p.number); continue
        m = p.get_pixmap(dpi=300, colorspace=fitz.csRGB); j = io.BytesIO(); Image.frombytes("RGB", (m.width, m.height), m.samples).save(j, "JPEG", quality=82, subsampling=0, optimize=True)
        q = out.new_page(width=p.rect.width, height=p.rect.height); q.insert_image(q.rect, stream=j.getvalue())
    return out.tobytes(garbage=4, deflate=True)

def one(key):
    src = OFF / f"{key}.pdf"; dst = OUT / f"{key}.pdf"; dst.parent.mkdir(parents=True, exist_ok=True)
    if not src.exists():                                        # not fetched today: the light copy we already have stays
        if not dst.exists(): raise SystemExit(f"no copy of {key} anywhere")
        n = dst.stat().st_size; return key, n, n, ""
    raw = src.read_bytes()
    a = fitz.open(stream=raw, filetype="pdf"); before = look(a); best = raw
    try:
        base = flat(raw); d = fitz.open(stream=base, filetype="pdf"); loose = 90 if base is not raw else 40   # hairlines drawn at 60 dpi are always fatter than in a picture
        for x in range(1, d.xref_length()):
            for k in ("PieceInfo", "Metadata", "Thumb"):
                if d.xref_get_key(x, k)[0] not in ("null", "undefined"): d.xref_set_key(x, k, "null")
        d.rewrite_images(dpi_threshold=310, dpi_target=220, quality=88, bitonal=False)
        for x in range(1, d.xref_length()):                     # photos saved at needless quality: same pixels, lighter JPEG
            if d.xref_get_key(x, "Subtype")[1] != "/Image" or d.xref_get_key(x, "Filter")[1] != "/DCTDecode": continue
            j = d.xref_stream_raw(x); im = Image.open(io.BytesIO(j))
            if len(j) < 60000 or len(j) / (im.width * im.height) < .28 or im.mode not in ("RGB", "L"): continue
            o = io.BytesIO(); im.save(o, "JPEG", quality=58 if len(j) > 500000 else 84, optimize=True, subsampling=0)
            if o.tell() < .8 * len(j): d.update_stream(x, o.getvalue(), compress=False); d.xref_set_key(x, "Filter", "/DCTDecode"); d.xref_set_key(x, "DecodeParms", "null")
        b = d.tobytes(garbage=4, deflate=True, deflate_fonts=True, encryption=fitz.PDF_ENCRYPT_NONE)
        after = look(fitz.open(stream=b, filetype="pdf"))
        same = len(before) == len(after) and all(x.shape == y.shape and np.abs(x - y).mean() < (4 if loose > 40 else 2) and np.abs(x - y).max() < loose for x, y in zip(before, after))
        if same and len(b) < len(raw): best = b
        why = "" if same else "looks different"
    except Exception as e: why = str(e)[:80]
    try:                                                        # rewrite every stream, so a print shop's machine never meets a broken one
        o = io.BytesIO(); pikepdf.open(io.BytesIO(best)).save(o, compress_streams=True, recompress_flate=True, object_stream_mode=pikepdf.ObjectStreamMode.generate)
        if all(np.array_equal(x, y) for x, y in zip(look(fitz.open(stream=best, filetype="pdf")), look(fitz.open(stream=o.getvalue(), filetype="pdf")))): best = o.getvalue()
    except Exception as e: why = why or str(e)[:80]
    dst.write_bytes(best); return key, len(raw), len(best), why
if __name__ == "__main__":
    keys = sys.argv[1:] or list(json.loads((OFF / "library.json").read_text())["files"]); a = b = 0
    with cf.ProcessPoolExecutor(2) as ex:
        for k, x, y, why in ex.map(one, keys):
            a += x; b += y
            if why: print("  kept the original:", k, why)
    print(f"{len(keys)} files, {a/1e6:.0f} MB down to {b/1e6:.0f} MB")
