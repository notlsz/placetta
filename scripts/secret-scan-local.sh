#!/usr/bin/env bash
# CI's secret scan (the "security" job in .github/workflows/ci.yml: gitleaks over what the push adds, with
# .github/gitleaks.toml), run here over the commits about to be pushed. scripts/ci-local.mjs runs it with the rest.
#
# It was missing here on 2026-12-17: a vendored repository (trip/) went to main with a line the Stripe rule matches
# ('sk_test_placeholder', a placeholder), nothing local had read it, and the security job went red (docs/LESSONS.md).
# Skips itself, saying so, where gitleaks isn't installed:
#   go install -ldflags "-X github.com/zricethezav/gitleaks/v8/version.Version=v8.30.1" github.com/zricethezav/gitleaks/v8@v8.30.1
set -u
bin=$(command -v gitleaks 2>/dev/null || true)
if [ -z "$bin" ] && command -v go >/dev/null 2>&1 && [ -x "$(go env GOPATH)/bin/gitleaks" ]; then bin="$(go env GOPATH)/bin/gitleaks"; fi
if [ -z "$bin" ]; then echo "secret scan: skipped, gitleaks is not installed here (the install line is at the top of scripts/secret-scan-local.sh)"; exit 0; fi
base=$(git merge-base origin/main HEAD 2>/dev/null || true)
if [ -z "$base" ]; then echo "secret scan: skipped, no origin/main to compare with"; exit 0; fi
if [ "$base" = "$(git rev-parse HEAD)" ]; then echo "secret scan: nothing new since origin/main"; exit 0; fi
exec "$bin" git --config .github/gitleaks.toml --redact --no-banner --max-target-megabytes 5 --log-opts="$base..HEAD" -v .
