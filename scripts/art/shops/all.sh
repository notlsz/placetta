#!/bin/bash
# Every shop at the size the page shows, one at a time, into site/img/shops: `scripts/art/shops/all.sh [ids…]`. About two minutes each on two
# processor cores; one already there is skipped, so an interrupted run goes on where it stopped. Needs Python 3 with bpy (Blender as a module).
cd "$(dirname "$0")" || exit 1
OUT=../../../site/img/shops; TMP=$(mktemp -d)
for n in ${@:-us cn de jp in gb fr it ca ca-qc br kr mx au es id nl tr sa ch pl tw be ar se ie th il ae sg at no ph vn bd my dk hk co ro za fi eg ng}; do
  [ -s "$OUT/$n.shop" ] && continue
  nice -n 15 python3 shops.py "$TMP" 1024 12 "$n" 2>&1 | grep "tris\|rror"
  nice -n 15 python3 pack.py "$TMP" "$OUT" "$n" | cut -c1-110; rm -f "$TMP/$n.npz"
done
rmdir "$TMP" 2>/dev/null
