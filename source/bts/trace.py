# Follows every late plane back to the flight where the trouble began, using the tail numbers in the airlines' own filings.
import polars as pl, sys, time; from load import month
N = lambda c: pl.col(c).cast(pl.Float64, strict=False); K = ["carrier", "weather", "nas", "sec"]
def hm(c): return (N(c) // 100) * 60 + N(c) % 100
def prep(y, m):
    d = month(y, m).filter(pl.col("Duplicate") != "Y")
    d = d.with_columns(day=pl.col("FlightDate").str.to_date("%Y-%m-%d"), al=pl.col("Marketing_Airline_Network"), no=pl.col("Flight_Number_Marketing_Airline").cast(pl.Int32, strict=False), tail=pl.col("Tail_Number").replace("", None), o=pl.col("Origin"), t=pl.col("Dest"), sd=hm("CRSDepTime"), sa=hm("CRSArrTime"), el=N("CRSElapsedTime"), dd=N("DepDelay"), ad=N("ArrDelay"), gone=N("Cancelled") == 1, code=pl.col("CancellationCode"), div=N("Diverted") == 1, dad=N("DivArrDelay"), carrier=N("CarrierDelay"), weather=N("WeatherDelay"), nas=N("NASDelay"), sec=N("SecurityDelay"), late=N("LateAircraftDelay"))
    d = d.select("day", "al", "no", "tail", "o", "t", "sd", "sa", "el", "dd", "ad", "gone", "code", "div", "dad", *K, "late")
    base = pl.col("day").to_physical().cast(pl.Float64) * 1440 + pl.col("sd"); z = (pl.col("sa") - pl.col("sd") - pl.col("el") + 720) % 1440 - 720
    # Clock times at each end, in minutes: when it really left (at the origin) and really got in (at the destination).
    return d.with_columns(dep=base + pl.col("dd"), arr=base + pl.col("el") + z + pl.col("ad"))
def trace(d):
    d = d.with_columns([pl.col(k).fill_null(0) for k in [*K, "late"]]).with_row_index("id"); d = d.with_columns(pl.col("id").cast(pl.Int64))
    A = d.filter(pl.col("tail").is_not_null() & pl.col("arr").is_not_null()).select(pl.col("tail"), pl.col("t").alias("at"), pl.col("arr").alias("when"), pl.col("id").alias("prev")).sort("when")
    B = d.filter(pl.col("tail").is_not_null() & pl.col("dep").is_not_null() & (pl.col("late") > 0)).select("id", "tail", pl.col("o").alias("at"), pl.col("dep").alias("when")).sort("when")
    j = B.join_asof(A, on="when", by=["tail", "at"], strategy="backward", tolerance=1440.0, check_sortedness=False).select("id", "prev"); d = d.join(j, on="id", how="left").sort("id")
    # The borrowed minutes take the mix of causes of the flight the plane came from, as far back as the trail goes.
    own = d.select(K).to_numpy().astype(float); late = d["late"].to_numpy().astype(float); prev = d["prev"].fill_null(-1).to_numpy(); import numpy as np
    r = np.hstack([own, late[:, None]]); has = prev >= 0
    for _ in range(14):
        q = np.zeros_like(r); p = r[prev[has]]; s = p.sum(1, keepdims=True); q[has] = np.where(s > 0, p / np.where(s > 0, s, 1), 0); known = q.sum(1) > 0
        n = np.hstack([own, np.zeros((len(d), 1))]) + late[:, None] * np.where(known[:, None], q, np.array([0, 0, 0, 0, 1.0]));
        if np.abs(n - r).max() < .5: r = n; break
        r = n
    return d.with_columns([pl.Series("r" + k, r[:, i]) for i, k in enumerate([*K, "late"])])
if __name__ == "__main__":
    t = time.time(); a = prep(2026, 9); a = a.filter(pl.col("day") >= pl.date(2026, 9, 28)); b = prep(2026, 10); d = trace(pl.concat([a, b])).filter(pl.col("day") >= pl.date(2026, 10, 1)); print(d.shape, round(time.time() - t, 1), "s")
    big = d.filter(pl.col("ad") >= 180); print("3h+ late:", len(big)); print("as filed    :", {k: round(big[k].sum() / big["ad"].sum() * 100, 1) for k in [*K, "late"]}); print("traced back :", {k: round(big["r" + k].sum() / big["ad"].sum() * 100, 1) for k in [*K, "late"]}); print("trail found for", round(big.filter(pl.col("late") > 0)["prev"].is_not_null().mean() * 100, 1), "% of those with a late plane"); d.write_parquet("oct.parquet")
    x = big.filter((pl.col("late") > pl.col("ad") * .8)).sort("ad", descending=True).head(3); print(x.select("day", "al", "no", "tail", "o", "t", "ad", *K, "late", "prev", "rcarrier", "rweather", "rnas", "rlate"))
