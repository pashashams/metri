# Melk Metri — Deployment

Production-shaped Docker stack: **Nginx → Next.js (with same-origin BFF) → Frappe** (+ workers, scheduler, Redis ×2, MariaDB). This folder contains only deployment files, scripts and docs — **no live deployment is performed here.**

> Architecture preserved from the app: the browser only ever talks to the
> frontend origin. The Next.js BFF (`/api/frappe/*`, `/api/auth/*`) calls Frappe
> server-side via `FRAPPE_BASE_URL` (internal network) — that value never reaches
> the browser. Nginx additionally routes `/files/*`, `/assets/*`, `/api/method/*`
> straight to Frappe (downloads / assets).

## Layout

```
deploy/
  docker-compose.yml              # base: all services + volumes + healthchecks
  docker-compose.staging.yml      # override: localhost-exposed ports for debugging
  docker-compose.production.yml   # override: HTTPS/443, TLS mount, restart=always, logging
  Dockerfile.frontend             # Next.js multi-stage standalone image
  Dockerfile.frappe               # Frappe v15 + melkmetri_core image
  frappe-entrypoint.sh            # wires hosts/serve_default_site, then execs the process
  .env.example                    # env template (copy → .env.staging / .env.production)
  nginx/{nginx.conf,site.conf}    # reverse proxy
  scripts/{deploy,migrate,backup,restore,healthcheck}.sh   # + _common.sh
  scripts/{deploy,migrate,healthcheck}.ps1                  # Windows hosts
```

## Services & volumes

| Service | Role | Persistent volume |
| --- | --- | --- |
| `nginx` | TLS/reverse proxy | — |
| `frontend` | Next.js (port 3000) | — |
| `frappe-backend` | gunicorn web (port 8000) | `frappe_sites`, `frappe_logs` |
| `frappe-worker-short` | RQ worker (short,default) | `frappe_sites` |
| `frappe-worker-long` | RQ worker (long) | `frappe_sites` |
| `frappe-scheduler` | enqueues scheduled jobs | `frappe_sites` |
| `redis-cache` | cache | `redis_cache_data` |
| `redis-queue` | queue/broker | `redis_queue_data` |
| `mariadb` | database | `mariadb_data` |

Database/Redis data live in named volumes — never in the container layer.

## First run (staging)

```bash
cp deploy/.env.example deploy/.env.staging   # then edit: real domain + strong passwords, HTTP_PORT=8080
ENV_FILE=deploy/.env.staging COMPOSE_OVERRIDE=deploy/docker-compose.staging.yml \
  deploy/scripts/deploy.sh
```

`deploy.sh` builds images, starts data stores, **creates the site if missing**,
installs `melkmetri_core`, forces production config (`developer_mode=0`,
`melkmetri_demo=0`, `allow_tests=0`), builds assets, migrates, then starts
workers/scheduler/frontend/nginx and runs the health check. It is idempotent.

> First build needs **outbound internet** (Frappe clone + the Vazirmatn web font).

## Updates

```bash
ENV_FILE=deploy/.env.production deploy/scripts/migrate.sh   # bench migrate + clear-cache + restart
# or re-run deploy.sh after rebuilding images for app/frontend changes.
```

## Backup / restore

```bash
ENV_FILE=deploy/.env.production BACKUP_DIR=/srv/backups deploy/scripts/backup.sh
# restore is destructive and refuses without explicit confirmation:
CONFIRM_RESTORE=YES BACKUP_SQL=/home/frappe/frappe-bench/sites/<site>/private/backups/<db>.sql.gz \
  ENV_FILE=deploy/.env.production deploy/scripts/restore.sh
```

**Always `backup.sh` before every deploy.** Store backups off-host.

## TLS / HTTPS

`docker-compose.production.yml` exposes 443 and mounts `/etc/letsencrypt`. Obtain
certs with certbot (HTTP-01 webroot is wired at `/.well-known/acme-challenge/`),
then uncomment the `443` server block in `nginx/site.conf` and the HTTP→HTTPS
redirect. Alternatively terminate TLS at an external load balancer.

## Production security checklist

- [ ] Replace **every** `change-me` password with a strong, unique secret; rotate the admin password.
- [ ] `developer_mode = 0`, `melkmetri_demo = 0`, `allow_tests = 0` (enforced by `deploy.sh`/entrypoint).
- [ ] **Never run `seed_demo`** in production (it self-disables unless `melkmetri_demo=1`).
- [ ] Serve only over **HTTPS**; redirect HTTP → HTTPS.
- [ ] Firewall: expose only 80/443. **Do not** publish MariaDB/Redis/Frappe/Next ports publicly (the production override doesn't).
- [ ] Keep Frappe **Desk** (`/app`) disabled publicly, or protect it (IP allow-list / VPN / basic auth).
- [ ] Do not expose `bench console` or interactive shells publicly.
- [ ] Backup before every deploy; verify restores periodically; store backups off-host.
- [ ] Log rotation (configured: json-file 10m×5) + monitoring/alerting on the health check.
- [ ] `.env.*` files contain secrets — keep them off git (`.gitignore` covers `.env*`).
- [ ] Pin image digests and keep base images patched.

## Validate the compose without deploying

```bash
docker compose -f deploy/docker-compose.yml -f deploy/docker-compose.production.yml \
  --env-file deploy/.env.example config
```

See `docs/production-initial-data.md` for the (non-demo) initial-data plan.
