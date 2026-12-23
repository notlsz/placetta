"""Keeps the FAA's live airport status, which only shows 'now'. One JSON line per change-checked poll."""
import re, json, time, urllib.request, os, sys
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "faa-log.jsonl")
def tag(s, t):
    m = re.search(rf"<{t}>(.*?)</{t}>", s, re.S); return re.sub(r"\s+", " ", m[1]).strip() if m else ""
def read():
    s = urllib.request.urlopen("https://nasstatus.faa.gov/api/airport-status-information", timeout=25).read().decode("utf8", "ignore")
    r = []
    for b in re.findall(r"<Ground_Delay>(.*?)</Ground_Delay>", s, re.S): r.append(dict(k="ground delay", a=tag(b, "ARPT"), why=tag(b, "Reason"), avg=tag(b, "Avg"), max=tag(b, "Max")))
    for b in re.findall(r"<Program>(.*?)</Program>", s, re.S): r.append(dict(k="ground stop", a=tag(b, "ARPT"), why=tag(b, "Reason"), until=tag(b, "End_Time")))
    for b in re.findall(r"<Delay>(.*?)</Delay>", s, re.S):
        t = re.search(r'Type="(\w+)"', b); r.append(dict(k=(t[1].lower() if t else "") + " delay", a=tag(b, "ARPT"), why=tag(b, "Reason"), min=tag(b, "Min"), max=tag(b, "Max")))
    return dict(t=tag(s, "Update_Time"), got=int(time.time()), rows=r)
if __name__ == "__main__":
    once = "--once" in sys.argv
    while True:
        try:
            d = read(); open(OUT, "a").write(json.dumps(d) + "\n")
            if once: print(json.dumps(d, indent=0)[:1500])
        except Exception as e: open(OUT + ".err", "a").write(f"{time.time()} {e}\n")
        if once: break
        time.sleep(300)
