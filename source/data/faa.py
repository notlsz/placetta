"""faa-log.jsonl -> site/js/faa.json: when the FAA's status page gave weather as the reason for slowing an airport, and between which readings we saw it."""
import json, os, re
from datetime import datetime, timezone
H=os.path.dirname(os.path.abspath(__file__)); W=re.compile(r"snow|ice|wind|ceil|vis|fog|thunder|storm|rain|weather|WX", re.I); out=[]; live={}
for l in open(f"{H}/faa-log.jsonl"):
    d=json.loads(l); t=datetime.fromtimestamp(d["got"],timezone.utc).isoformat().replace("+00:00","Z"); seen=set()
    for r in d["rows"]:
        if not W.search(r["why"]): continue
        why=re.sub(r"^WX:?\s*","",r["why"]).lower(); k=(r["a"],r["k"],why); seen.add(k)
        if k in live: live[k]["to"]=t; live[k]["avg"]=r.get("avg") or live[k]["avg"]
        else: live[k]=dict(a=r["a"],k=r["k"].strip(),why=why,avg=r.get("avg",""),**{"from":t,"to":t}); out.append(live[k])
    for k in [k for k in live if k not in seen]: del live[k]
json.dump(out,open(f"{H}/../site/js/faa.json","w"),separators=(",",":")); print(len(out),out)
