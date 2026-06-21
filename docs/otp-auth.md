# Phone-OTP Authentication (MeliPayamak)

Customers sign in / register with an Iranian mobile number and a 6-digit SMS
code. No password is involved in this flow. Sending happens through
**MeliPayamak (ملی‌پیامک)**.

## Architecture

```
Browser ──▶ Next.js BFF (/api/auth/otp/*) ──▶ Frappe whitelisted methods ──▶ MeliPayamak
            (same-origin, server-only)         (melkmetri_core.api.auth_otp)   (token or user/pass)
```

- The browser never calls Frappe or MeliPayamak directly.
- MeliPayamak credentials and the OTP pepper live **only** on the backend
  (Frappe site config). Nothing OTP-related is a `NEXT_PUBLIC_*` variable.
- On a correct code the backend creates the Frappe session
  (`login_manager.login_as`); the `sid` cookie is relayed to the browser by
  `app/api/auth/otp/verify/route.ts` (mirrors the password-login route).

### Key files

| Layer | Path |
| --- | --- |
| Pure security helpers | `backend/.../melkmetri_core/services/otp_security.py` |
| Config (site config) | `backend/.../melkmetri_core/services/otp_config.py` |
| SMS provider + factory | `backend/.../services/sms_provider.py`, `melipayamak_provider.py` |
| OTP orchestration | `backend/.../services/otp_service.py` |
| Whitelisted endpoints | `backend/.../api/auth_otp.py` |
| OTP Challenge DocType | `backend/.../doctype/otp_challenge/` |
| BFF routes | `app/api/auth/otp/{request,verify}/route.ts` |
| Phone util (client) | `lib/auth/phone.ts` |
| UI | `components/auth/OtpLoginFlow.tsx`, `app/auth/{login,register}/page.tsx` |

## Configuration

All values are read from the Frappe **site config** (`frappe.conf`). In
Docker, the entrypoint (`deploy/frappe-entrypoint.sh`) writes each environment
variable into the site config with `bench set-config`.

| Env var | Site-config key | Default | Notes |
| --- | --- | --- | --- |
| `OTP_DEV_MODE` | `otp_dev_mode` | `0` | `1` = don't send SMS, log the code. **Prod = 0.** |
| `OTP_HASH_SECRET` | `otp_hash_secret` | — | HMAC pepper. **Required in prod.** |
| `OTP_TTL_SECONDS` | `otp_ttl_seconds` | `120` | Code lifetime. |
| `OTP_RESEND_COOLDOWN_SECONDS` | `otp_resend_cooldown_seconds` | `60` | Min gap between sends. |
| `OTP_MAX_SENDS_PER_PHONE_PER_HOUR` | `otp_max_sends_per_phone_per_hour` | `5` | Per-phone cap. |
| `OTP_MAX_VERIFY_ATTEMPTS` | `otp_max_verify_attempts` | `5` | Wrong-code cap per challenge. |
| `MELIPAYAMAK_ENABLED` | `melipayamak_enabled` | `0` | Turn on real sending. |
| `MELIPAYAMAK_API_TOKEN` | `melipayamak_api_token` | — | **Token mode** (preferred). |
| `MELIPAYAMAK_USERNAME` | `melipayamak_username` | — | Username/password mode. |
| `MELIPAYAMAK_PASSWORD` | `melipayamak_password` | — | Username/password mode. |
| `MELIPAYAMAK_FROM` | `melipayamak_from` | — | Sender line (free-text fallback only). |
| `MELIPAYAMAK_PATTERN_CODE` | `melipayamak_pattern_code` | — | OTP pattern id (`bodyId`). |
| `MELIPAYAMAK_OTP_VAR_NAME` | `melipayamak_otp_var_name` | `code` | Pattern variable name. |

Generate a pepper:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

## MeliPayamak pattern (template) setup

OTP is sent in **pattern/template mode**, not free text.

1. In the MeliPayamak panel create a **شِما/پترن (pattern)** whose body contains a
   single variable, e.g. `کد ورود شما به متری: {0}` (or `{code}`).
2. After approval you get a **bodyId** — put it in `MELIPAYAMAK_PATTERN_CODE`.
3. Choose ONE auth mode:
   - **Token mode (preferred):** set `MELIPAYAMAK_API_TOKEN` to the shared API
     key from the console. The backend calls
     `POST https://console.melipayamak.com/api/send/shared/{token}` with
     `{"bodyId": <pattern>, "to": <phone>, "args": ["<code>"]}`.
   - **Username/password mode:** set `MELIPAYAMAK_USERNAME` + `MELIPAYAMAK_PASSWORD`.
     The backend calls
     `POST https://rest.payamak-panel.com/api/SendSMS/BaseServiceNumber` with
     `username, password, text=<code>, to=<phone>, bodyId=<pattern>`.
4. Set `MELIPAYAMAK_ENABLED=1`.

## Local / dev testing (no real SMS)

```bash
# In the dev bench:
bench --site melkmetri.localhost set-config otp_dev_mode 1
# (optional, otherwise a dev fallback pepper is used)
bench --site melkmetri.localhost set-config otp_hash_secret "dev-pepper"
```

Then run the frontend (`npm run dev`), open `/auth/login`, enter a mobile, and
read the code from the backend log:

```bash
tail -f sites/melkmetri.localhost/logs/otp.log   # look for {"event": "dev_code", ...}
```

Enter the code → you're redirected to `/app/home`. A brand-new number is
registered (a `User` + `Investor Profile` are created once); an existing number
just logs in.

## Production deploy checklist

- [ ] `OTP_DEV_MODE=0`
- [ ] `OTP_HASH_SECRET` set to a strong, unique value (and backed up)
- [ ] `MELIPAYAMAK_ENABLED=1` with a valid token **or** username/password
- [ ] `MELIPAYAMAK_PATTERN_CODE` set to an approved OTP pattern
- [ ] Confirm no secret leaked to the frontend bundle:
      `grep -ri "melipayamak\|otp_hash_secret" .next` returns nothing

The backend logs a loud error (and refuses to send) if it is asked to send a
real OTP while misconfigured — see `otp_config.validate_production_config`.

## Endpoints

- `POST /api/auth/otp/request` → `{ phone, purpose? }` → `{ ok, data: { sent, phoneMasked, expiresInSeconds, resendInSeconds, codeLength } }`
- `POST /api/auth/otp/verify` → `{ phone, code }` → `{ ok, data: { isAuthenticated, user, isNewUser, ... } }` (+ session cookie)

Errors are generic on purpose (e.g. `کد واردشده معتبر نیست یا منقضی شده است`) so
they never reveal whether a phone exists.

## Tests

```bash
# Frontend phone-normalisation unit tests (Node built-in runner):
npm test

# Backend (in the dev bench):
bench --site melkmetri.localhost run-tests --module melkmetri_core.services.test_otp_security
bench --site melkmetri.localhost run-tests --module melkmetri_core.services.test_otp_providers
bench --site melkmetri.localhost run-tests --module melkmetri_core.api.test_auth_otp_api
bench --site melkmetri.localhost run-tests --module melkmetri_core.melkmetri_core.doctype.otp_challenge.test_otp_challenge
```
