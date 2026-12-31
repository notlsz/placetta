# scripts/ask-film/join.sh <out.mp4> <track.wav> <part.mp4>…: the parts one after another, not encoded again, and the music under them.
#   -ss .012: what an mp4's sound waits before it begins, so a drum is on its picture. Two decibels quieter: the mp4's own coding of the sound
#   makes its highest peaks higher still, and over the top they'd crackle.
set -e; OUT=$1; T=$2; shift 2; L=$(mktemp -d); for x in "$@"; do ffmpeg -y -loglevel error -i "$x" -c copy -bsf:v h264_metadata=sample_aspect_ratio=1/1 "$L/$(basename "$x")"; echo "file '$L/$(basename "$x")'"; done > "$L/list.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$L/list.txt" -c copy "$L/all_.mp4"; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$L/all_.mp4")
ffmpeg -y -loglevel error -i "$L/all_.mp4" -ss 0.012 -i "$T" -map 0:v -map 1:a -c:v copy -af volume=-2dB -c:a aac -b:a 320k -t "$D" -movflags +faststart "$OUT.part.mp4"; mv "$OUT.part.mp4" "$OUT"; rm -r "$L"; echo "$OUT $D s"
