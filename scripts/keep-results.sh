#!/usr/bin/env bash
# Commits the named files on top of the branch as it stands now, from a CI checkout that may be shallow, behind, or hold
# other changes. `git pull --rebase` refused all three (the rehearsal fleet's first two runs, 2026-12-29).
#   scripts/keep-results.sh "<message>" <file or folder>...
set -euo pipefail
msg=$1; shift
[ $# -gt 0 ] || { echo "nothing new to keep"; exit 0; }
keep=$(mktemp -d)
tar cf "$keep/kept.tar" "$@"
git config user.name "Claude"; git config user.email "noreply@anthropic.com"
for try in 1 2 3; do
  git fetch -q --depth=1 origin "$GITHUB_REF_NAME"
  git checkout -q -f -B kept FETCH_HEAD
  tar xf "$keep/kept.tar"
  git add -- "$@"
  git diff --cached --quiet && { echo "nothing new to keep"; exit 0; }
  git commit -qm "$msg"
  if git push -q origin "HEAD:$GITHUB_REF_NAME" 2>"$keep/err"; then echo "kept: $(git rev-parse --short HEAD)"; exit 0; fi
  sleep $((try * 5))
done
echo "::error title=results not kept::$(tail -c 1500 "$keep/err" | tr '\n' ' ')"; exit 1
