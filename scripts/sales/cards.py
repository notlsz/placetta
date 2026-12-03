"""Franchise filings from Minnesota's public CARDS database (cards.web.commerce.state.mn.us): search a brand, find its
latest disclosure document (FDD), download it and turn it to text. Every franchisor selling in Minnesota files one each
year; Item 20 and its exhibits list current franchisees and those who signed but have not opened, with contacts.
Used by scripts/sales/leads.py. Read-only: it only fetches public filings."""
import html, os, re, subprocess, sys, urllib.parse

BASE = "https://cards.web.commerce.state.mn.us"
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
FDD_TYPES = ("Clean FDD", "Final FDD", "Revised FDD - Clean")


def curl(url, out=None):
    url = url.replace("{", "%7B").replace("}", "%7D")  # the site refuses raw braces
    cmd = ["curl", "-sL", "--max-time", "180", "-A", UA, "-e", BASE + "/franchise-registrations", url]
    if out:
        return subprocess.run(cmd + ["-o", out, "-w", "%{http_code}"], capture_output=True, text=True).stdout
    return subprocess.run(cmd, capture_output=True, text=True, errors="ignore").stdout


def search(name, field="franchiseName"):
    """Every filed document for a franchise name (or franchisor), newest year first."""
    t = curl(f"{BASE}/franchise-registrations?doSearch=true&{field}={urllib.parse.quote(name)}")
    rows = []
    for r in re.findall(r"<tr[^>]*>(.*?)</tr>", t, re.S):
        cells = [html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", c))).strip() for c in re.findall(r"<td[^>]*>(.*?)</td>", r, re.S)]
        link = re.findall(r'href="([^"]*documents[^"]*)"', r)
        if len(cells) >= 8 and link:
            rows.append({"doc": cells[0], "franchisor": cells[1], "name": cells[2], "type": cells[3], "year": cells[4], "file": cells[5], "received": cells[7], "url": BASE + html.unescape(link[0])})
    return sorted(rows, key=lambda x: (x["year"], x["received"][-4:] + x["received"][:5]), reverse=True)


def latest_fdd(rows):
    for want in FDD_TYPES:
        for r in rows:
            if r["type"] == want:
                return r
    return None


def text_of(row, cache):
    """The filing as text (pdftotext -layout), cached by its document number."""
    os.makedirs(cache, exist_ok=True)
    pdf, txt = os.path.join(cache, row["doc"] + ".pdf"), os.path.join(cache, row["doc"] + ".txt")
    if not os.path.exists(txt):
        code = curl(row["url"], pdf)
        if not code.startswith("200"):
            raise RuntimeError(f"{row['doc']}: download answered {code}")
        subprocess.run(["pdftotext", "-layout", pdf, txt], check=True)
    return open(txt, encoding="utf-8", errors="ignore").read()


if __name__ == "__main__":
    for q in sys.argv[1:]:
        rows = search(q)
        f = latest_fdd(rows)
        names = sorted({(r["name"], r["franchisor"]) for r in rows})[:4]
        print(f"{q:28} {len(rows):4} docs", (f"latest {f['type']} {f['year']} ({f['received']})" if f else "no FDD"), names[:2])
