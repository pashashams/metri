# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Whitelisted phone-OTP auth endpoints.

These wrap :mod:`melkmetri_core.services.otp_service` and, on successful verify,
create the Frappe login session (the ``sid`` cookie is relayed to the browser by
the Next.js BFF route). They never expose the OTP code, SMS credentials, or any
provider internals.
"""

import frappe

from melkmetri_core.services import otp_service
from melkmetri_core.utils.api import ApiError, api_endpoint


def _client_ip() -> str | None:
	return getattr(frappe.local, "request_ip", None)


def _user_agent() -> str | None:
	try:
		return frappe.get_request_header("User-Agent")
	except Exception:
		return None


@frappe.whitelist(allow_guest=True, methods=["POST"])
@api_endpoint
def request_otp(phone=None, purpose="Login"):
	"""Send a one-time code to ``phone`` (Iranian mobile)."""
	if not phone:
		raise ApiError("INVALID_PHONE", "شماره موبایل واردشده معتبر نیست.", 400)
	return otp_service.request_otp(
		phone,
		purpose=purpose or "Login",
		ip_address=_client_ip(),
		user_agent=_user_agent(),
	)


@frappe.whitelist(allow_guest=True, methods=["POST"])
@api_endpoint
def verify_otp(phone=None, code=None):
	"""Verify a code, log the user in (existing or newly registered)."""
	account = otp_service.verify_otp(
		phone,
		code,
		ip_address=_client_ip(),
		user_agent=_user_agent(),
	)
	_login_user(account["user"])

	payload = _me_payload(account["user"])
	payload["isNewUser"] = account["isNewUser"]
	return payload


def _login_user(user: str) -> None:
	"""Create an authenticated Frappe session for ``user`` (no password).

	In a real HTTP request this uses the request's LoginManager so the ``sid``
	Set-Cookie is emitted on the response. In a test context (no LoginManager)
	it falls back to ``set_user`` so the endpoint still returns authenticated.
	"""
	login_manager = getattr(frappe.local, "login_manager", None)
	if login_manager is None:
		frappe.set_user(user)
		return
	if hasattr(login_manager, "login_as"):
		login_manager.login_as(user)
	else:  # pragma: no cover - older Frappe API
		login_manager.user = user
		login_manager.post_login()


def _me_payload(user: str) -> dict:
	profile = frappe.db.get_value(
		"Investor Profile", {"user": user}, ["name", "full_name", "kyc_status"], as_dict=True
	)
	return {
		"isAuthenticated": True,
		"user": user,
		"fullName": frappe.db.get_value("User", user, "full_name"),
		"roles": frappe.get_roles(user),
		"investorProfile": profile.name if profile else None,
		"kycStatus": profile.kyc_status if profile else None,
	}
