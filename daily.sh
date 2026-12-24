#!/usr/bin/env bash
# The company's day, start to finish. Needs python (pypdf pikepdf pymupdf numpy pillow opencc-python-reimplemented) and node.
#   bash daily.sh            read every official file, rebuild what changed, prove it, leave the result in site/
# The caller commits site/ and official/library.json, and then visits /go once, which writes to the buyers whose signs changed.
set -euo pipefail; cd "$(dirname "$0")"
code=0; python3 engine/library.py | tee out/library.txt || code=$?
if [ "$code" = 2 ]; then echo "The agencies' sites mostly didn't answer. Yesterday's files stay up."; exit 0; fi
[ "$code" = 0 ] || [ "$code" = 10 ] || exit "$code"
if [ "$code" = 10 ]; then python3 engine/slim.py $(python3 -c "import json; c=json.load(open('out/changes.json')); print(*(c['new']+c['changed']+c['quiet']))"); fi
python3 engine/build.py; python3 tests/seals.py                  # no government seal on a picture the shop sells from
if [ "$code" = 10 ]; then python3 engine/words.py && node engine/shop.mjs --live; fi
for f in rules.js lock.js; do cmp -s site/$f server/post-no-fines/$f || { echo "the checkout has an old $f"; exit 1; }; done
node tests/rules.mjs && node --no-warnings server/tests/run.mjs
python3 - <<'P'
import json; c=json.load(open("out/changes.json")); print("changed:", ", ".join(c["changed"]) or "nothing"); print("new:", ", ".join(c["new"]) or "nothing"); print("look at these by eye:", ", ".join(c.get("check", [])) or "nothing"); print("couldn't read today:", len(c["failed"]))
P
