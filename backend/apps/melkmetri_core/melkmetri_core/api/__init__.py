"""Whitelisted API layer for «ملک متری».

Every public method returns a normalized envelope so the Next.js BFF can map
responses uniformly:

    success -> {"ok": True,  "data": <payload>, "message": <str>}
    failure -> {"ok": False, "error": {"code": <str>, "message": <persian str>}}

The thin ``ok``/``error`` helpers below remain framework-independent (no
``frappe`` import) so they can be unit-tested in isolation. The richer helpers
(``success``/``failure``/``api_endpoint``/auth/coercion) live in
``melkmetri_core.utils.api`` and are re-exported here for convenience.
"""

from typing import Any


def ok(data: Any = None) -> dict:
	"""Wrap a successful payload in the standard envelope."""
	return {"ok": True, "data": data}


def error(code: str, message: str) -> dict:
	"""Wrap a failure in the standard envelope (message is shown to users)."""
	return {"ok": False, "error": {"code": code, "message": message}}


# Re-export the frappe-aware helpers used across the API modules.
from melkmetri_core.utils.api import (  # noqa: E402, F401
	ApiError,
	api_endpoint,
	can_manage,
	failure,
	get_current_investor_profile,
	is_privileged,
	paginate,
	require_auth,
	safe_parse_json,
	success,
	to_decimal,
	to_float,
	to_int,
)
