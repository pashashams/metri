# Admin & Operations Guide (Metri)

How platform staff run day-to-day operations for the `melkmetri_core` Frappe
app. Everything below uses **existing** DocTypes via the Frappe Desk
(`/app`) — no custom admin UI is required for the MVP. Items marked
**⚠ Gap** need an additive backend method before they are fully automated; each
gap is non-destructive and should be approved per-phase before implementation.

## Roles

Created by the app's `before_migrate` hook (see `setup.py` → `CUSTOM_ROLES`):

| Role | Scope |
|------|-------|
| **Investor** | End user. Reads own profile, orders, wallet, ownership, documents. |
| **Compliance Officer** | KYC review (read/write KYC Verification & Investor Profile). |
| **Platform Admin** | Projects, documents, reports, orders — full operational management. |
| **Finance Manager** | Wallet/ownership ledgers, payments, withdrawals, rent distribution. |
| **System Manager** | Frappe superuser (row-level permission bypass everywhere). |

Row-level permissions: investors only ever see their own records
(`permission_query_conditions` / `has_permission` on the investor-owned
DocTypes); the privileged roles above bypass that filter.

## Operations → DocType map

### 1. Create / edit a project
- **DocType:** `Property Project` (Desk → New / edit). Role: Platform Admin.
- Set `project_name`, `slug`, `project_type`, `project_status`
  (Draft → Under Review → Open for Investment → Funded → Active → Completed),
  `is_public`, `is_featured`, `risk_level`, location, dates, `developer_name`,
  `cover_image`, `gallery_json`.
- **Publish to the public site:** set `is_public = 1` and a public
  `project_status`. The public API (`get_public_project_detail`,
  `list_public_projects`) and the dossier read these directly.

### 2. Price per meter & offered supply
- `Property Project.price_per_meter` — price per square-meter (Toman).
- `Property Project.investable_area_m2` — total offered meters (the dossier's
  «متر قابل‌عرضه»). `total_area_m2` is the gross project area.
- `funding_target_amount` / `funded_amount` drive the dossier's «ارزش کل پروژه»
  and funding progress.

### 3. Upload project documents
- **DocType:** `Project Document`. Role: Platform Admin.
- `file` (Attach), `document_type`, and **`visibility`** (Public / Investors
  Only / Admin Only). Public docs appear on the dossier; Investors-Only docs
  appear to owners via `list_project_documents`.

### 4. Publish project reports
- **DocType:** `Project Report`. Role: Platform Admin.
- Author the report, set `visibility`, then set `status = Published` (only
  Published reports surface via `list_project_reports` and the dossier reports
  tab). `published_at` stamps on publish.

### 5. Review investment orders
- **DocType:** `Investment Order` (read-only audit in Desk).
- Lifecycle is driven by the API/service layer
  (`create_investment_order` → `create_investment_payment` →
  `confirm_mock_payment`): Draft → Pending Payment → Confirmed. Admins inspect
  orders and the linked `Payment Transaction`.

### 6. Review top-up requests
- Customer top-ups start at `initiate_topup`, which creates a **Pending**
  `Payment Transaction` of type `Wallet Topup` and returns where to pay. It
  **never** credits the Wallet Ledger — credit must come from a verified
  payment (gateway callback/webhook → `Payment Transaction` Confirmed →
  Wallet Ledger Credit). The customer UI redirects to the gateway `payment_url`,
  or to the in-app placeholder (`/app/wallet/payment`) when no gateway is
  configured.
- Gateway readiness is read from site config: `payment_gateway_enabled`,
  `payment_gateway_url` (optional `wallet_topup_min_amount`).
- `create_mock_topup` (credits the ledger directly) is **dev/test-only**: it is
  **not** whitelisted (unreachable over HTTP) and guarded to run only under
  `developer_mode` or inside tests. Seeding uses `wallet_service.credit_wallet`.
- **⚠ Gap:** no production payment-gateway integration yet — the verified-payment
  callback that flips `Wallet Topup` to Confirmed and credits the ledger is
  pending; until then balances do not increase from the customer flow.

### 7. Review & settle withdrawal requests
- **DocType:** `Payment Transaction`, `transaction_type = Withdrawal`,
  `status = Pending` (created by `request_withdrawal`). Role: Finance Manager.
- Finance reviews the request and the investor's bank details
  (`Investor Profile.iban` / `bank_account_number`).
- **⚠ Gap — settlement debit:** marking the Payment Transaction `Confirmed` in
  Desk does **not** post the Wallet Ledger debit (the confirm service only
  handles Investment Payment). Until an additive `settle_withdrawal` service is
  added (proposed), the wallet balance is not reduced on settlement. **Do not**
  hand-edit the Wallet Ledger — it is immutable by policy.
  - *Proposed (needs approval):* `payment_service.settle_withdrawal(name)` →
    posts a `Debit` Wallet Ledger entry (source_type `Withdrawal`, idempotent on
    the payment name) and sets the payment `Confirmed`; `reject_withdrawal(name,
    reason)` → `Failed` with no ledger effect.

### 8. KYC review
- **DocType:** `KYC Verification` (+ `Investor Profile`). Role: Compliance Officer.
- Set `status`: Pending → Approved / Rejected / **Needs Update** (added in the
  KYC phase). For Rejected / Needs Update, fill `rejection_reason` — it shows to
  the investor on `/kyc`.
- The investor-facing state is normalized by `get_kyc_status` (Approved →
  verified, Needs Update → needs_update, etc.). Verified KYC is required to
  invest and to withdraw.
- **⚠ Gap:** updating `KYC Verification.status` does not automatically sync
  `Investor Profile.kyc_status` — set both, or add a controller hook (proposed,
  additive) to mirror the latest verification status onto the profile.

### 9. Lock / unlock ownership lots
- **DocType:** `Ownership Lot`. Role: Finance Manager.
- `status`: Active / Locked / Listed For Sale / Sold / Exited; `locked_meters` /
  `available_meters` track how much is free vs. reserved (e.g. by an open sell
  order). Inspect, and lock/unlock by adjusting `status` where operationally
  required.

### 10. Manage sell requests (secondary market)
- **DocType:** `Secondary Market Order` (`order_type = Sell`) and
  `Secondary Market Trade`. Role: Platform Admin / Finance Manager.
- Investors create sell orders via `create_market_order`; trades are executed
  via `execute_trade` (privileged). Order statuses: Open → Partially Filled →
  Filled / Cancelled / Expired.
- **⚠ Gap:** no investor-facing "my open orders + cancel" list (the
  `cancel_market_order` endpoint exists but isn't surfaced in the UI), and no
  explicit settlement-pending state. Proposed additive: a `list_my_market_orders`
  read endpoint + wiring the existing cancel endpoint into the UI.

### 11. View ledgers
- `Wallet Ledger` (cash movements; balance = Σ balance_effect) and
  `Ownership Ledger` (meter movements). Both **immutable** — corrections are new
  reversing entries, never edits. Role: Finance Manager.

### 12. Rent / profit distribution
- **DocType:** `Rent Distribution` (+ `Rent Distribution Line`). Role: Finance
  Manager. Draft → Approved → Posted; posting credits investor wallets pro-rata.

### 13. Export reports
- Use Frappe Desk **Report View** on any DocType (filter, then Menu → Export to
  CSV/Excel). For recurring exports, build a Query Report or Report Builder
  report in Desk. No code required.

## Summary of proposed additive backend items (none implemented here)
1. `settle_withdrawal` / `reject_withdrawal` services (post the wallet debit on
   withdrawal settlement) — **Finance**, highest priority.
2. KYC status mirror: sync `Investor Profile.kyc_status` from the latest
   `KYC Verification.status` via a controller hook.
3. `list_my_market_orders` endpoint + investor cancel UI for sell orders.
4. Production payment-gateway integration for real top-ups (replaces the mock).

All are additive and non-destructive; each should be approved before
implementation per the project's backend-change policy.
