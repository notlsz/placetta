#!/usr/bin/env bash
# Push to main only from a tree whose checks passed after the rebase.
#
#   scripts/push.sh "npm run -s test:seo" ["npm run -s test:lessons" ...]
#
# Fetches origin/main, rebases onto it, then runs every check given (each on its own, never piped, so its exit code
# is the one that counts) on the rebased tree, and pushes only when all of them pass. A rebase that brings in other
# sessions' commits can bring in new checks or new generated files, so checks run before it say nothing about what
# is pushed (docs/LESSONS.md, 2026-12-06). With no check given it refuses.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
[ "$#" -gt 0 ] || { echo "push.sh: name the checks to run after the rebase, e.g. \"npm run -s test:seo\"" >&2; exit 2; }
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "push.sh: commit or stash your changes first" >&2; exit 2; }

for attempt in 1 2 3; do
  git fetch -q origin main
  before=$(git rev-parse origin/main)
  git rebase -q origin/main
  for check in "$@"; do
    echo "push.sh: $check"
    if ! bash -c "$check"; then echo "push.sh: '$check' failed on the rebased tree; nothing pushed" >&2; exit 1; fi
  done
  # a check that regenerates files (npm run seo) must leave nothing behind: commit it, don't push around it
  [ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "push.sh: the checks changed tracked files; commit them, then run again" >&2; git status --short >&2; exit 1; }
  git fetch -q origin main
  if [ "$(git rev-parse origin/main)" != "$before" ]; then echo "push.sh: main moved while checking; again"; continue; fi
  git push -q origin HEAD:main && { echo "push.sh: pushed $(git rev-parse --short HEAD)"; exit 0; }
done
echo "push.sh: main kept moving; nothing pushed" >&2; exit 1
