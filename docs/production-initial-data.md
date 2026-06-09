# Production Initial Data Plan

**The demo seed (`melkmetri_core.fixtures.seed_demo`) must NEVER run in production.**
It refuses to run unless `melkmetri_demo=1`, which production never sets. This
document describes how to bootstrap **real** initial data safely, by hand or via
small reviewed admin scripts — never fabricated investor balances or ownership.

All commands run inside the backend container:

```bash
docker compose ... exec -T frappe-backend bash -lc "cd /home/frappe/frappe-bench && <cmd>"
```

## 1. Secure the Administrator

- `bench new-site` (run by `deploy.sh`) sets the Administrator password from
  `FRAPPE_ADMIN_PASSWORD`. Use a strong, unique value and store it in a secrets
  manager. Rotate after first login.
- Confirm `developer_mode=0`, `melkmetri_demo=0`, `allow_tests=0`:
  ```bash
  bench --site $SITE show-config | grep -E "developer_mode|melkmetri_demo|allow_tests"
  ```

## 2. Roles

The custom roles (Investor, Compliance Officer, Platform Admin, Project Manager,
Finance Manager) are created automatically by the app's `before_migrate` hook —
verify they exist:

```bash
bench --site $SITE execute frappe.get_all --kwargs "{'doctype':'Role','filters':{'role_name':['in',['Platform Admin','Finance Manager','Project Manager','Compliance Officer','Investor']]},'pluck':'name'}"
```

## 3. Operational users (create via Desk or a reviewed script)

Create real staff accounts with **strong passwords** and welcome-email enabled
(no hardcoded passwords). Assign one role each:

- First **Platform Admin** — platform operations.
- First **Finance Manager** — wallet/payment/rent oversight.
- First **Project Manager** — projects/documents/reports.
- First **Compliance Officer** — KYC review.

Example (Desk: *Users → New*), or a one-off script that sets `send_welcome_email=1`
and lets the user set their own password via the reset link. **Do not** bake
passwords into code.

## 4. First real project

Create the first `Property Project` via Desk (as Platform Admin / Project
Manager) or a reviewed script, with **real** figures:

- name, slug, city, neighborhood, project_type, developer_name, description
- total/investable area, price_per_meter, minimum_investment_amount,
  funding_target_amount, expected_annual_return_percent
- `project_status = "Open for Investment"`, `is_public = 1` only when truly ready
- upload a **real** `cover_image` (Attach Image) and real gallery URLs/paths

## 5. Real documents & reports

Upload genuine files via Desk (`Project Document` / `Project Report`) with the
correct `visibility` (Public / Investors Only / Admin Only) and, for reports,
`status = Published` only when approved. The public API exposes only Public docs
and Published+Public reports; Investors-Only requires verified ownership.

## 6. Images

- Use real, licensed project photos as `cover_image` / gallery (uploaded to
  Frappe `/files`), or neutral local placeholders under the frontend
  `public/images/` — **no remote random image URLs, no copyrighted assets.**
- When a project has no `cover_image`, the frontend shows a deterministic
  curated fallback (already whitelisted in `next.config.mjs`).

## 7. What NOT to do

- ❌ Do not run `seed_demo` or create demo users (`investor@…`, `buyer@…`).
- ❌ Do not credit fake wallet balances or create fake Ownership Lots / trades.
- ❌ Do not enable developer/demo/test mode.
- ✅ All wallet/ownership/payment/rent/market data must originate from **real**
  user actions through the existing service layer and API.

## 8. Go-live checklist

1. `deploy.sh` succeeded; `healthcheck.sh` all green.
2. Admin password rotated; operational users created with strong passwords.
3. At least one real Open public project + real documents/reports.
4. HTTPS active; HTTP→HTTPS redirect on; Desk protected/disabled.
5. First backup taken and a restore rehearsed on staging.
6. Monitoring/alerting wired to the health check.
