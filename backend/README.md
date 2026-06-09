# ملک متری — Backend (Frappe)

Backend for the «ملک متری» platform: a **pure Frappe v15** custom app
(`melkmetri_core`). This folder holds the app source under
[`apps/melkmetri_core`](apps/melkmetri_core) and the setup runbook below.

> Status: **foundation scaffolded only.** No DocTypes, services, or APIs yet.
> Nothing here has been installed into a bench — the local environment is not yet
> ready (see "Environment status").

---

## Environment status (this machine)

| Prerequisite | Status |
| --- | --- |
| Docker CLI + Compose | ✅ installed |
| Docker **daemon** | ❌ not running (start Docker Desktop) |
| WSL2 Ubuntu 24.04 | ✅ present (Docker WSL-integration off) |
| bench | ❌ not installed anywhere |
| MariaDB / Redis | ❌ not present on host or WSL |
| Existing bench / site / app | ❌ none |

Frappe does **not** run natively on Windows, so it must run via **Docker**
(recommended) or inside **WSL2**.

---

## Recommended path — Docker (matches production)

### 1. Start the Docker daemon
Open **Docker Desktop** and wait until it reports *Engine running*
(`docker info` then succeeds). PowerShell:

```powershell
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
# wait ~30s, then:
docker info
```

### 2. Get a bench using the official frappe_docker images
Clone the official compose repo **outside** this project, then bring up a
development bench:

```bash
# pick a folder, e.g. C:\dev
git clone https://github.com/frappe/frappe_docker.git
cd frappe_docker
```

Use the documented "development" setup (devcontainer or the manual
`docker compose -f compose.yaml ...` flow). Once a container with `bench` is
running and you have created a site, install this app (the source is bind-/copy-
mounted from this repo):

```bash
bench get-app /workspace/.../backend/apps/melkmetri_core   # path to this app
bench --site melkmetri.localhost install-app melkmetri_core
bench --site melkmetri.localhost migrate
```

> A project-specific `deploy/docker-compose.yml` (Frappe + MariaDB + Redis +
> workers + Next.js + Nginx) is authored in the **deployment phase** of the plan.
> For now we reuse `frappe_docker` to get a working bench quickly.

---

## Alternative path — WSL2 native bench

Inside WSL Ubuntu 24.04 (heavier, more manual). High-level only — confirm before running:

```bash
sudo apt update && sudo apt install -y python3-dev python3-pip python3-venv \
  redis-server mariadb-server libmysqlclient-dev curl git
# Node 18/20 via nvm, wkhtmltopdf, then:
pipx install frappe-bench
bench init --frappe-branch version-15 frappe-bench
cd frappe-bench
bench new-site melkmetri.localhost
bench get-app /mnt/c/Users/asus/Desktop/ملک\ متری/backend/apps/melkmetri_core
bench --site melkmetri.localhost install-app melkmetri_core
bench start
```

MariaDB must be configured with `innodb` Barracuda settings per Frappe docs.

---

## Verify install (once a bench exists)

```bash
bench --site <site> list-apps                 # melkmetri_core present
bench --site <site> migrate                    # clean migration
bench --site <site> run-tests --app melkmetri_core
```

---

## Next backend phase (await approval)

DocTypes + immutable ledgers + service layer, added incrementally per the
approved plan §6–§7: Investor/KYC → Project → Investment → Wallet/Ownership
ledgers → Payment → Rent → Secondary Market.
