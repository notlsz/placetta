# One small file per airline per day: every flight filed as an hour late or worse, cancelled or diverted, with the trail of a late plane.
import polars as pl, glob, json, os, shutil, time; from collections import defaultdict; from also import also
R = "/home/claude/wpt/site/rec"; shutil.rmtree(R, ignore_errors=True); t0 = time.time(); K = ["carrier", "weather", "nas", "sec", "late"]; files = 0; size = 0; recs = 0
for f in sorted(glob.glob("t_*.parquet")):
    d = pl.read_parquet(f); d0 = d["id"].min(); y, m = f[2:6], f[7:9]
    # `id` and `prev` count rows inside one month's run, which starts with the last days of the month before.
    src = pl.read_parquet(f, columns=["id", "day", "al", "no", "o", "t", "ad", *K, "prev", "tail"])
    want = d.filter((pl.col("ad") >= 60) | pl.col("gone") | pl.col("div"))
    legs = {r[0]: r for r in src.filter(pl.col("ad") >= 15).iter_rows()}; by = defaultdict(lambda: defaultdict(list)); A = also(d)
    for r in want.select("id", "day", "al", "no", "o", "t", "sd", "ad", "gone", "code", "div", "dad", *K, "r" + K[0], "r" + K[1], "r" + K[2], "r" + K[3], "r" + K[4], "prev", "tail").iter_rows():
        id_, day, al, no, o, t, sd, ad, gone, code, div, dad, c, w, n, s, l, rc, rw, rn, rs, rl, prev, tail = r
        if gone: rec = [o, t, int(sd), code] + ([A[id_]] if id_ in A else [])
        elif div: rec = [o, t, int(sd), "V", int(dad) if dad is not None else 0]
        else:
            rec = [o, t, int(sd), int(ad), [int(x) for x in (c, w, n, s, l)]]
            if l > 0:
                rec.append([round(x) for x in (rc, rw, rn, rs, rl)]); trail = []; p = prev if ad >= 120 else None
                while p is not None and len(trail) < 8:
                    q = legs.get(p);
                    if not q: break
                    trail.append([f"{q[2]} {q[3]}", q[4], q[5], (day - q[1]).days, int(q[6]), [int(x) for x in q[7:12]]]);
                    if q[11] < .5 * q[6]: break
                    p = q[12]
                if ad >= 120: rec += [trail, tail or ""]
            if id_ in A: rec += [0] * (8 - len(rec)) + [A[id_]]
        by[(al, str(day))][str(no)].append(rec); recs += 1
    for (al, day), v in by.items():
        os.makedirs(f"{R}/{al}", exist_ok=True); b = json.dumps(v, separators=(",", ":")).encode(); open(f"{R}/{al}/{day}.json", "wb").write(b); files += 1; size += len(b)
    print(f, recs, files, round(size / 1e6, 1), "MB", round(time.time() - t0), "s", flush=True)
# The usual route and time of every flight number, from the last ten days on file: a hint for flights not filed yet.
d = pl.read_parquet("t_2026_10.parquet", columns=["day", "al", "no", "o", "t", "sd"]).filter(pl.col("day") >= pl.date(2026, 10, 22)); g = d.group_by("al", "no", "o", "t").agg(n=pl.len(), sd=pl.col("sd").mode().first()).sort("al", "no", "n", descending=[False, False, True]); S = defaultdict(lambda: defaultdict(list))
for al, no, o, t, n, sd in g.iter_rows():
    if n > 1 and len(S[al][str(no)]) < 3: S[al][str(no)].append([o, t, int(sd)])
os.makedirs(R + "/usual", exist_ok=True)
for al, v in S.items(): b = json.dumps(v, separators=(",", ":")); open(f"{R}/usual/{al}.json", "w").write(b); print(al, len(v), len(b))
