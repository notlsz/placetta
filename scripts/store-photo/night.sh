#!/usr/bin/env bash
# The same store after dark: every view of make.sh once more, finished and bare, with no sun, the lamps over the counter on and
# the track lights low. What is approved is then lit, and what isn't is a drawing in light on a dark room (src/road/stage.ts).
#
#   scripts/store-photo/night.sh <the folder make.sh worked in> [view ...]      (all seven, or only these)
#
# Needs what make.sh needs, the set it wrote, and dikhololo_night_1k.hdr (polyhaven.com, public domain) in that set. About ten
# minutes a finished view and five a bare one on two cores. One that is there is kept, so it can be stopped and started again.
set -euo pipefail
W=$(cd "$1" && pwd); shift; cd "$(git rev-parse --show-toplevel)"; H=scripts/store-photo; S="$W/set"; O="$W/out-night"; mkdir -p "$O"
NIGHT="--hdr=dikhololo_night_1k.hdr --sun=0 --sky=1.2 --lamps=.95 --ball=2.6 --spot=.4 --lampk=.92"
shoot() { python3 -W ignore $H/photo.py "$S" "$@" 2>&1 | grep -iE "error" | grep -v CUEW || true; }
for v in ${*:-whole front till staff kitchen wall open}; do for d in opening today; do
  [ "$v$d" = opentoday ] && continue; f="$O/$v$([ $d = today ] && echo -bare || true).png"; [ -f "$f" ] && continue
  if [ $d = today ]; then shoot "$f.part.png" "$v" 2050 1350 16 --day=today --lit $NIGHT --white=3900 --ev=-.45; else shoot "$f.part.png" "$v" 2050 1350 24 --day=opening $NIGHT --white=5300 --ev=.55; fi
  mv "$f.part.png" "$f"; echo "$(date +%H:%M) $f"
done; done
