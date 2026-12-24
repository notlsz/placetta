# Same airport, same day: when two airlines both cancelled flights out of one airport on one day, what did each file? The fair way to compare them, because the weather is the same.
import polars as pl, glob, json
g = pl.concat([pl.read_parquet(f, columns=["day", "al", "o", "t", "gone", "code"]) for f in sorted(glob.glob("t_*.parquet"))], how="vertical_relaxed").filter(pl.col("gone"))
print(len(g)); A = ["DL", "AA", "UA", "WN", "B6", "AS", "F9"]
c = g.group_by("al", "o", "day").agg(n=pl.len(), own=(pl.col("code") == "A").sum(), wx=(pl.col("code") == "B").sum(), nas=(pl.col("code") == "C").sum())
rows = []
for a in A:
    for b in A:
        if a >= b: continue
        j = c.filter(pl.col("al") == a).join(c.filter(pl.col("al") == b), on=["o", "day"], suffix="_b"); 
        if len(j) < 150: continue
        # every airport and day counts once for each side, whatever the number of flights
        x = (j["own"] / j["n"]).mean() * 100; y = (j["own_b"] / j["n_b"]).mean() * 100; u = j["own"].sum() / j["n"].sum() * 100; v = j["own_b"].sum() / j["n_b"].sum() * 100; wx = (j["wx"] / j["n"]).mean() * 100; wy = (j["wx_b"] / j["n_b"]).mean() * 100
        rows.append((a, b, len(j), j["n"].sum(), j["n_b"].sum(), round(x, 1), round(y, 1), round(u, 1), round(v, 1), round(wx, 1), round(wy, 1), j["o"].n_unique()))
d = pl.DataFrame(rows, schema=["a", "b", "airport_days", "gone_a", "gone_b", "own_a", "own_b", "ownflt_a", "ownflt_b", "wx_a", "wx_b", "airports"], orient="row"); pl.Config.set_tbl_rows(40); pl.Config.set_tbl_cols(20); print(d.sort("airport_days", descending=True))
# days when the same airport was plainly stormy for somebody: any airline filed weather there
s = c.group_by("o", "day").agg(w=pl.col("wx").sum(), al=pl.len()).filter((pl.col("w") > 0) & (pl.col("al") >= 2)); j = c.join(s, on=["o", "day"]); print("airport-days where at least one airline filed weather and two or more cancelled:", len(s)); print(j.filter(pl.col("al").is_in(A)).group_by("al").agg(airport_days=pl.len(), flights=pl.col("n").sum(), own=(pl.col("own") / pl.col("n")).mean() * 100, own_flights=pl.col("own").sum() / pl.col("n").sum() * 100, wx=(pl.col("wx") / pl.col("n")).mean() * 100).sort("own", descending=True).with_columns(pl.col(pl.Float64).round(1)))
# airports that are nobody's hub, Delta against American and United
hub = {"DL": "ATL DTW MSP SLC SEA LAX JFK LGA BOS AUS RDU CVG".split(), "AA": "DFW CLT PHX PHL MIA ORD DCA LAX JFK LGA".split(), "UA": "ORD DEN IAH EWR SFO LAX IAD GUM".split()}; allh = set(sum(hub.values(), []))
for b in ("AA", "UA"):
    j = c.filter((pl.col("al") == "DL") & ~pl.col("o").is_in(allh)).join(c.filter((pl.col("al") == b) & ~pl.col("o").is_in(allh)), on=["o", "day"], suffix="_b"); print("no hub, DL vs", b, len(j), "airport-days", round((j["own"] / j["n"]).mean() * 100, 1), round((j["own_b"] / j["n_b"]).mean() * 100, 1))
