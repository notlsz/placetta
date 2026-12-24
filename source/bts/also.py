# Who else made the same trip? For a flight filed as weather or air traffic (cancelled, or three hours late): the flights on the same route due within three hours of it that landed less than an hour late.
import polars as pl; from collections import defaultdict; from bisect import bisect_left, bisect_right
def also(d):
    fly = defaultdict(list)
    for day, al, no, o, t, sd, ad in d.filter(~pl.col("gone") & ~pl.col("div") & (pl.col("ad") < 60)).select("day", "al", "no", "o", "t", "sd", "ad").iter_rows(): fly[(day, o, t)].append((int(sd), al, no, int(ad)))
    for v in fly.values(): v.sort()
    out = {}; top = pl.max_horizontal("rcarrier", "rweather", pl.col("rnas") + pl.col("rsec"), "rlate")
    for id_, day, al, no, o, t, sd in d.filter((pl.col("gone") & pl.col("code").is_in(["B", "C"])) | (~pl.col("gone") & (pl.col("ad") >= 180) & (pl.col("rcarrier") < .5 * pl.col("ad")))).select("id", "day", "al", "no", "o", "t", "sd").iter_rows():
        v = fly.get((day, o, t)); 
        if not v: continue
        a, b = bisect_left(v, (int(sd) - 180,)), bisect_right(v, (int(sd) + 181,)); w = [x for x in v[a:b] if not (x[1] == al and x[2] == no)]
        if not w: continue
        # The airline's own plane first, then the one closest in time.
        e = min(w, key=lambda x: (x[1] != al, abs(x[0] - int(sd)))); out[id_] = [len(w), f"{e[1]} {e[2]}", e[0], e[3]]
    return out
if __name__ == "__main__":
    import glob; N = G = S = 0; from collections import Counter; A = Counter(); T = Counter()
    for f in sorted(glob.glob("t_*.parquet")):
        d = pl.read_parquet(f); m = also(d); x = d.filter((pl.col("gone") & pl.col("code").is_in(["B", "C"])) | (~pl.col("gone") & (pl.col("ad") >= 180) & (pl.col("rcarrier") < .5 * pl.col("ad")))); al = dict(x.select("id", "al").iter_rows())
        N += len(x); G += len(m); S += sum(1 for k, v in m.items() if v[1].split()[0] == al[k]); T.update(al.values()); A.update(al[k] for k in m)
    print("flights filed as weather, air traffic or nothing clear:", N, "| others got through:", G, round(G / N * 100, 1), "% | the airline's own plane:", round(S / N * 100, 1), "%"); print({k: round(A[k] / T[k] * 100) for k in T})
