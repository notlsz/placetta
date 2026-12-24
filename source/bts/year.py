import polars as pl, time; from trace import prep, trace, K
M = [(2025, 11), (2025, 12)] + [(2026, m) for m in range(1, 11)]; keep = None; t = time.time()
for y, m in M:
    b = prep(y, m); d = trace(pl.concat([keep, b]) if keep is not None else b).filter((pl.col("day").dt.month() == m) & (pl.col("day").dt.year() == y))
    # The trail as it will be shown: every flight an hour late or more, cancelled or diverted, and everything those point back to.
    d.write_parquet(f"t_{y}_{m:02d}.parquet"); keep = b.filter(pl.col("day") >= b["day"].max() - pl.duration(days=2)); print(y, m, len(d), round(time.time() - t), "s", flush=True)
