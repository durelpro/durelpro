#!/usr/bin/env bash
set -euo pipefail

PGDATA_DIR="${PGDATA_DIR:-.pgdata}"
PGSOCK_DIR="${PGSOCK_DIR:-/tmp/zapata-pg}"
PGPORT="${PGPORT:-5433}"
PGBIN="/usr/lib/postgresql/14/bin"

mkdir -p "$PGSOCK_DIR"

if ! pg_isready -h 127.0.0.1 -p "$PGPORT" -U zapata >/dev/null 2>&1; then
  rm -f "$PGDATA_DIR/postmaster.pid" "$PGSOCK_DIR/.s.PGSQL.$PGPORT" "$PGSOCK_DIR/.s.PGSQL.$PGPORT.lock"
  if [ ! -f "$PGDATA_DIR/PG_VERSION" ]; then
    mkdir -p "$PGDATA_DIR"
    "$PGBIN/initdb" --no-sync -D "$PGDATA_DIR" -U zapata --auth=trust --encoding=UTF8 --locale=C.UTF-8 >/dev/null
  fi
  "$PGBIN/pg_ctl" -D "$PGDATA_DIR" -l "$PGSOCK_DIR/postgres.log" -o "-F -k $PGSOCK_DIR -p $PGPORT -h 127.0.0.1" start
  for _ in $(seq 1 20); do
    pg_isready -h 127.0.0.1 -p "$PGPORT" -U zapata >/dev/null 2>&1 && break
    sleep 0.25
  done
  STARTED_BY_SCRIPT=1
else
  STARTED_BY_SCRIPT=0
fi

cleanup() {
  if [ "$STARTED_BY_SCRIPT" -eq 1 ]; then
    "$PGBIN/pg_ctl" -D "$PGDATA_DIR" -m fast stop >/dev/null 2>&1 || true
  fi
}
trap cleanup EXIT

"$PGBIN/createdb" -h "$PGSOCK_DIR" -p "$PGPORT" -U zapata zapata_shop 2>/dev/null || true

eval "$@"
