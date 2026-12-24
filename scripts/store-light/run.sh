#!/bin/bash
# The light in the store, worked out again: npm run store:light [samples]. README.md says when and what it needs.
set -euo pipefail
cd "$(dirname "$0")/../.."; SAMPLES="${1:-160}"; AT="$(mktemp -d)"; trap 'rm -rf "$AT"' EXIT
npx esbuild scripts/store-light/export.ts --bundle --platform=node --format=esm --outfile="$AT/export.mjs" --log-level=error
node "$AT/export.mjs" "$AT"
python3 -W ignore scripts/store-light/light.py "$AT" bake "$AT/light" "$SAMPLES"
mkdir -p src/road/light; python3 scripts/store-light/clean.py "$AT" "$AT/light" src/road/light
