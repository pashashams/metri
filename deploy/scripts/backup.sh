#!/usr/bin/env bash
# Take a Frappe backup (DB + files) and copy it to a timestamped host folder.
#   ENV_FILE=deploy/.env.production BACKUP_DIR=/srv/backups deploy/scripts/backup.sh
source "$(dirname "${BASH_SOURCE[0]}")/_common.sh"
: "${FRAPPE_SITE_NAME:?set FRAPPE_SITE_NAME}"

TS="$(date +%Y%m%d-%H%M%S)"
DEST="${BACKUP_DIR:-$DEPLOY_DIR/backups}/$TS"
mkdir -p "$DEST"

log "Creating Frappe backup (with files)"
bench_run "bench --site $FRAPPE_SITE_NAME backup --with-files"

log "Copying backup artifacts to $DEST"
"${COMPOSE[@]}" cp \
  "frappe-backend:/home/frappe/frappe-bench/sites/$FRAPPE_SITE_NAME/private/backups/." "$DEST/"

log "Backup stored at: $DEST"
ls -1 "$DEST" || true
