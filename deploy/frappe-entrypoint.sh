#!/bin/bash
# ---------------------------------------------------------------------------
# Frappe container entrypoint. Wires service hosts into the (volume-backed)
# common_site_config, ensures the sites volume is seeded, sets the default
# site, then execs the requested process (gunicorn / worker / scheduler).
# ---------------------------------------------------------------------------
set -e

BENCH_DIR=/home/frappe/frappe-bench
cd "$BENCH_DIR"

# The named `sites` volume mounts OVER the image's baked sites/ on first run —
# (re)seed the minimum scaffolding so bench commands work.
if [ ! -f sites/apps.txt ]; then
  printf 'frappe\nmelkmetri_core\n' > sites/apps.txt
fi

# Idempotently point the bench at the compose service hosts.
bench set-config -g db_host "${DB_HOST:-mariadb}" >/dev/null 2>&1 || true
bench set-config -g redis_cache "${REDIS_CACHE_URL:-redis://redis-cache:6379}" >/dev/null 2>&1 || true
bench set-config -g redis_queue "${REDIS_QUEUE_URL:-redis://redis-queue:6379}" >/dev/null 2>&1 || true
bench set-config -g redis_socketio "${REDIS_QUEUE_URL:-redis://redis-queue:6379}" >/dev/null 2>&1 || true
# Hard production guarantees (never developer/demo/test in this image).
bench set-config -g developer_mode 0 >/dev/null 2>&1 || true
# Serve the default site for any Host header — required because the Next.js BFF
# calls this backend internally as http://frappe-backend:8000 (Host won't match
# the site name).
bench set-config -g serve_default_site true >/dev/null 2>&1 || true

# Use the production site by default (once it has been created by deploy.sh).
if [ -n "${FRAPPE_SITE_NAME}" ] && [ -d "sites/${FRAPPE_SITE_NAME}" ]; then
  bench use "${FRAPPE_SITE_NAME}" >/dev/null 2>&1 || true
fi

exec "$@"
