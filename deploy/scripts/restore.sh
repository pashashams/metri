#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# DESTRUCTIVE: restore a site from a backup. Refuses to run without explicit
# confirmation. ALWAYS take a fresh backup first (deploy/scripts/backup.sh).
#
#   CONFIRM_RESTORE=YES \
#   BACKUP_SQL=/path/in/container/to/database.sql.gz \
#   ENV_FILE=deploy/.env.production \
#   deploy/scripts/restore.sh
#
# Put the backup file inside the frappe_sites volume (e.g. under
# sites/<site>/private/backups) so the backend container can read it, and pass
# its in-container path as BACKUP_SQL.
# ---------------------------------------------------------------------------
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"
: "${FRAPPE_SITE_NAME:?set FRAPPE_SITE_NAME}"

if [ "${CONFIRM_RESTORE:-}" != "YES" ]; then
  echo "Refusing to restore: set CONFIRM_RESTORE=YES to proceed." >&2
  exit 1
fi
if [ -z "${BACKUP_SQL:-}" ]; then
  echo "ERROR: set BACKUP_SQL to the in-container path of the database backup (.sql.gz)." >&2
  exit 1
fi

log "Restoring $FRAPPE_SITE_NAME from $BACKUP_SQL (DESTRUCTIVE)"
bench_run "bench --site $FRAPPE_SITE_NAME --force restore '$BACKUP_SQL' \
  --db-root-password '$MYSQL_ROOT_PASSWORD'"

log "Migrate + clear-cache after restore"
bench_run "bench --site $FRAPPE_SITE_NAME migrate && bench --site $FRAPPE_SITE_NAME clear-cache"

log "Restore complete"
