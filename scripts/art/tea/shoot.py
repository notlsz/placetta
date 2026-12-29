"""The tea house's finished pictures: the whole of it twice (porcelain, and the evening it opens), and between them only what each permit changes.

python3 shoot.py <small folder> <out folder> <wide|tall> <long side> <samples> [what …]
<small folder> holds tea.py's nine small states of that view (tea.py <small folder> wide 800 14 0 1 2 3 4 5 6 7 8): what changes from one to the
next is found there, and only that part of the big picture is taken. what: 0-8, or "stones". pack.py makes the page's files of them."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2, numpy as np
import tea

small, out, view, long, samples = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]); what = sys.argv[6:] or ["0", "stones", "1", "2", "3", "4", "5", "6", "7", "8"]; os.makedirs(out, exist_ok=True)
low = {k: cv2.GaussianBlur(cv2.imread(f"{small}/{view}-{k}.png"), (0, 0), 1.2).astype(np.int16) for k in range(9)}; H, W = low[0].shape[:2]
path = tea.VIEWS[view]["stones"]


def changed(k):
    """Where permit k's picture differs from the one before it, away from the stones (they are taken on their own)."""
    d = np.abs(low[k] - low[k - 1]).max(axis=2)
    for u, v, _ in path: cv2.ellipse(d, (int(u * W), int(v * H)), (int(.045 * W), int(.045 * W * .42)), 0, 0, 360, 0, -1)
    m = cv2.morphologyEx((d > 7).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)); ys, xs = np.nonzero(m); q = .012
    return (max(0, xs.min() / W - q), max(0, ys.min() / H - q * W / H), min(1, xs.max() / W + q), min(1, ys.max() / H + q * W / H))


tea.T0 = time.time(); s, cam, at = tea.build(view, long, samples); r = s.render; F = f"{out}/probe.json"; P = json.load(open(F)) if os.path.exists(F) else {}; P[view] = tea.probe(s, cam, view, at); json.dump(P, open(F, "w")); boxes = json.load(open(f"{out}/{view}.json")) if os.path.exists(f"{out}/{view}.json") else {}
for w in what:
    k = 0 if w == "stones" else int(w); t = time.time(); tea.dress(k, 8 if w in ("stones", "8") else 0); tea.light(view, k)
    if w == "stones": u = [p[0] for p in path]; v = [p[1] for p in path]; b = (min(u) - .05, min(v) - .05, max(u) + .05, min(1, max(v) + .05))
    elif 0 < k < 8: b = changed(k)
    else: b = (0, 0, 1, 1)
    X, Y = r.resolution_x, r.resolution_y; x0, y0, x1, y1 = int(b[0] * X), int(b[1] * Y), min(X, int(b[2] * X) + 1), min(Y, int(b[3] * Y) + 1)
    r.use_border = r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = x0 / X, x1 / X, 1 - y1 / Y, 1 - y0 / Y
    r.filepath = f"{out}/{view}-{w}.png"; tea.bpy.ops.render.render(write_still=True); boxes[w] = [x0, y0, X, Y]; json.dump(boxes, open(f"{out}/{view}.json", "w")); print("done", view, w, (x0, y0, x1, y1), f"{time.time() - t:.0f}s", flush=True)
