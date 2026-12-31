# scripts/ask-film/make-film.sh <work dir> <out.mp4>: the product film: /ask played on its own clock to the beat, the real forms, a white end.
#   PLAYWRIGHT=<playwright's index.mjs> CHROMIUM_PATH=<chromium>; site/ built (npm run where && npm run site:check && npm run guides:build && npm run seo)
#   and served: node scripts/ask-film/serve.mjs site 8123. S=2 films it in 4K; CRF=<n> sets how small. The music's needs: scripts/play-sound/README.md.
#   A change to one part films that part alone: the others are kept in the work dir.
set -e; H=$(cd "$(dirname "$0")" && pwd); W=$1; OUT=$2; mkdir -p "$W"; python3 "$H/plan.py" "$H/plan.json"
part() { [ -f "$W/$1.mp4" ] || node "$H/film.mjs" "$W/$1.mp4" "$2" "$3"; }
part a 16 144; part b 144 256; [ -f "$W/d.mp4" ] || node "$H/desk.mjs" "$W/d.mp4"; part c 336 464; [ -f "$W/e.mp4" ] || node "$H/end.mjs" "$W/e.mp4"
python3 "$H/../play-sound/films.py" "$H/plan.json" "$W/track.wav"; bash "$H/join.sh" "$OUT" "$W/track.wav" "$W"/{a,b,d,c,e}.mp4
