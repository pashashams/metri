# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""OTP Challenge — one row per OTP send, the audit trail for phone-OTP auth.

The raw OTP is never stored; only its HMAC digest (``otp_hash``) is kept. All
reads/writes happen through ``melkmetri_core.services.otp_service`` with
``ignore_permissions`` — the DocType itself is locked down to privileged roles.
"""

import frappe
from frappe.model.document import Document
from frappe.utils import get_datetime, now_datetime

# Terminal states that must never be re-opened/reused.
TERMINAL_STATUSES = ("Verified", "Failed", "Expired", "Rate Limited")


class OTPChallenge(Document):
	def before_insert(self):
		if not self.status:
			self.status = "Pending"
		if not self.send_count:
			self.send_count = 1
		if not self.last_sent_at:
			self.last_sent_at = now_datetime()

	def is_expired(self) -> bool:
		"""True when the challenge has passed its TTL."""
		if not self.expires_at:
			return True
		return now_datetime() > get_datetime(self.expires_at)

	def is_consumable(self) -> bool:
		"""True when the challenge can still be verified against."""
		return self.status in ("Pending", "Sent") and not self.is_expired()


def _is_privileged(user: str) -> bool:
	return any(
		role in ("System Manager", "Platform Admin") for role in frappe.get_roles(user)
	)


def get_permission_query_conditions(user: str | None = None) -> str:
	"""OTP challenges are never listable by ordinary users."""
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	return "1=0"


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	return _is_privileged(user)
