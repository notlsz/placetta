# demo/film/make-film.sh <dist folder> <work dir> <out.mp4>: the story film: the page's own scenes on the music's grid (plan.py), a white end with the name on it
#   (scripts/ask-film/end.mjs) and the track (scripts/play-sound/films.py). The folder is the page with its files beside it and film-way/ in it, a picture a frame.
#   PLAYWRIGHT=<playwright's index.js> CHROMIUM_PATH=<chromium>. S=2 films it in 4K. NUMS=<ms to fill the forms>,<ms to read the library>: this machine draws in
#   software, so the two times on the screen are the ones a laptop took. A scene already in the work dir is kept.
set -e; H=$(cd "$(dirname "$0")" && pwd); D=$1; W=$2; OUT=$3; A="$H/../../scripts"; mkdir -p "$W"; python3 "$H/plan.py" "$H/plan.json"; ALL="dark ask find fill yes light open many world end"; TODO=""
for x in $ALL; do [ -f "$W/$x.mp4" ] || TODO="$TODO $x"; done; [ -z "$TODO" ] || node "$H/capture.mjs" "$D" "$W" $TODO
[ -f "$W/logo.mp4" ] || node "$A/ask-film/end.mjs" "$W/logo.mp4"; python3 "$A/play-sound/films.py" "$H/plan.json" "$W/track.wav"
P=(); for x in $ALL logo; do P+=("$W/$x.mp4"); done; bash "$A/ask-film/join.sh" "$OUT" "$W/track.wav" "${P[@]}"
