#!/usr/bin/env bash
# Vercel's "ignored build step" (vercel.json ignoreCommand): exit 0 skips the build, exit 1 builds.
#
# Every push to main was a build of the whole site (6,760 guides, 1.4 GB out): 78 hours of build CPU and 56 GB of
# stored deployments in 30 days, most of them for pushes that changed only notes, tests or the server functions
# (docs/LESSONS.md, 2026-12-12). A push that changes nothing the site is built from is not built. The same list as
# .github/workflows/deploy-site.yml.
#
# It fails open: whenever it can't tell (no last deployment, a shallow clone that doesn't reach it, any error) it builds.
set -u
last="${VERCEL_GIT_PREVIOUS_SHA:-}"
if [ -z "$last" ]; then echo "no last deployment known: building"; exit 1; fi
if ! git cat-file -e "$last^{commit}" 2>/dev/null; then
  git fetch -q --depth=200 origin "${VERCEL_GIT_COMMIT_REF:-main}" 2>/dev/null || true
  if ! git cat-file -e "$last^{commit}" 2>/dev/null; then echo "the last deployment ($last) isn't in this clone: building"; exit 1; fi
fi
changed=$(git diff --name-only "$last" HEAD 2>/dev/null) || { echo "couldn't compare with $last: building"; exit 1; }
site=$(printf '%s\n' "$changed" | grep -Ev '^(docs/|supabase/|worker/|\.github/|scripts/(probe|eval|e2e|fixtures)/|scripts/[^/]*-test\.(ts|mjs)$|[^/]*\.md$)' || true)
if [ -z "$site" ]; then echo "nothing the site is built from changed since $last: not building"; exit 0; fi
echo "the site changed since $last ($(printf '%s\n' "$site" | wc -l | tr -d ' ') files): building"; exit 1
