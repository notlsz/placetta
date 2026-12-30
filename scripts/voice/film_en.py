"""The nine lines of the English film on /more, in the voice of the phone (scripts/voice/phone.py): python3 film_en.py <folder> [voice]

Says each line of takes.json's film_en, masters it as the phone's are but without the room round her (the film has music under it), and writes
<folder>/cuts.json for film.py, which lays them over the film's own music:

    ffmpeg -i <the film before 2026-12-27> -vn -ar 44100 old.wav; Demucs v4 (htdemucs), everything but "vocals": rest.wav
    python3 film.py rest.wav <folder>/1.wav <folder>/cuts.json out.wav
    ffmpeg -i out.wav -af "volume=2.75dB,alimiter=limit=0.86:level=disabled,apad=whole_dur=49" -t 49 -ar 48000 final.wav      # -14.1 LUFS, as it was
    ffmpeg -i odelia-launch.mp4 -i final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart new.mp4      # and libopus 144k in the webm
"""
import json, os, sys
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import phone as P

out = sys.argv[1]; voice = sys.argv[2] if len(sys.argv) > 2 else "Marlowe"; os.makedirs(out, exist_ok=True); cuts = []
for i, (given, seed, t, pace, greeted, at, end) in enumerate(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "takes.json")))["film_en"], 1):
    x = P.trim(P.trim(P.say(given, voice, seed, t, pace), bool(greeted))); y = P.loud(P.ff(np.r_[np.zeros(1200), P.tape(P.breathe(x), 1.05), np.zeros(1200)], P.BRIGHT)[1000:])
    y *= min(1, .89 / np.abs(y).max()); f = os.path.abspath(f"{out}/{i}.wav"); sf.write(f, y, P.SR); d = len(y) / P.SR; cuts.append([.05, round(d - .13, 3), at, end, f]); print(i, round(d, 2), "s of", round(end - at, 2))
json.dump(cuts, open(f"{out}/cuts.json", "w"))
