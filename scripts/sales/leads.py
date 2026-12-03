"""Leads from a brand's franchise disclosure document: the franchisees who signed but have not opened (they need licenses
now), the operators who run three or more stores (renewals, and their next opening), and the head office's own people.
The filing's lists differ brand to brand, so this finds the sections and the repeated contacts and prints them compactly
for a person or an agent to read; it does not guess a name it cannot see. python3 scripts/sales/leads.py <cache> <brand>..."""
import collections, json, re, sys
from cards import latest_fdd, search, text_of

PHONE = re.compile(r"\(?\b\d{3}\)?[\s.\-]\d{3}[\s.\-]\d{4}\b")
EMAIL = re.compile(r"[\w.+\-]+@[\w\-]+\.[\w.\-]+")
NOT_OPEN = re.compile(r"(not\s+yet\s+open|not\s+yet\s+opened|signed[^\n]{0,80}not[^\n]{0,20}open|unopened|outlets?\s+not\s+opened|have\s+not\s+(yet\s+)?opened)", re.I)
HEAD = re.compile(r"^\s*(EXHIBIT\s+[A-Z0-9\-]+|ITEM\s+\d+|LIST OF|STATE (ADDENDA|EFFECTIVE)|FINANCIAL STATEMENTS|RECEIPT)\b", re.I)


def sections(text, pat, lines_after=70, min_contacts=1):
    """Blocks of the filing that follow a heading matching pat and hold at least one phone or email."""
    lines, out, seen = text.split("\n"), [], -1
    for i, l in enumerate(lines):
        if i <= seen or not pat.search(l) or len(l.strip()) > 220:
            continue
        block = []
        for j in range(i + 1, min(len(lines), i + 1 + lines_after)):
            if j > i + 3 and HEAD.match(lines[j]) and not NOT_OPEN.search(lines[j]):
                break
            if lines[j].strip():
                block.append(re.sub(r"\s{2,}", " | ", lines[j].strip()))
        if sum(1 for b in block if PHONE.search(b) or EMAIL.search(b)) >= min_contacts:
            out.append((l.strip()[:140], block)); seen = i + len(block)
    return out


def multi_unit(text, least=3):
    """Contacts (a phone or an email) that appear on three or more lines of the filing: one operator, several stores."""
    by = collections.defaultdict(list)
    for l in text.split("\n"):
        keys = {re.sub(r"\D", "", p)[-10:] for p in PHONE.findall(l)} | {e.lower() for e in EMAIL.findall(l)}
        for k in keys:
            by[k].append(re.sub(r"\s{2,}", " | ", l.strip())[:170])
    return sorted(((k, v) for k, v in by.items() if len(v) >= least), key=lambda kv: -len(kv[1]))


def item(text, n, span=60):
    """The start of Item n (Item 2: the franchisor's people; Item 20: outlets and franchisee information)."""
    ms = [m for m in re.finditer(rf"^\s*ITEM\s+{n}\b[^\n]*$", text, re.M | re.I)]
    if not ms:
        return []
    m = ms[1] if len(ms) > 1 else ms[0]  # the first is the table of contents
    return [re.sub(r"\s{2,}", " | ", l.strip()) for l in text[m.start():].split("\n")[:span] if l.strip()]


if __name__ == "__main__":
    cache, brands = sys.argv[1], sys.argv[2:]
    for b in brands:
        field = "franchisor" if b.startswith("franchisor:") else "franchiseName"
        rows = search(b.split(":", 1)[-1], field)
        f = latest_fdd(rows)
        if not f:
            print(f"\n##### {b}: no disclosure document on file"); continue
        t = text_of(f, cache)
        print(f"\n##### {b}: {f['name']} / {f['franchisor']} | {f['type']} {f['year']} received {f['received']} | {f['url']} | {len(t)//1000}k chars")
        print("-- Item 2:"); print("\n".join(item(t, 2, 22)[:int(__import__("os").environ.get("I2", "18"))]))
        ns = sections(t, NOT_OPEN)
        print(f"-- signed, not open: {len(ns)} section(s)")
        for h, blk in ns[:3]:
            print("  >", h); print("\n".join("    " + x[:210] for x in blk[:int(__import__("os").environ.get("NO", "45"))]))
        mu = multi_unit(t)
        print(f"-- contacts on 3+ lines: {len(mu)}")
        for k, v in mu[:int(__import__("os").environ.get("MU", "10"))]:
            print(f"  {k} x{len(v)}: {v[0][:150]}")
