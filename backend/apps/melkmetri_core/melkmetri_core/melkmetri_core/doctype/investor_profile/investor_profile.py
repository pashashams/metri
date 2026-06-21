# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import now_datetime

# Roles allowed to see / manage every Investor Profile (not just their own).
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Compliance Officer")


class InvestorProfile(Document):
	def validate(self):
		self.validate_national_id()
		self.normalize_iban()
		self.set_created_at()

	def validate_national_id(self):
		"""National ID is optional (phone-OTP signups have none yet); when provided
		it must be exactly 10 digits.

		An empty value is normalised to ``None`` (stored as SQL NULL) so the unique
		index permits many profiles without a national ID — the same trick used for
		empty unique gateway references on Payment Transaction.
		"""
		national_id = (self.national_id or "").strip()
		if not national_id:
			self.national_id = None
			return

		if not (national_id.isdigit() and len(national_id) == 10):
			frappe.throw(
				_("National ID (کد ملی) must be numeric and exactly 10 digits."),
				title=_("Invalid National ID"),
			)
		self.national_id = national_id

	def normalize_iban(self):
		"""Light IBAN normalisation only — no bank-grade validation yet.

		Accepts the IBAN with or without an ``IR`` prefix and with spaces,
		then stores it in a canonical ``IR``-prefixed, space-free form.
		"""
		if not self.iban:
			return

		iban = self.iban.replace(" ", "").upper()
		if iban.startswith("IR"):
			iban = iban[2:]
		self.iban = f"IR{iban}" if iban else None

	def set_created_at(self):
		if not self.created_at:
			self.created_at = now_datetime()


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def get_permission_query_conditions(user: str | None = None) -> str:
	"""Restrict list/report access so an Investor sees only their own profile."""
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	return "(`tabInvestor Profile`.`user` = {user})".format(user=frappe.db.escape(user))


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	"""Document-level guard mirroring the list query for direct doc access."""
	user = user or frappe.session.user
	if _is_privileged(user):
		return True
	return doc.user == user
