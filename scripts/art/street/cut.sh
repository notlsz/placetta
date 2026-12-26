#!/usr/bin/env bash
# The first screen's film and its first picture, from the one clean.py makes: scripts/art/street/cut.sh <master.mp4> <out folder>
# The film begins on its emptiest frame, which is also the page's first picture (street.webp), so nothing jumps when the
# film takes over from it. A phone's is the shop alone, a window of 1088 by 800 whose left edge is at 226 in the frame:
# site/landing.css (#top.sg) lays it exactly over the same part of the picture, so keep the two numbers together.
set -euo pipefail
M=$1; O=$2; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; P=crop=1088:800:226:0
ffmpeg -v error -y -i "$M" -an -c:v libx264 -preset veryslow -crf 25 -pix_fmt yuv420p -g 250 -movflags +faststart "$O/street.mp4"
ffmpeg -v error -y -i "$M" -an -vf $P -c:v libx264 -preset veryslow -crf 27 -pix_fmt yuv420p -g 250 -movflags +faststart "$O/street-m.mp4"
ffmpeg -v error -y -i "$M" -an -c:v libvpx-vp9 -crf 37 -b:v 0 -row-mt 1 -cpu-used 2 "$O/street.webm"
ffmpeg -v error -y -i "$M" -an -vf $P -c:v libvpx-vp9 -crf 38 -b:v 0 -row-mt 1 -cpu-used 2 "$O/street-m.webm"
ffmpeg -v error -y -i "$M" -frames:v 1 "$T/first.png"
python3 - "$T/first.png" "$O" <<'P'
import sys; from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB"); im.save(sys.argv[2] + "/street.webp", quality=78, method=6); im.save(sys.argv[2] + "/hero-poster.jpg", quality=84, optimize=True, progressive=True)
P
