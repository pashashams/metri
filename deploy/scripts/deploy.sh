#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# Build + bring up the stack, create the site/app if missing, migrate, and
# run a health check. Idempotent: safe to re-run for updates.
#
#   ENV_FILE=deploy/.env.production deploy/scripts/deploy.sh
# ---------------------------------------------------------------------------
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"

: "${FRAPPE_SITE_NAME:?set FRAPPE_SITE_NAME in the env file}"
: "${MYSQL_ROOT_PASSWORD:?set MYSQL_ROOT_PASSWORD in the env file}"
: "${FRAPPE_ADMIN_PASSWORD:?set FRAPPE_ADMIN_PASSWORD in the env file}"

log "Building images"
"${COMPOSE[@]}" build

log "Starting data stores"
"${COMPOSE[@]}" up -d mariadb redis-cache redis-queue
wait_for_mariadb

log "Starting Frappe backend"
"${COMPOSE[@]}" up -d frappe-backend
sleep 8

log "Creating site if missing: $FRAPPE_SITE_NAME"
bench_run "[ -d sites/$FRAPPE_SITE_NAME ] || bench new-site --no-mariadb-socket \
  --db-root-password '$MYSQL_ROOT_PASSWORD' --admin-password '$FRAPPE_ADMIN_PASSWORD' \
  --mariadb-user-host-login-scope='%' $FRAPPE_SITE_NAME"

log "Installing melkmetri_core if missing"
bench_run "bench --site $FRAPPE_SITE_NAME list-apps | grep -qw melkmetri_core || \
  bench --site $FRAPPE_SITE_NAME install-app melkmetri_core"

log "Enforcing production site config (no developer/demo/test)"
bench_run "bench --site $FRAPPE_SITE_NAME set-config developer_mode 0 && \
  bench --site $FRAPPE_SITE_NAME set-config melkmetri_demo 0 && \
  bench --site $FRAPPE_SITE_NAME set-config allow_tests 0"

log "Building assets + migrate + clear-cache"
bench_run "bench build && bench --site $FRAPPE_SITE_NAME migrate && \
  bench --site $FRAPPE_SITE_NAME clear-cache && bench use $FRAPPE_SITE_NAME"

log "Starting workers, scheduler, frontend, nginx"
"${COMPOSE[@]}" up -d

log "Health check"
ENV_FILE="$ENV_FILE" COMPOSE_OVERRIDE="$COMPOSE_OVERRIDE" "$DEPLOY_DIR/scripts/healthcheck.sh" || true

log "Done. App: http://localhost:${HTTP_PORT:-80}/  (configure DNS + TLS for $DOMAIN)"
