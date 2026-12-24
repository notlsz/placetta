import polars as pl, zipfile, io, sys, time
C = ["Duplicate","FlightDate","Marketing_Airline_Network","Flight_Number_Marketing_Airline","Tail_Number","Origin","Dest","CRSDepTime","DepTime","DepDelay","CRSArrTime","ArrTime","ArrDelay","Cancelled","CancellationCode","Diverted","DivReachedDest","DivArrDelay","CarrierDelay","WeatherDelay","NASDelay","SecurityDelay","LateAircraftDelay","CRSElapsedTime","Distance"]
def month(y, m):
    z = zipfile.ZipFile(f"/home/claude/bts/m_{y}_{m}.zip"); n = [x for x in z.namelist() if x.endswith(".csv")][0]
    d = pl.read_csv(z.read(n), infer_schema=False, truncate_ragged_lines=True)
    have = [c for c in C if c in d.columns]; miss = [c for c in C if c not in d.columns]
    if miss: pass
    return d.select(have)
if __name__ == "__main__":
    t = time.time(); d = month(2026, 10); print(d.shape, round(time.time() - t, 1), "s"); print(d.head(3)); 
    f = lambda c: pl.col(c).cast(pl.Float64, strict=False)
    print(d.select(late60=(f("ArrDelay") >= 60).sum(), late180=(f("ArrDelay") >= 180).sum(), cancelled=(f("Cancelled") == 1).sum(), diverted=(f("Diverted") == 1).sum(), notail=(pl.col("Tail_Number").is_null() | (pl.col("Tail_Number") == "")).sum()))
    print(d.filter(f("Cancelled") == 1).group_by("CancellationCode").len()); print(d.group_by("Marketing_Airline_Network").len().sort("len", descending=True)); print(d["FlightDate"].min(), d["FlightDate"].max())
