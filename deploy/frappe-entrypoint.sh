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

# --- Phone-OTP / MeliPayamak (SMS) config -------------------------------
# Backend-only; written into the (global) site config so Python can read it via
# frappe.conf. Secrets never reach the frontend. OTP_DEV_MODE must be 0 in
# production (no real SMS is sent while dev mode is on).
bench set-config -g otp_dev_mode "${OTP_DEV_MODE:-0}" >/dev/null 2>&1 || true
bench set-config -g otp_ttl_seconds "${OTP_TTL_SECONDS:-120}" >/dev/null 2>&1 || true
bench set-config -g otp_resend_cooldown_seconds "${OTP_RESEND_COOLDOWN_SECONDS:-60}" >/dev/null 2>&1 || true
bench set-config -g otp_max_sends_per_phone_per_hour "${OTP_MAX_SENDS_PER_PHONE_PER_HOUR:-5}" >/dev/null 2>&1 || true
bench set-config -g otp_max_verify_attempts "${OTP_MAX_VERIFY_ATTEMPTS:-5}" >/dev/null 2>&1 || true
bench set-config -g otp_hash_secret "${OTP_HASH_SECRET:-}" >/dev/null 2>&1 || true
bench set-config -g melipayamak_enabled "${MELIPAYAMAK_ENABLED:-0}" >/dev/null 2>&1 || true
bench set-config -g melipayamak_api_token "${MELIPAYAMAK_API_TOKEN:-}" >/dev/null 2>&1 || true
bench set-config -g melipayamak_username "${MELIPAYAMAK_USERNAME:-}" >/dev/null 2>&1 || true
bench set-config -g melipayamak_password "${MELIPAYAMAK_PASSWORD:-}" >/dev/null 2>&1 || true
bench set-config -g melipayamak_from "${MELIPAYAMAK_FROM:-}" >/dev/null 2>&1 || true
bench set-config -g melipayamak_pattern_code "${MELIPAYAMAK_PATTERN_CODE:-}" >/dev/null 2>&1 || true
bench set-config -g melipayamak_otp_var_name "${MELIPAYAMAK_OTP_VAR_NAME:-code}" >/dev/null 2>&1 || true

# Use the production site by default (once it has been created by deploy.sh).
if [ -n "${FRAPPE_SITE_NAME}" ] && [ -d "sites/${FRAPPE_SITE_NAME}" ]; then
  bench use "${FRAPPE_SITE_NAME}" >/dev/null 2>&1 || true
fi

exec "$@"
