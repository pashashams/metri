#!/usr/bin/env bash
# Shared helpers sourced by the other deploy scripts.
set -euo pipefail

DEPLOY_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${ENV_FILE:-$DEPLOY_DIR/.env.production}"
# Compose files: base + (production override by default; override with COMPOSE_OVERRIDE).
COMPOSE_OVERRIDE="${COMPOSE_OVERRIDE:-$DEPLOY_DIR/docker-compose.production.yml}"

if [ ! -f "$ENV_FILE" ]; then
  echo "ERROR: env file not found: $ENV_FILE (copy deploy/.env.example and fill it in)" >&2
  exit 1
fi

# shellcheck disable=SC1090
set -a; source "$ENV_FILE"; set +a

COMPOSE=(docker compose -f "$DEPLOY_DIR/docker-compose.yml" -f "$COMPOSE_OVERRIDE" --env-file "$ENV_FILE")
BENCH_EXEC=("${COMPOSE[@]}" exec -T frappe-backend bash -lc)

log() { echo "==> $*"; }

bench_run() { "${BENCH_EXEC[@]}" "cd /home/frappe/frappe-bench && $1"; }

wait_for_mariadb() {
  log "Waiting for MariaDB to become healthy..."
  for _ in $(seq 1 60); do
    if "${COMPOSE[@]}" exec -T mariadb healthcheck.sh --connect >/dev/null 2>&1; then
      return 0
    fi
    sleep 3
  done
  echo "ERROR: MariaDB did not become healthy in time" >&2
  return 1
}
