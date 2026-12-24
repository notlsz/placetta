"""Keeps our copy of every official file equal to the agency's. Run daily.

  python3 engine/library.py          fetch, compare with yesterday, write official/library.json and out/changes.json
Exit 0: nothing changed. Exit 10: something changed (see out/changes.json). Exit 2: too much failed, keep yesterday's copies.
A file that can't be fetched today keeps yesterday's copy and is reported; it is never dropped silently.
"""
import concurrent.futures as cf, hashlib, html, io, json, os, re, subprocess, sys, datetime as dt
from pathlib import Path
from urllib.parse import urljoin
from pypdf import PdfReader
sys.path.insert(0, str(Path(__file__).parent))
from signs import SIGNS
from places import PLACES
ROOT = Path(__file__).resolve().parent.parent; OFF = ROOT / "official"; OUT = ROOT / "out"; OUT.mkdir(exist_ok=True); OFF.mkdir(exist_ok=True)

def curl(url):
    r = subprocess.run(["curl", "-s", "-L", "--compressed", "-m", "90", "--retry", "2", "-w", "\n%{http_code}", url], capture_output=True)
    body, _, code = r.stdout.rpartition(b"\n"); return code.decode(), body

def resolve(p):
    """Some cities rename the file each year. `find` reads it off their page by the link's own words."""
    if "files" in p or "find" not in p: return p.get("files", {})
    f, out = p["find"], {}
    for lang, rx in f.items():
        if lang.startswith("index"): continue
        idx = f.get("index_" + lang, f["index"]); code, body = curl(idx)
        for m in re.finditer(r'<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', body.decode("utf8", "ignore"), flags=re.S):
            t = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", m.group(2)))).strip()
            if re.search(rx, t) and re.search(r"pdf", m.group(1) + t, re.I): out[lang] = urljoin(idx, html.unescape(m.group(1))); break
    return out

def has(rate, text):
    """$17.91 may be set as '$17 91', '17,91' or in glyphs with no text at all; only the digits in order matter."""
    return bool(re.search(r"\D{0,3}".join(rate.replace(".", "")), text))

def alike(old, b):
    """True when a person would call it the same notice: as many pages, the same numbers, all but a couple of words alike, and the picture all but unchanged.
    Agencies tidy a phone number or save a file again; nobody should be sent back to the print shop for that."""
    import collections, numpy as np, pymupdf
    if not old.exists(): return False
    x, y = pymupdf.open(old), pymupdf.open(stream=b, filetype="pdf")
    if len(x) != len(y): return False
    for p, q in zip(x, y):
        if abs(p.rect.width - q.rect.width) > 2 or abs(p.rect.height - q.rect.height) > 2: return False
        s, t = (collections.Counter(re.sub(r"\b1-(?=\d{3}-)|\bwww\.", "", d.get_text()).split()) for d in (p, q)); off = (s - t) + (t - s)
        if sum(off.values()) > 4 or any(re.search(r"\d", w) for w in off): return False
        m, n = (d.get_pixmap(dpi=60, colorspace="gray") for d in (p, q))
        if (m.width, m.height) != (n.width, n.height) or (np.abs(np.frombuffer(m.samples, "uint8").astype(int) - np.frombuffer(n.samples, "uint8")) > 60).mean() > .002: return False
    return True

def one(job):
    key, lang, url, rate = job; path = OFF / key / f"{lang}.pdf"; path.parent.mkdir(parents=True, exist_ok=True)
    code, b = curl(url)
    if code != "200" or not b.startswith(b"%PDF"):
        i = b.find(b"%PDF", 0, 2048)
        if code == "200" and i > 0: b = b[i:]
        else: return dict(key=key, lang=lang, url=url, ok=False, why=f"{code}, {len(b)} bytes, not a PDF")
    try:
        r = PdfReader(io.BytesIO(b)); boxes = [(round(float(p.cropbox.width)), round(float(p.cropbox.height)), int(p.get("/Rotate") or 0)) for p in r.pages]
        text = " ".join((p.extract_text() or "") for p in r.pages)
    except Exception as e: return dict(key=key, lang=lang, url=url, ok=False, why=f"unreadable: {e}")
    chars = len(re.sub(r"\s", "", text)); was = OLD.get(f"{key}/{lang}", {})
    if was.get("chars", 0) > 400 and chars < .3 * was["chars"]:       # a placeholder ("coming soon") or a blank where a notice used to be
        return dict(key=key, lang=lang, url=url, ok=False, why=f"only {chars} letters where there were {was['chars']}; kept the old one, look at it")
    sha = hashlib.sha256(b).hexdigest(); same = bool(was) and was["sha"] != sha and alike(ROOT / "site/official" / key / f"{lang}.pdf", b); path.write_bytes(b)
    return dict(key=key, lang=lang, url=url, ok=True, sha=sha, same=same, bytes=len(b), chars=chars, pages=len(boxes), sizes=boxes, enc=bool(r.is_encrypted),
                rate=(None if not rate or not text.strip() else has(rate, text)), head=re.sub(r"\s+", " ", text)[:160])

UCB = "https://laborcenter.berkeley.edu/inventory-of-us-city-and-county-minimum-wage-ordinances/"
def listed(page=None):
    """UC Berkeley's list of every local minimum wage, weeks ahead of the date: the first sign that a city is about to change its rate, and the only one for
    cities that don't let a program download their notice. {name: (date, rate, small employers' rate)}, the newest of each."""
    if page is None:
        code, b = curl(UCB); page = b.decode("utf8", "ignore") if code == "200" else ""
    out = {}
    for r in re.findall(r"<tr[^>]*>(.*?)</tr>", page, flags=re.S):
        c = [re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", x))).strip() for x in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", r, flags=re.S)]
        if len(c) > 2 and (m := re.fullmatch(r"(\d+)/(\d+)/(\d{4})", c[1])) and re.fullmatch(r"\$\d+\.\d\d", c[2]):
            t = (f"{m[3]}-{int(m[1]):02}-{int(m[2]):02}", c[2][1:], c[3][1:] if len(c) > 3 and re.fullmatch(r"\$\d+\.\d\d", c[3]) else None); n = c[0].replace(" (unincorporated)", "").lower(); out[n] = max(out.get(n, t), t, key=lambda x: x[:2])
    return out
def moved(old, today, changes, page=None):
    """Cities whose newest rate on the list starts later than ours. Where the city only links to its notice, ours follows by itself; where it has a file, someone looks for the new one."""
    rates, told = dict(old), listed(page)
    if len(told) < 25: changes["failed"].append(dict(file="the university's list of rates", url=UCB, why=f"only {len(told)} rates read", kept=True)); return rates
    for p in PLACES:
        t = told.get(p["name"].replace(", outside any city", "").lower())
        if not t or t[0] <= rates.get(p["id"], p)["since"]: continue
        if "files" in p or "find" in p: changes.setdefault("check", []).append(f"city-{p['id']}: ${t[1]} from {t[0]} on the university's list, find the city's new notice")
        else: rates[p["id"]] = dict(rate=t[1], small=t[2], since=t[0], seen=today); changes.setdefault("rates", []).append(p["id"])
    return rates

OLD = {}
def main():
    old = json.loads((OFF / "library.json").read_text()) if (OFF / "library.json").exists() else {"files": {}}
    OLD.update(old["files"]); jobs = [(s["id"], l, u, None) for s in SIGNS for l, u in s["files"].items()]
    with cf.ThreadPoolExecutor(6) as ex:
        found = dict(zip([p["id"] for p in PLACES], ex.map(resolve, PLACES)))
        jobs += [("city-" + p["id"], l, u, p["rate"]) for p in PLACES for l, u in found[p["id"]].items()]
        jobs += [(m["id"], l, u, None) for p in PLACES for m in p.get("more", []) for l, u in m["files"].items()]
        res = list(ex.map(one, jobs))
    today = dt.date.today().isoformat(); files, changes = {}, dict(day=today, new=[], changed=[], quiet=[], failed=[], gone=[])
    for r in res:
        k = f"{r['key']}/{r['lang']}"; was = old["files"].get(k)
        if not r["ok"]:
            changes["failed"].append(dict(file=k, url=r["url"], why=r["why"], kept=bool(was)))
            if was: files[k] = was
            continue
        r.pop("ok"); same = r.pop("same"); r["seen"] = today; r["since"] = was["since"] if was and (same or was["sha"] == r["sha"]) else today
        if not was: changes["new"].append(k)
        elif was["sha"] != r["sha"]: changes["quiet" if same else "changed"].append(k)               # quiet: we take the new file, and nobody has to print anything again
        files[k] = r
    changes["gone"] = [k for k in old["files"] if k not in files]
    if old["files"] and len(changes["failed"]) > .25 * len(jobs): print("Too many failures, keeping yesterday's copies:", len(changes["failed"])); json.dump(changes, open(OUT / "changes.json", "w"), indent=1); return 2
    json.dump(dict(day=today, files=dict(sorted(files.items())), rates=moved(old.get("rates", {}), today, changes)), open(OFF / "library.json", "w"), indent=1, ensure_ascii=False)
    json.dump(changes, open(OUT / "changes.json", "w"), indent=1, ensure_ascii=False)
    print(f"{len(files)} official files, {len(changes['new'])} new, {len(changes['changed'])} changed, {len(changes['quiet'])} saved again without a real change, {len(changes['failed'])} not reachable")
    seals = ROOT / "engine/seals.json"; known = json.loads(seals.read_text())                       # a seal that hasn't moved keeps its cover
    for k in changes["quiet"]:
        if known.get(k) == old["files"][k]["sha"]: known[k] = files[k]["sha"]
    seals.write_text(json.dumps(known, indent=0, sort_keys=True))
    for f in changes["failed"]: print("  not reachable:", f["file"], f["why"], f["url"][:110])
    for k in changes["new"] + changes["changed"]:
        if files[k].get("rate") is False: changes.setdefault("check", []).append(k); print("  new file without the expected rate, look at it:", k, files[k]["head"][:90])
    for k in changes.get("rates", []): print("  new rate on the city's own page only:", k)
    json.dump(changes, open(OUT / "changes.json", "w"), indent=1, ensure_ascii=False)
    return 10 if changes["changed"] or changes["quiet"] or changes.get("rates") or (old["files"] and changes["new"]) else 0
if __name__ == "__main__": sys.exit(main())
