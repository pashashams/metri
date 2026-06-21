# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""OTP service — the single entry point for phone-OTP request/verify.

Responsibilities:
  * normalise + validate the Iranian mobile number
  * enforce resend cooldown and per-phone / per-IP hourly rate limits
  * generate a CSPRNG 6-digit code, store only its HMAC hash, send via SMS
  * verify a submitted code (constant-time, expiry + one-time-use + max attempts)
  * find-or-create the User + Investor Profile (idempotent, atomic) on success

The whitelisted API layer (``melkmetri_core.api.auth_otp``) stays thin: it calls
these functions and, on verify, creates the Frappe login session. No raw OTP is
ever returned to the caller — not even in dev mode (the code is logged
server-side instead).
"""

import frappe
from frappe.utils import add_to_date, now_datetime, time_diff_in_seconds

from melkmetri_core.services import otp_config, otp_security, sms_provider
from melkmetri_core.utils.api import ApiError

# Generic, non-enumerating message (never reveal whether a phone/code exists).
_GENERIC_INVALID = "کد واردشده معتبر نیست یا منقضی شده است."
_TRY_LATER = "لطفاً کمی بعد دوباره تلاش کنید."

# Fallback pepper used ONLY in dev mode when otp_hash_secret is unset, so local
# development works out of the box. Production requires a real secret.
_DEV_PEPPER = "melkmetri-dev-otp-pepper"

_ACTIVE_STATUSES = ("Pending", "Sent")


def _logger():
	return frappe.logger("otp", allow_site=True)


def _hash_secret(config) -> str:
	if config.hash_secret:
		return config.hash_secret
	if config.dev_mode:
		return _DEV_PEPPER
	# Should be caught by startup validation; fail safe and loud here too.
	raise ApiError("OTP_CONFIG", "سرویس پیامک پیکربندی نشده است.", 500)


def _audit(event: str, normalized_phone: str, **extra) -> None:
	payload = {"event": event, "phone": otp_security.mask_phone(normalized_phone)}
	payload.update(extra)
	_logger().info(payload)


# ---------------------------------------------------------------------------
# Request
# ---------------------------------------------------------------------------


def request_otp(
	phone: str,
	purpose: str = "Login",
	ip_address: str | None = None,
	user_agent: str | None = None,
) -> dict:
	"""Validate, rate-limit, generate, persist (hashed) and send an OTP."""
	normalized = otp_security.normalize_phone(phone)
	if not normalized:
		raise ApiError("INVALID_PHONE", "شماره موبایل واردشده معتبر نیست.", 400)

	config = otp_config.get_config()
	secret = _hash_secret(config)

	_enforce_rate_limits(normalized, ip_address, config)

	code = otp_security.generate_otp_code(config.code_length)
	otp_hash = otp_security.hash_otp(code, normalized, secret)

	# Invalidate any still-active challenge for this phone so only the newest
	# code can be verified.
	_expire_active_challenges(normalized)

	challenge = frappe.get_doc(
		{
			"doctype": "OTP Challenge",
			"phone": str(phone)[:32],
			"normalized_phone": normalized,
			"purpose": purpose if purpose in ("Login", "Register") else "Login",
			"status": "Pending",
			"otp_hash": otp_hash,
			"expires_at": add_to_date(now_datetime(), seconds=config.ttl_seconds),
			"send_count": 1,
			"last_sent_at": now_datetime(),
			"ip_address": (ip_address or "")[:45] or None,
			"user_agent": (user_agent or "")[:500] or None,
		}
	)
	challenge.insert(ignore_permissions=True)
	_audit("requested", normalized, challenge=challenge.name, purpose=challenge.purpose)

	# Dev mode: log the code server-side instead of sending an SMS.
	if config.dev_mode:
		_logger().warning(
			{"event": "dev_code", "phone": otp_security.mask_phone(normalized), "code": code}
		)

	result = sms_provider.get_provider(config).send_otp(normalized, code)
	challenge.db_set("provider", result.provider, update_modified=False)
	if result.message_id:
		challenge.db_set("provider_message_id", str(result.message_id)[:140], update_modified=False)

	if not result.success:
		challenge.db_set("status", "Failed", update_modified=False)
		_audit("send_failed", normalized, challenge=challenge.name, error=result.error)
		raise ApiError("OTP_SEND_FAILED", "ارسال کد تایید ناموفق بود. لطفاً دوباره تلاش کنید.", 502)

	challenge.db_set("status", "Sent", update_modified=False)
	_audit("sent", normalized, challenge=challenge.name, provider=result.provider)

	return {
		"sent": True,
		"phoneMasked": otp_security.mask_phone(normalized),
		"expiresInSeconds": config.ttl_seconds,
		"resendInSeconds": config.resend_cooldown_seconds,
		"codeLength": config.code_length,
		"devMode": config.dev_mode,
	}


def _enforce_rate_limits(normalized: str, ip_address: str | None, config) -> None:
	one_hour_ago = add_to_date(now_datetime(), hours=-1)

	# Cooldown: a recent send for this phone blocks an immediate resend.
	latest = frappe.get_all(
		"OTP Challenge",
		filters={"normalized_phone": normalized},
		fields=["last_sent_at"],
		order_by="creation desc",
		limit=1,
	)
	if latest and latest[0].last_sent_at:
		elapsed = time_diff_in_seconds(now_datetime(), latest[0].last_sent_at)
		if 0 <= elapsed < config.resend_cooldown_seconds:
			_audit("cooldown", normalized)
			raise ApiError("OTP_COOLDOWN", _TRY_LATER, 429)

	# Per-phone hourly cap.
	phone_sends = len(
		frappe.get_all(
			"OTP Challenge",
			filters={"normalized_phone": normalized, "creation": [">", one_hour_ago]},
			pluck="name",
		)
	)
	if phone_sends >= config.max_sends_per_hour:
		_audit("rate_limited_phone", normalized, sends=phone_sends)
		raise ApiError("OTP_RATE_LIMITED", _TRY_LATER, 429)

	# Per-IP hourly cap (best effort) — looser, to tolerate shared NAT.
	if ip_address:
		ip_cap = max(config.max_sends_per_hour * 3, 10)
		ip_sends = len(
			frappe.get_all(
				"OTP Challenge",
				filters={"ip_address": ip_address, "creation": [">", one_hour_ago]},
				pluck="name",
			)
		)
		if ip_sends >= ip_cap:
			_audit("rate_limited_ip", normalized, ip_sends=ip_sends)
			raise ApiError("OTP_RATE_LIMITED", _TRY_LATER, 429)


def _expire_active_challenges(normalized: str) -> None:
	stale = frappe.get_all(
		"OTP Challenge",
		filters={"normalized_phone": normalized, "status": ["in", _ACTIVE_STATUSES]},
		pluck="name",
	)
	for name in stale:
		frappe.db.set_value("OTP Challenge", name, "status", "Expired", update_modified=False)


# ---------------------------------------------------------------------------
# Verify
# ---------------------------------------------------------------------------


def verify_otp(
	phone: str,
	code: str,
	ip_address: str | None = None,
	user_agent: str | None = None,
) -> dict:
	"""Verify a submitted OTP and find-or-create the user. Returns user info.

	Always raises the same generic error for any invalid/expired/exhausted case
	so a caller cannot learn whether the phone or code existed.
	"""
	normalized = otp_security.normalize_phone(phone)
	if not normalized or not code or not str(code).strip():
		raise ApiError("OTP_INVALID", _GENERIC_INVALID, 400)

	config = otp_config.get_config()
	secret = _hash_secret(config)

	rows = frappe.get_all(
		"OTP Challenge",
		filters={"normalized_phone": normalized, "status": ["in", _ACTIVE_STATUSES]},
		fields=["name"],
		order_by="creation desc",
		limit=1,
	)
	if not rows:
		_audit("verify_no_challenge", normalized)
		raise ApiError("OTP_INVALID", _GENERIC_INVALID, 400)

	challenge = frappe.get_doc("OTP Challenge", rows[0].name)

	if challenge.is_expired():
		challenge.db_set("status", "Expired", update_modified=False)
		_audit("verify_expired", normalized, challenge=challenge.name)
		raise ApiError("OTP_INVALID", _GENERIC_INVALID, 400)

	if (challenge.attempt_count or 0) >= config.max_verify_attempts:
		challenge.db_set("status", "Failed", update_modified=False)
		_audit("verify_too_many", normalized, challenge=challenge.name)
		raise ApiError("OTP_INVALID", _GENERIC_INVALID, 400)

	if not otp_security.verify_otp_hash(str(code).strip(), normalized, secret, challenge.otp_hash):
		new_attempts = (challenge.attempt_count or 0) + 1
		challenge.db_set("attempt_count", new_attempts, update_modified=False)
		if new_attempts >= config.max_verify_attempts:
			challenge.db_set("status", "Failed", update_modified=False)
		_audit("verify_failed", normalized, challenge=challenge.name, attempt=new_attempts)
		raise ApiError("OTP_INVALID", _GENERIC_INVALID, 400)

	# Correct code — provision the user atomically, then consume the challenge.
	account = _provision_user_for_phone(normalized, challenge.purpose)

	challenge.db_set("status", "Verified", update_modified=False)
	challenge.db_set("used_at", now_datetime(), update_modified=False)
	_audit(
		"verified",
		normalized,
		challenge=challenge.name,
		user=account["user"],
		new_user=account["isNewUser"],
	)
	return account


# ---------------------------------------------------------------------------
# User provisioning (idempotent + atomic)
# ---------------------------------------------------------------------------


def _provision_user_for_phone(normalized_phone: str, purpose: str) -> dict:
	savepoint = "otp_provision"
	frappe.db.savepoint(savepoint)
	try:
		# 1) Existing Investor Profile carrying this mobile → its user logs in.
		profile_name = frappe.db.get_value(
			"Investor Profile", {"mobile": normalized_phone}, "name"
		)
		if profile_name:
			user = frappe.db.get_value("Investor Profile", profile_name, "user")
			return {"user": user, "isNewUser": False, "investorProfile": profile_name}

		# 2) Existing User by mobile_no → ensure a profile exists, then log in.
		user = frappe.db.get_value("User", {"mobile_no": normalized_phone}, "name")
		if user:
			profile_name = _ensure_investor_profile(user, normalized_phone)
			return {"user": user, "isNewUser": False, "investorProfile": profile_name}

		# 3) Brand new → create User + Investor Profile.
		email = f"{normalized_phone}@otp.metri.local"
		is_new = not frappe.db.exists("User", email)
		if is_new:
			frappe.get_doc(
				{
					"doctype": "User",
					"email": email,
					"first_name": f"کاربر {normalized_phone[-4:]}",
					"mobile_no": normalized_phone,
					"send_welcome_email": 0,
				}
			).insert(ignore_permissions=True)
		_grant_investor_role(email)
		profile_name = _ensure_investor_profile(email, normalized_phone)
		return {"user": email, "isNewUser": is_new, "investorProfile": profile_name}
	except Exception:
		frappe.db.rollback(save_point=savepoint)
		raise


def _ensure_investor_profile(user: str, normalized_phone: str) -> str:
	name = frappe.db.get_value("Investor Profile", {"user": user}, "name")
	if name:
		return name
	full_name = frappe.db.get_value("User", user, "full_name") or f"کاربر {normalized_phone[-4:]}"
	profile = frappe.get_doc(
		{
			"doctype": "Investor Profile",
			"user": user,
			"full_name": full_name,
			"mobile": normalized_phone,
			# national_id intentionally omitted — collected later during KYC.
		}
	)
	profile.insert(ignore_permissions=True)
	_grant_investor_role(user)
	return profile.name


def _grant_investor_role(user: str) -> None:
	if "Investor" not in frappe.get_roles(user):
		frappe.get_doc("User", user).add_roles("Investor")


# ---------------------------------------------------------------------------
# Maintenance
# ---------------------------------------------------------------------------


def cleanup_expired(older_than_hours: int = 24) -> int:
	"""Mark long-stale active challenges as Expired (scheduled daily).

	Returns the number of rows updated. Verified/Failed rows are kept as the
	audit trail; only old Pending/Sent rows are closed out.
	"""
	cutoff = add_to_date(now_datetime(), hours=-abs(older_than_hours))
	stale = frappe.get_all(
		"OTP Challenge",
		filters={"status": ["in", _ACTIVE_STATUSES], "creation": ["<", cutoff]},
		pluck="name",
	)
	for name in stale:
		frappe.db.set_value("OTP Challenge", name, "status", "Expired", update_modified=False)
	return len(stale)
