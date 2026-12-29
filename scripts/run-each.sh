#!/usr/bin/env bash
# Runs every npm script named, all of them even when one fails, and says each failure. For a branch's own full check,
# where stopping at the first failure (as ci.yml does) would take a run for every one.
#   bash scripts/run-each.sh test:home test:map ...
set -u
bad=0
for t in "$@"; do
  if npm run -s "$t" > /tmp/each 2>&1; then echo "ok   $t"; else bad=1; echo "FAILED $t"; { grep -aE "FAIL|not ok|Error|expected|actual" /tmp/each | head -12; tail -n 12 /tmp/each; } | cut -c1-300 | sed "s/^/  FAILED in $t: /"; fi
done
exit $bad
