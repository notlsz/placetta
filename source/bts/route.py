# Stricter: the same route on the same day, so the weather is the same at both ends.
import polars as pl, glob, random
g = pl.concat([pl.read_parquet(f, columns=["day", "al", "o", "t", "gone", "code"]) for f in sorted(glob.glob("t_*.parquet"))], how="vertical_relaxed").filter(pl.col("gone")).with_columns(r=pl.min_horizontal("o", "t") + "-" + pl.max_horizontal("o", "t"))
for name, key in (("route, either direction", ["r", "day"]), ("route, same direction", ["o", "t", "day"])):
    c = g.group_by(["al"] + key).agg(n=pl.len(), own=(pl.col("code") == "A").sum(), wx=(pl.col("code") == "B").sum())
    print(name)
    for a, b in (("DL", "AA"), ("DL", "UA"), ("AA", "UA"), ("DL", "WN"), ("AA", "WN"), ("UA", "WN"), ("DL", "B6"), ("AA", "B6"), ("DL", "F9"), ("AA", "F9"), ("DL", "AS"), ("UA", "AS")):
        j = c.filter(pl.col("al") == a).join(c.filter(pl.col("al") == b), on=key, suffix="_b")
        if len(j) < 60: continue
        # a plain bootstrap over days, because a storm hits many routes at once
        days = j["day"].unique().to_list(); by = {k[0]: v for k, v in j.select("day", x=pl.col("own") / pl.col("n"), y=pl.col("own_b") / pl.col("n_b")).partition_by("day", as_dict=True).items()}; random.seed(1); S = {k: (v["x"].sum(), v["y"].sum(), len(v)) for k, v in by.items()}; D = []
        for _ in range(1500):
            s = [S[days[random.randrange(len(days))]] for _ in days]; n = sum(q[2] for q in s); D.append((sum(q[0] for q in s) - sum(q[1] for q in s)) / n * 100)
        D.sort(); print(f"  {a} {(j['own']/j['n']).mean()*100:5.1f}%  {b} {(j['own_b']/j['n_b']).mean()*100:5.1f}%   route-days {len(j)}, days {len(days)}, flights {j['n'].sum()} / {j['n_b'].sum()}, gap 95% {D[37]:.0f} to {D[1462]:.0f}   weather filed {(j['wx']/j['n']).mean()*100:.0f}% / {(j['wx_b']/j['n_b']).mean()*100:.0f}%")
# route-days where one side filed its own fault for everything and the other filed weather for everything
c = g.group_by("al", "r", "day").agg(n=pl.len(), own=(pl.col("code") == "A").mean(), wx=(pl.col("code") == "B").mean()); j = c.filter(pl.col("al") == "DL").join(c.filter(pl.col("al") == "AA"), on=["r", "day"], suffix="_b").filter((pl.col("own") == 1) & (pl.col("wx_b") == 1)); print("DL all own while AA all weather, same route same day:", len(j), "and the reverse:", len(c.filter(pl.col("al") == "AA").join(c.filter(pl.col("al") == "DL"), on=["r", "day"], suffix="_b").filter((pl.col("own") == 1) & (pl.col("wx_b") == 1)))); print(j.sort("n", descending=True).head(6))
