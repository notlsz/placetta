# demo/film/make-film.sh <scenes dir> <end.mp4> <out.mp4>: the scenes (capture.mjs) told again on the beat (warp.py), the white end
#   (node scripts/ask-film/end.mjs <end.mp4>), and the track (track.py). Python needs numpy, scipy and numba.
set -e; H=$(cd "$(dirname "$0")" && pwd); S=$1; E=$2; OUT=$3; W=$(mktemp -d); python3 "$H/warp.py" "$S" "$W/r.mp4"; python3 "$H/track.py" "$H/track.json" "$W/t.wav"
ffmpeg -y -loglevel error -i "$W/r.mp4" -c copy -bsf:v h264_metadata=sample_aspect_ratio=1/1 "$W/a.mp4"; printf "file '%s'\nfile '%s'\n" "$W/a.mp4" "$(realpath "$E")" > "$W/list.txt"; ffmpeg -y -loglevel error -f concat -safe 0 -i "$W/list.txt" -c copy "$W/all.mp4"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$W/all.mp4"); ffmpeg -y -loglevel error -i "$W/all.mp4" -ss 0.012 -i "$W/t.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -t "$D" -movflags +faststart "$OUT.part.mp4" && mv "$OUT.part.mp4" "$OUT"; rm -r "$W"; echo "$OUT $D s"
