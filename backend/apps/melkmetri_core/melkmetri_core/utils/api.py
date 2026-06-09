# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Shared API helpers: response envelope, auth, and value coercion.

The whitelisted API layer wraps the existing service layer. It must never leak
Frappe tracebacks to the frontend — use ``api_endpoint`` to get a consistent
``{ok, data, message}`` / ``{ok, error}`` envelope with Persian error messages.
"""

import functools
import json
from decimal import Decimal, InvalidOperation

import frappe

PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Finance Manager")
MANAGE_ROLES = ("System Manager", "Platform Admin", "Finance Manager")


class ApiError(Exception):
	"""Raised by API code to return a clean, coded, Persian-readable error."""

	def __init__(self, code: str, message: str, http_status_code: int | None = None):
		self.code = code
		self.message = message
		self.http_status_code = http_status_code
		super().__init__(message)


def success(data=None, message: str = "") -> dict:
	return {"ok": True, "data": data, "message": message}


def failure(code: str, message: str, http_status_code: int | None = None) -> dict:
	if http_status_code:
		frappe.local.response["http_status_code"] = http_status_code
	return {"ok": False, "error": {"code": code, "message": message}}


def _clean_message(exc: Exception) -> str:
	text = getattr(exc, "message", None) or str(exc) or ""
	try:
		from frappe.utils import strip_html

		text = strip_html(text)
	except Exception:
		pass
	return text.strip()


def api_endpoint(fn):
	"""Decorator: run the endpoint, wrap its return in ``success``, and convert
	any raised error into the standard ``failure`` envelope (no tracebacks)."""

	@functools.wraps(fn)
	def wrapper(*args, **kwargs):
		try:
			result = fn(*args, **kwargs)
			# Allow an endpoint to return a pre-built envelope as-is.
			if isinstance(result, dict) and "ok" in result:
				return result
			return success(result)
		except ApiError as exc:
			return failure(exc.code, exc.message, exc.http_status_code)
		except frappe.PermissionError:
			return failure("PERMISSION_DENIED", "شما به این بخش دسترسی ندارید.", 403)
		except frappe.DoesNotExistError:
			return failure("NOT_FOUND", "مورد درخواستی یافت نشد.", 404)
		except frappe.ValidationError as exc:
			return failure("VALIDATION_ERROR", _clean_message(exc) or "اطلاعات نامعتبر است.", 400)
		except Exception:
			frappe.log_error(title="melkmetri_core API error")
			return failure("INTERNAL_ERROR", "خطای داخلی سرور رخ داد. لطفاً بعداً تلاش کنید.", 500)

	return wrapper


def is_privileged(user: str | None = None) -> bool:
	user = user or frappe.session.user
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def can_manage(user: str | None = None) -> bool:
	user = user or frappe.session.user
	return any(role in MANAGE_ROLES for role in frappe.get_roles(user))


def require_auth() -> str:
	if frappe.session.user == "Guest":
		raise ApiError("NOT_AUTHENTICATED", "برای دسترسی به این بخش باید وارد شوید.", 401)
	return frappe.session.user


def get_current_investor_profile() -> str:
	"""Return the current user's Investor Profile name, or raise a clean error."""
	user = require_auth()
	profile = frappe.db.get_value("Investor Profile", {"user": user}, "name")
	if not profile:
		raise ApiError("NO_INVESTOR_PROFILE", "پروفایل سرمایه‌گذاری برای شما ثبت نشده است.", 404)
	return profile


def to_float(value, default: float = 0.0) -> float:
	from frappe.utils import flt

	try:
		return flt(value)
	except Exception:
		return default


def to_decimal(value, default: str = "0") -> Decimal:
	try:
		return Decimal(str(value))
	except (InvalidOperation, ValueError, TypeError):
		return Decimal(default)


def to_int(value, default: int = 0) -> int:
	try:
		return int(value)
	except (ValueError, TypeError):
		return default


def safe_parse_json(value, default=None):
	if value is None or value == "":
		return default
	if isinstance(value, (dict, list)):
		return value
	try:
		return json.loads(value)
	except (ValueError, TypeError):
		return default


def paginate(page=1, page_size=20, max_page_size: int = 100) -> tuple[int, int, int]:
	"""Return ``(page, page_size, start)`` normalised to safe bounds."""
	page = max(1, to_int(page, 1))
	page_size = min(max(1, to_int(page_size, 20)), max_page_size)
	return page, page_size, (page - 1) * page_size
