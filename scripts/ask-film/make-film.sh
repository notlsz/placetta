# scripts/ask-film/make-film.sh <work dir> <out.mp4>: the product film: /ask played on its own clock to the beat, the real forms, a white end.
#   PLAYWRIGHT=<playwright's index.mjs> CHROMIUM_PATH=<chromium>; site/ built (npm run where && npm run site:check && npm run guides:build && npm run seo)
#   and served: node scripts/ask-film/serve.mjs site 8123. Python needs numpy, scipy and numba. A change to one part films that part alone.
set -e; H=$(cd "$(dirname "$0")" && pwd); W=$1; OUT=$2; mkdir -p "$W"
[ -f "$W/a.mp4" ] || node "$H/film.mjs" "$W/a.mp4" 16 144; [ -f "$W/b.mp4" ] || node "$H/film.mjs" "$W/b.mp4" 144 256; [ -f "$W/d.mp4" ] || node "$H/desk.mjs" "$W/d.mp4"; [ -f "$W/c.mp4" ] || node "$H/film.mjs" "$W/c.mp4" 336 432; [ -f "$W/e.mp4" ] || node "$H/end.mjs" "$W/e.mp4"
python3 "$H/track.py" "$H/plan.json" "$W/track.wav"; for x in a b d c e; do echo "file '$W/$x.mp4'"; done > "$W/list.txt"; ffmpeg -y -loglevel error -f concat -safe 0 -i "$W/list.txt" -c copy "$W/all.mp4"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$W/all.mp4"); ffmpeg -y -loglevel error -i "$W/all.mp4" -ss 0.012 -i "$W/track.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -t "$D" -movflags +faststart "$OUT.part.mp4" && mv "$OUT.part.mp4" "$OUT"
