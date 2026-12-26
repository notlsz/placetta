#!/usr/bin/env bash
# The first screen's film and its first picture, from the sharp one sharp.py makes: scripts/art/street/cut.sh <master-sharp.mp4> <out folder>
# The film begins on its emptiest frame, which is also the page's first picture (street.webp), so nothing jumps when the
# film takes over from it. A phone's is the shop alone, a window of 1360 by 1000 whose left edge is at 282 of 2,000:
# site/landing.css (#top.sg) lays it exactly over the same part of the picture, so keep the numbers together.
# Three of each, and a browser takes the first it can play: AV1 (street.webm: Chrome, Edge, Firefox), HEVC (street-h.mp4:
# Safari on every iPhone and Mac, which few of can play AV1) and H.264 for the rest. The street stands still (sharp.py), so
# nearly all the bytes are the people: 2,560 dots across take fewer than the 1,600 did.
set -euo pipefail
M=$1; O=$2; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; P=scale=2000:1125:flags=lanczos,crop=1360:1000:282:0
av1() { ffmpeg -v error -y -i "$M" -an ${3:+-vf "$3"} -c:v libsvtav1 -preset 3 -crf "$1" -g 282 -svtav1-params tune=0 -pix_fmt yuv420p "$2" 2>/dev/null; }
hevc() { ffmpeg -v error -y -i "$M" -an ${3:+-vf "$3"} -c:v libx265 -preset slow -crf "$1" -pix_fmt yuv420p -tag:v hvc1 -x265-params keyint=282:log-level=error -movflags +faststart "$2"; }
avc() { ffmpeg -v error -y -i "$M" -an -vf "$3" -c:v libx264 -preset veryslow -refs 4 -crf "$1" -pix_fmt yuv420p -g 282 -movflags +faststart "$2"; }
av1 45 "$O/street.webm"; hevc 32 "$O/street-h.mp4"; avc 26 "$O/street.mp4" scale=1600:900:flags=lanczos
av1 44 "$O/street-m.webm" "$P"; hevc 32 "$O/street-mh.mp4" "$P"; avc 29 "$O/street-m.mp4" "$P"
ffmpeg -v error -y -i "$M" -frames:v 1 "$T/first.png"
python3 - "$T/first.png" "$O" <<'P'
import sys; from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB"); im.save(sys.argv[2] + "/street-l.webp", quality=74, method=6); s = im.resize((1600, 900), Image.LANCZOS)
s.save(sys.argv[2] + "/street.webp", quality=76, method=6); s.save(sys.argv[2] + "/hero-poster.jpg", quality=84, optimize=True, progressive=True)
P
