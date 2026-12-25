#!/usr/bin/env bash
# The hero's film from the one street.py makes: scripts/art/street/cut.sh <master.mp4> <out folder> [first frame]
# The loop begins on its emptiest moment, which is also the page's first picture (street.webp), so nothing jumps when the
# film takes over from it. A phone's is the middle of the same frame, which is what the picture shows there.
set -euo pipefail
M=$1; O=$2; C=${3:-176}; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
ffmpeg -v error -y -i "$M" -filter_complex "[0:v]split[a][b];[a]trim=start_frame=$C,setpts=PTS-STARTPTS[x];[b]trim=end_frame=$C,setpts=PTS-STARTPTS[y];[x][y]concat=n=2:v=1[v]" -map "[v]" -c:v libx264 -qp 8 -preset veryfast "$T/loop.mp4"
ffmpeg -v error -y -i "$T/loop.mp4" -an -c:v libx264 -preset veryslow -crf 26.5 -pix_fmt yuv420p -g 250 -movflags +faststart "$O/street.mp4"
ffmpeg -v error -y -i "$T/loop.mp4" -an -vf crop=560:900 -c:v libx264 -preset veryslow -crf 27.5 -pix_fmt yuv420p -g 250 -movflags +faststart "$O/street-m.mp4"
ffmpeg -v error -y -i "$T/loop.mp4" -an -c:v libvpx-vp9 -crf 38 -b:v 0 -row-mt 1 -cpu-used 2 "$O/street.webm"
ffmpeg -v error -y -i "$T/loop.mp4" -an -vf crop=560:900 -c:v libvpx-vp9 -crf 38 -b:v 0 -row-mt 1 -cpu-used 2 "$O/street-m.webm"
ffmpeg -v error -y -i "$T/loop.mp4" -frames:v 1 "$T/first.png"
python3 - "$T/first.png" "$O" <<'P'
import sys; from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB"); im.save(sys.argv[2] + "/street.webp", quality=74, method=6); im.save(sys.argv[2] + "/hero-poster.jpg", quality=84, optimize=True, progressive=True)
P
