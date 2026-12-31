"""python3 demo/film/warp.py <scenes dir> <out.mp4>: the first film told again on the beat. Every moment that matters in it is given a sixteenth of the track, and the
picture between two of them runs as fast as it has to, each frame the average of what passed while it was open, as a camera's is."""
import subprocess, sys, numpy as np
W, H = 1920, 1080; Y = W * H; FB = Y * 3 // 2; DIR, OUT = sys.argv[1:3]; ONLY = sys.argv[3:]; PER = .1   # seconds in a sixteenth
# scene: (from s16, [(seconds in the scene, s16)...])
M = [('dark', [(1.15, 0), (1.75, 4), (3.75, 12), (5.75, 20), (6.9, 28), (8.25, 32), (9.95, 48)]), ('ask', [(0.35, 48), (0.767, 50), (1.4, 53), (1.633, 54), (2.267, 57), (2.5, 58), (2.934, 60), (4.1, 64)]), ('find', [(0.45, 64), (0.55, 65), (1.39, 77), (2.1, 80)]), ('fill', [(0.05, 80), (0.3, 81), (1.0, 88), (1.91, 94), (2.5, 96), (3.62, 103), (5.0, 120)]), ('yes', [(0.1, 120), (0.95, 124), (2.85, 135.4), (2.93, 136), (3.75, 144)]), ('light', [(1.129, 144), (2.088, 148), (2.989, 152), (3.837, 156), (4.633, 160), (5.382, 164), (6.085, 168), (6.747, 172), (7.368, 176), (7.953, 180), (8.513, 184), (9.073, 188), (10.423, 192), (12.55, 208)]), ('open', [(0.35, 208), (4.4, 230), (6.35, 237), (6.87, 240), (8.75, 256)]), ('many', [(0.1, 256), (0.95, 260), (3.6, 268), (6.74, 280), (7.25, 282), (8.3, 288)]), ('world', [(0.15, 288), (2.9, 304), (8.7, 336)])]
ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", f"{W}x{H}", "-framerate", "60", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-video_track_timescale", "15360", OUT + ".part.mp4"], stdin=subprocess.PIPE); total = 0
for name, K in M:
    if ONLY and name not in ONLY: continue
    src = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", f"{DIR}/{name}.mp4", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-"], stdout=subprocess.PIPE, bufsize=FB * 4); buf = {}; read = 0; last = None
    def frame(i):
        global read, last
        while read <= i:
            b = src.stdout.read(FB)
            if len(b) < FB: break
            last = np.frombuffer(b, np.uint8); buf[read] = last; read += 1
        return buf.get(i, last)
    xs, ys = [k[1] * PER for k in K], [k[0] for k in K]; n = round((xs[-1] - xs[0]) * 60)
    for f in range(n):
        a, b = np.interp([xs[0] + f / 60, xs[0] + (f + .85) / 60], xs, ys) * 30; i0, i1 = int(a), int(b); w = {}
        for q in np.linspace(a, b, 4): k = int(q); r = q - k; w[k] = w.get(k, 0) + (1 - r) / 4; w[k + 1] = w.get(k + 1, 0) + r / 4
        w = {k: v for k, v in w.items() if v > .02}; z = sum(w.values()); o = sum(frame(k).astype(np.uint16) * int(round(v / z * 256)) for k, v in sorted(w.items())); ff.stdin.write(np.minimum(o >> 8, 255).astype(np.uint8).tobytes() if len(w) > 1 else frame(next(iter(w))).tobytes()); total += 1
        for k in [k for k in buf if k < i0 - 1]: del buf[k]
    src.kill(); print(name, n, "frames", flush=True)
ff.stdin.close(); assert ff.wait() == 0; subprocess.run(["mv", OUT + ".part.mp4", OUT], check=True); print(total, "frames", total / 60, "s")
