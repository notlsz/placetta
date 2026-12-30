"""Puts a reference together for keep.py: python3 join.py <pieces.json> <out.wav>
pieces.json: [[a take of ours, from, to, semitones?, pace?], …], in seconds. One take jumps from a squeal to a murmur, and the lines said from it jump as
well; ten seconds of her own steadiest lines, brought to one height, make a voice that stays."""
import json, os, subprocess, sys, tempfile
out = []
with tempfile.TemporaryDirectory() as d:
    for i, (f, a, b, *m) in enumerate(json.load(open(sys.argv[1]))):
        st, pace = (m + [0, 1])[:2] if len(m) < 2 else m; o = os.path.join(d, f"{i}.wav"); out.append(o)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-to", str(b), "-i", f, "-af", f"rubberband=tempo={pace}:pitch={2 ** (st / 12):.5f}:formant=preserved:pitchq=quality:transients=smooth,afade=t=in:d=0.01,areverse,afade=t=in:d=0.06,areverse,apad=pad_dur=0.28", "-ar", "24000", "-ac", "1", o], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + sum((["-i", o] for o in out), []) + ["-filter_complex", "".join(f"[{i}]" for i in range(len(out))) + f"concat=n={len(out)}:v=0:a=1", "-ar", "24000", sys.argv[2]], check=True)
