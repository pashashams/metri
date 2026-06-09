#!/usr/bin/env bash
# Check that every tier is alive. Exit non-zero if any check fails.
#   ENV_FILE=deploy/.env.production deploy/scripts/healthcheck.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

fail=0
check() { if eval "$2" >/dev/null 2>&1; then echo "  OK   $1"; else echo "  FAIL $1"; fail=1; fi; }

echo "Health check:"
check "MariaDB"            '"${COMPOSE[@]}" exec -T mariadb healthcheck.sh --connect'
check "Redis cache"       '"${COMPOSE[@]}" exec -T redis-cache redis-cli ping'
check "Redis queue"       '"${COMPOSE[@]}" exec -T redis-queue redis-cli ping'
check "Frappe ping"       'bench_run "curl -fsS http://localhost:8000/api/method/ping"'
check "Homepage API"      'bench_run "curl -fsS http://localhost:8000/api/method/melkmetri_core.api.public.get_homepage_data"'
check "Frontend (nginx)"  'curl -fsS "http://localhost:${HTTP_PORT:-80}/"'

if [ "$fail" -ne 0 ]; then echo "Health check FAILED"; exit 1; fi
echo "All healthy."
