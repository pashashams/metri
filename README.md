# ملک متری (Melk Metri)

A regulated **fractional (per‑square‑meter) real‑estate investment platform**.
Investors buy ownership in real‑estate projects by the square meter, receive rent
pro‑rata, and can resell their meters on a secondary market — all backed by
**immutable financial/ownership ledgers**.

- **Backend:** Frappe v15 custom app `melkmetri_core` (Python) — domain model, service layer, whitelisted API.
- **Frontend:** Next.js 14 (App Router, TypeScript, Tailwind, RTL Persian, premium white/black design).
- **Integration:** the frontend talks to Frappe through a **same‑origin BFF proxy** (the backend base URL is server‑only and never reaches the browser).

> Status: backend + API + frontend integration + demo seed + deployment files are
> **complete and verified**. Not yet deployed to a server.

---

## Architecture

```
Browser ──▶ Nginx ──▶ Next.js (frontend + BFF /api/frappe, /api/auth)
                         │  server‑side fetch (FRAPPE_BASE_URL, never exposed)
                         ▼
                       Frappe (gunicorn) ── MariaDB
                         ├─ RQ workers (short/long) ── Redis (cache + queue)
                         └─ scheduler
   Nginx also routes /files /assets /api/method ──▶ Frappe (downloads / assets)
```

- **Single source of truth:** wallet balance derives from the immutable **Wallet Ledger**; ownership from **Ownership Lots + Ownership Ledger**. No balance/ownership field is ever mutated directly.
- **All money/ownership movement goes through the service layer** (`services/*.py`), which the API and seed reuse — never bypassed.

---

## Repository layout

```
backend/apps/melkmetri_core/        # Frappe app (symlinked into the dev bench)
  melkmetri_core/
    melkmetri_core/doctype/...       # DocTypes (JSON + controllers + tests)
    services/*.py                     # investment, wallet, ownership, payment, rent, secondary_market
    api/*.py                          # whitelisted @frappe.whitelist endpoints (public/projects/dashboard/…)
    utils/{api,formatters,permissions}.py
    fixtures/seed_demo.py             # DEV-ONLY idempotent demo seed
    setup.py                          # ensures custom roles (before_migrate)
app/                                  # Next.js routes (site + dash + auth + api route handlers)
components/                           # UI + dashboard *View components (design system — do not redesign)
hooks/                                # use-* client data hooks
lib/api/                              # frappe-client, browser-client, server, endpoints, types, mappers, formatters, errors
lib/{data,utils,seo}.ts              # design data shapes, Persian formatters, SEO
deploy/                              # Dockerfiles, docker-compose (base/staging/production), nginx, scripts, README
docs/production-initial-data.md      # non-demo production data bootstrap plan
```

---

## Backend domain (7 batches, all tested)

| Area | DocTypes / services |
| --- | --- |
| Investor / KYC | Investor Profile, KYC Verification |
| Project | Property Project, Project Document, Project Report |
| Investment | Investment Order · `investment_service` |
| Wallet / Ownership | Wallet Ledger (immutable), Ownership Lot, Ownership Ledger (immutable) · `wallet_service`, `ownership_service` |
| Payment | Payment Transaction · `payment_service` (wallet‑funded, atomic, idempotent) |
| Rent | Rent Distribution + Line · `rent_service` |
| Secondary Market | Secondary Market Order + Trade · `secondary_market_service` |

Custom roles (auto‑created on migrate): **Investor, Compliance Officer, Platform Admin, Project Manager, Finance Manager**.

The confirmed investment flow wires: Investment Order → Wallet debit → Confirmed order → Ownership Lot + Ownership Ledger Buy. Rent posting credits wallets. Secondary trades move funds + transfer meters with full ledger entries. **128/128 backend tests pass.**

---

## API layer

Whitelisted methods under `melkmetri_core.api.<module>.<method>` returning a normalized envelope:

```json
{ "ok": true,  "data": { ... }, "message": "" }
{ "ok": false, "error": { "code": "…", "message": "پیام فارسی" } }
```

(Frappe wraps this under a top‑level `message` key.) Modules: `public`, `projects`,
`dashboard`, `investment`, `wallet`, `documents`, `reports`, `secondary_market`,
`profile`, `auth`. Guest access only for homepage / public project list+detail /
market overview / `auth.me`; everything else requires auth with row‑level scoping
(an investor only ever sees their own records; Admin‑Only docs/Draft reports are
never exposed).

---

## Local development

### 1. Backend (Frappe v15 in Docker)

The bench runs in the official `frappe_docker` dev container; the app is symlinked
from this repo. Site: **`melkmetri.localhost`**. Run bench commands with the MSYS
guard (Git Bash rewrites container paths otherwise):

```bash
export MSYS_NO_PATHCONV=1 MSYS2_ARG_CONV_EXCL='*'
cd /c/dev/frappe_docker
docker compose -p melkmetri -f .devcontainer/docker-compose.yml exec -u frappe frappe \
  bash -lc 'cd /workspace/development/frappe-bench && bench --site melkmetri.localhost <CMD>'
```

Common: `migrate`, `clear-cache`, `list-apps`, `run-tests --app melkmetri_core`.

### 2. Demo seed data (development only)

```bash
bench --site melkmetri.localhost set-config melkmetri_demo 1
bench --site melkmetri.localhost execute melkmetri_core.fixtures.seed_demo.seed
```

Idempotent; refuses to run unless `melkmetri_demo=1`. Creates 6 public + 1 draft
project, a demo investor (KYC‑approved, ₮5B wallet, owns 75 m² across 2 projects),
a buyer, a rent distribution, and one secondary‑market trade — all via the services.

**Demo login:** `investor@melkmetri.localhost` / `admin` (also `buyer@melkmetri.localhost` / `admin`).

### 3. Frontend (Next.js)

```bash
cp .env.example .env.local        # FRAPPE_BASE_URL=http://localhost:8000 (server-only)
npm install
npm run dev                        # http://localhost:3000
```

The frontend reaches Frappe via the BFF proxy at `/api/frappe/*`; log in at
`/auth/login`. (For real public data to render, the backend must be reachable and
seeded — otherwise public pages fall back to curated mock content.)

---

## Quality gates (all green)

```bash
# backend
bench --site melkmetri.localhost run-tests --app melkmetri_core   # 128/128 OK
# frontend
npm run lint     # ✔ no warnings/errors
npm run build    # ✓ compiled, standalone output
# deployment config
docker compose -f deploy/docker-compose.yml config --quiet         # + staging/production overrides
```

> `npm run build` (and the Docker image build) fetch the Vazirmatn web font from
> Google Fonts — the build host needs outbound internet.

---

## Deployment (files ready, not deployed)

Production‑shaped Docker stack lives in `deploy/` — Nginx → Next.js → Frappe (+ 2
workers, scheduler, Redis ×2, MariaDB) with persistent volumes, healthchecks, and
TLS/log‑rotation overrides. See **`deploy/README.md`** for the run plan and the
**security checklist**, and **`docs/production-initial-data.md`** for the
(non‑demo) production data bootstrap. First run:

```bash
cp deploy/.env.example deploy/.env.staging   # fill in real domain + strong secrets, HTTP_PORT=8080
ENV_FILE=deploy/.env.staging COMPOSE_OVERRIDE=deploy/docker-compose.staging.yml deploy/scripts/deploy.sh
```

Production enforces `developer_mode=0`, `melkmetri_demo=0`, `allow_tests=0`; the
demo seed never runs in production.

---

## Boundaries / conventions

- Do **not** redesign the UI or change the design system / SEO.
- Do **not** mutate ledgers or bypass the service layer.
- No real payment gateway yet — investment payment uses a **mock confirmation**
  (`confirm_mock_payment`) that simulates a successful PSP callback.
- Dates are rendered in the **Jalali calendar** via native `Intl` (no date library).

---

## Known remaining items (non‑blocking)

- `/magazine`, `/faq`, `/contact`, register page are static Persian (no backend yet).
- Real PSP/payment‑gateway integration; withdrawal processing; refund side‑effects.
- CI pipeline, image‑digest pinning, real TLS/DNS + monitoring on `healthcheck.sh`.
- Supervised first staging deploy + production data bootstrap.
