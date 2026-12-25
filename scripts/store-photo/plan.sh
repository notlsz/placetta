#!/usr/bin/env bash
# The five photographs of /plan (src/site/front.ts), straight on at dusk, 1200 by 1600: a shop with paper on its glass, the
# same shop open as a cafe and as a plain room, and a workshop's garage door, down and up. About ten minutes each on two cores.
#
#   scripts/store-photo/plan.sh <the folder make.sh worked in> [name ...]      (all five, or only these)
#
# Needs what make.sh needs, the set it wrote (<folder>/set), and in that set one more public domain sky from polyhaven.com:
# dikhololo_night_1k.hdr. The camera is views.json's "poster" and "garage", and front.ts works out from it where the sign,
# the sheets and the door are: move one and the other has to follow (npm run test:plan-page holds them together).
set -euo pipefail
W=$(cd "$1" && pwd); shift; cd "$(git rev-parse --show-toplevel)"; H=scripts/store-photo; S="$W/set"; O="$W/plan"; mkdir -p "$O" site/media/plan
DUSK="--hdr=dikhololo_night_1k.hdr --sun=0 --sky=6.5 --white=3900 --ev=.75 --signlight=10"
shoot() { local n=$1 v=$2 s=$3; shift 3; case " ${WANT:-$n} " in *" $n "*) ;; *) return 0;; esac; [ -f "$O/$n.png" ] && return 0
  python3 -W ignore $H/photo.py "$S" "$O/$n.part.png" "$v" 1200 1600 "$s" $DUSK "$@" | grep -v "^Fra\|^Saved\|^Time" || true; mv "$O/$n.part.png" "$O/$n.png"; }
WANT="$*"
shoot shop-shut   poster 40 --day=opening --paper --lamps=2 --glow=95
shoot shop-cafe   poster 44 --day=opening --lamps=3.4 --lampk=.74
shoot shop-room   poster 44 --day=today --lit --lamps=3.4 --lampk=.74
shoot garage-shut garage 36 --day=opening
shoot garage-open garage 40 --day=opening --open
python3 - "$O" site/media/plan <<'PY'
import os, sys
import cv2, numpy as np
from PIL import Image
src, out = sys.argv[1:3]
for n in ("shop-shut", "shop-cafe", "shop-room", "garage-shut", "garage-open"):
    if not os.path.exists(f"{src}/{n}.png"): continue
    im = cv2.imread(f"{src}/{n}.png")[:, :, :3]
    if n in ("shop-cafe", "shop-room"):   # with the paper off, a hairline shows where the wall's posts meet the pavement
        g = im.astype(int).sum(2); m = np.zeros(im.shape[:2], np.uint8)
        for x0, x1 in ((62, 118), (1082, 1140)):
            for x in range(x0, x1):
                k = int(g[1474:1496, x].argmin())
                if g[1474 + k, x] < 240: m[1474 + k - 2:1474 + k + 3, x] = 255
        im = cv2.inpaint(im, m, 4, cv2.INPAINT_TELEA)
    p = Image.fromarray(im[:, :, ::-1]); p.save(f"{out}/{n}.avif", quality=58); p.save(f"{out}/{n}.jpg", quality=80); print(n, os.path.getsize(f"{out}/{n}.avif") // 1000, "KB")
PY
