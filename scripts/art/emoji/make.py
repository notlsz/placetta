"""Photograph the things: python3 make.py <folder> [size] [samples] [names…]. One PNG each; pack.py makes the site's pictures of them."""
import sys, time, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import things
out, size, n, names = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 640, int(sys.argv[3]) if len(sys.argv) > 3 else 96, sys.argv[4:]
os.makedirs(out, exist_ok=True)
for k in names or things.T:
    f, view, fill, *tall = things.T[k]; t = time.time()   # tall: how high the picture is beside its width, when it isn't square
    try: studio(size, n); (setattr(bpy.context.scene.render, "resolution_y", round(size * tall[0])) if tall else None); f(); shoot(f"{out}/{k}.png", fill, view); print(k, round(time.time() - t, 1), flush=True)
    except Exception as e: import traceback; print("BAD", k, repr(e), traceback.format_exc().splitlines()[-3:], flush=True)
