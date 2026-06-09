# melkmetri_core

هسته بک‌اند پلتفرم سرمایه‌گذاری متری در املاک «ملک متری».

Frappe v15 custom app providing DocTypes, immutable financial ledgers, a service
layer, and whitelisted APIs for the Melk Metri fractional real-estate platform.

> This is a **pure Frappe** app (ERPNext is **not** required for the MVP).

## Layout

```
melkmetri_core/                 # python package (app module root)
  hooks.py                      # app metadata + (later) events/schedulers/fixtures
  modules.txt                   # Frappe modules ("Melkmetri Core" default)
  patches.txt
  config/                       # app config
  templates/                    # web templates
  melkmetri_core/               # default Frappe module
    doctype/                    # DocTypes are added here (next phase)
  services/                     # business rules + ALL ledger writes
  api/                          # whitelisted endpoints ({ok,data|error} envelope)
  validators/                   # shared validation helpers
  utils/                        # Decimal/money, idempotency, serialization
  tests/                        # bench run-tests target
```

## Install into a bench

This app folder is `bench get-app`-ready. From a working bench:

```bash
bench get-app /path/to/backend/apps/melkmetri_core
bench --site <site> install-app melkmetri_core
bench --site <site> migrate
```

See `../../README.md` for the full environment setup (Docker / WSL).

## Design invariants

- Wallet balance is **derived** from the immutable **Wallet Ledger**.
- Ownership is **derived** from the immutable **Ownership Ledger**.
- Money uses **Decimal** (Frappe Currency), never float.
- Investment payment and gateway callbacks are **idempotent**.
- The frontend never mutates wallet/ownership directly — only via order/payment/trade flows.
