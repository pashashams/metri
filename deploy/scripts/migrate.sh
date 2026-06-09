#!/usr/bin/env bash
# Run migrations + clear cache, then restart Frappe services.
#   ENV_FILE=deploy/.env.production deploy/scripts/migrate.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"
: "${FRAPPE_SITE_NAME:?set FRAPPE_SITE_NAME}"

log "Migrating $FRAPPE_SITE_NAME"
bench_run "bench --site $FRAPPE_SITE_NAME migrate && bench --site $FRAPPE_SITE_NAME clear-cache"

log "Restarting Frappe services"
"${COMPOSE[@]}" restart frappe-backend frappe-worker-short frappe-worker-long frappe-scheduler

log "Migration complete"
