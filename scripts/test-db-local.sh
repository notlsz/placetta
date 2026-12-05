#!/bin/bash
# CI's database job, here: a throwaway Postgres (15 or newer, from the system's own packages), every migration applied
# and every database test run against it (scripts/test-db.sh), then the cluster is removed. npm run test:ci-local runs
# it when Postgres is installed (Dec 4: a migration's change broke two database tests, and nothing local ran them).
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=""
for v in 17 16 15; do [ -x "/usr/lib/postgresql/$v/bin/initdb" ] && { BIN="/usr/lib/postgresql/$v/bin"; break; }; done
[ -z "$BIN" ] && { echo "no Postgres 15+ here: skipped (CI's database job runs it)"; exit 0; }
DIR=$(mktemp -d /tmp/placetta-db-XXXXXX)
as_pg() { if [ "$(id -u)" = 0 ]; then runuser -u postgres -- "$@"; else "$@"; fi; }
[ "$(id -u)" = 0 ] && chown postgres "$DIR"
PORT=$((54000 + RANDOM % 1000))
cleanup() { as_pg "$BIN/pg_ctl" -D "$DIR/data" stop -m fast >/dev/null 2>&1 || true; rm -rf "$DIR"; }
trap cleanup EXIT
as_pg "$BIN/initdb" -D "$DIR/data" -U postgres --auth=trust -E UTF8 --locale=C >/dev/null
as_pg "$BIN/pg_ctl" -D "$DIR/data" -o "-p $PORT -k $DIR -c listen_addresses=''" -l "$DIR/log" -w start >/dev/null
PGHOST="$DIR" PGPORT="$PORT" PGUSER=postgres TEST_DB="placetta_test_$PORT" bash scripts/test-db.sh
