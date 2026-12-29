#!/usr/bin/env python3
"""Reads only the sentences nobody has read yet, sites side by side, and adds them to the log and the checks the app claims
from. `npm run proof:read` reads every sentence one after another and takes most of an hour; the 130 that came with ten new
countries took a CI job past twenty-five minutes, because a slow ministry holds everyone behind it (2026-12-29).
  proof-new.py <every proof, from proof-dump.ts> [how many at once]"""
import importlib.util, json, os, shutil, subprocess, sys, tempfile, urllib.parse

here = os.path.dirname(os.path.abspath(__file__))
LOG, CHECKS, READ = os.path.join(here, "proof-log.json"), os.path.join(here, "..", "..", "src", "forms", "proofChecks.json"), os.path.join(here, "proof-read.py")
spec = importlib.util.spec_from_file_location("proof_read", READ); reader = importlib.util.module_from_spec(spec); spec.loader.exec_module(reader)


def main():
    log = json.load(open(LOG)); had = {(e["id"], e["read"], e["quote"]) for e in log if e.get("found")}
    new = [p for p in json.load(open(sys.argv[1])) if (p["id"], p["read"], p["quote"]) not in had]
    n = int(sys.argv[2]) if len(sys.argv) > 2 else 16
    if not new:
        return print("every sentence has been read")
    sites = {}
    for p in new:
        sites.setdefault(urllib.parse.urlparse(p["read"]).hostname, []).append(p)
    # one site stays in one line, so no agency is asked by two readers at once
    lines = [[] for _ in range(min(n, len(sites)))]
    for ps in sorted(sites.values(), key=len, reverse=True):
        min(lines, key=len).extend(ps)
    tmp = tempfile.mkdtemp(); runs = []
    for k, ps in enumerate(lines):
        json.dump(ps, open(f"{tmp}/{k}.json", "w")); shutil.copy(LOG, f"{tmp}/{k}.log.json")
        runs.append(subprocess.Popen([sys.executable, "-I", READ, f"{tmp}/{k}.json", f"{tmp}/{k}.log.json", f"{tmp}/{k}.checks.json"], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True))
    failed = [r.communicate()[1][-600:] for r in runs if r.wait() != 0]
    got, mine = [], {(p["id"], p["read"], p["quote"]) for p in new}
    for k in range(len(lines)):
        got += [e for e in json.load(open(f"{tmp}/{k}.log.json")) if (e["id"], e["read"], e["quote"]) in mine]
    found = [e for e in got if e["found"]]; keys = {(e["id"], e["read"], e["quote"]) for e in found}
    # only what was found is kept: a sentence nobody found is written down nowhere, so its row claims nothing
    json.dump([e for e in log if (e["id"], e["read"], e["quote"]) not in keys] + found, open(LOG, "w"), indent=1, ensure_ascii=False)
    checks = json.load(open(CHECKS))
    for e in found:
        k = reader.proof_key(e["read"], e["quote"]); checks[k] = max(checks.get(k, ""), e["checked"])
    json.dump(dict(sorted(checks.items())), open(CHECKS, "w"), indent=0, ensure_ascii=False)
    print(f"{len(new)} new sentences on {len(sites)} sites: {len(found)} found on their page today, {len(got) - len(found)} not:")
    for e in got:
        if not e["found"]:
            print(f"  {e['id']}: {e.get('note', '')} {e['read']}")
    for f in failed:
        print("a reader stopped:", f)


main()
