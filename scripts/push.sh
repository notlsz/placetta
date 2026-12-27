#!/usr/bin/env bash
# Push to main only from a tree on which everything CI runs passed, after the rebase.
#
#   scripts/push.sh ["npm run -s seo" ...]
#
# Fetches origin/main, rebases onto it, runs any commands given first (each on its own, never piped, so its exit code
# is the one that counts; a generator like `npm run seo` goes here), then `npm run test:ci-local`: every `npm run test:*`
# step in .github/workflows/ci.yml, the type check and the generated files' checks, read from CI's own file. It pushes
# only when all of them pass. A rebase that brings in other sessions' commits can bring in new checks or new generated
# files, so checks run before it say nothing about what is pushed (docs/LESSONS.md, 2026-12-06).
#
# Until 2026-12-07 the caller named the checks, and a push that named seven of them (not test:edges) broke main for 25
# minutes and held every deploy (docs/LESSONS.md, 2026-12-07): a list kept by hand drifts from CI's, as the 2026-12-04
# lesson already said. Now CI's whole list always runs; PUSH_SKIP="test:crash,test:touch" leaves out the browser ones
# where Playwright can't run, and says so.
#
# The browser suites run in GitHub's own Chromium with GitHub's fonts (scripts/like-github.sh): on 2026-12-26 two pushes in a
# row passed here in a newer browser, failed there, and Odelia's server waited half a day. Where they can't be had, it says so.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "push.sh: commit or stash your changes first" >&2; exit 2; }
if . scripts/like-github.sh; then echo "push.sh: on GitHub's own browser and fonts"; else echo "push.sh: on this machine's browser and fonts, not GitHub's: a word that fits here may be cut there"; fi

for attempt in 1 2 3; do
  git fetch -q origin main
  before=$(git rev-parse origin/main)
  git rebase -q origin/main
  for check in "$@"; do
    echo "push.sh: $check"
    if ! bash -c "$check"; then echo "push.sh: '$check' failed on the rebased tree; nothing pushed" >&2; exit 1; fi
  done
  echo "push.sh: npm run test:ci-local${PUSH_SKIP:+ (skipping $PUSH_SKIP)}"
  if ! npm run -s test:ci-local -- ${PUSH_SKIP:+--skip "$PUSH_SKIP"}; then echo "push.sh: CI's checks failed on the rebased tree; nothing pushed" >&2; exit 1; fi
  # a check that regenerates files (npm run seo) must leave nothing behind: commit it, don't push around it
  [ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "push.sh: the checks changed tracked files; commit them, then run again" >&2; git status --short >&2; exit 1; }
  git fetch -q origin main
  if [ "$(git rev-parse origin/main)" != "$before" ]; then echo "push.sh: main moved while checking; again"; continue; fi
  # PLACETTA_PUSH tells .githooks/pre-push this push came from here, after the checks above
  PLACETTA_PUSH=checked git push -q origin HEAD:main && { echo "push.sh: pushed $(git rev-parse --short HEAD)"; exit 0; }
done
echo "push.sh: main kept moving; nothing pushed" >&2; exit 1
