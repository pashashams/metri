# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import now_datetime

# Roles permitted to review (approve / reject) a KYC Verification.
REVIEWER_ROLES = ("System Manager", "Platform Admin", "Compliance Officer")
# Roles allowed to see every KYC record (not just their own).
PRIVILEGED_ROLES = REVIEWER_ROLES


class KYCVerification(Document):
	def before_insert(self):
		if not self.submitted_at:
			self.submitted_at = now_datetime()
		if not self.status:
			self.status = "Pending"

	def validate(self):
		self.sync_from_investor_profile()
		self.validate_rejection_reason()
		self.apply_review_decision()

	def on_update(self):
		self.propagate_status_to_profile()

	# --- helpers -------------------------------------------------------

	def sync_from_investor_profile(self):
		"""Copy identity fields from the linked Investor Profile (source of truth)."""
		if not self.investor_profile:
			return

		profile = frappe.get_doc("Investor Profile", self.investor_profile)
		self.user = profile.user
		self.full_name = profile.full_name
		self.national_id = profile.national_id

	def validate_rejection_reason(self):
		if self.status == "Rejected" and not (self.rejection_reason and self.rejection_reason.strip()):
			frappe.throw(
				_("A rejection reason (دلیل رد) is required when the status is Rejected."),
				title=_("Rejection Reason Required"),
			)

	def _status_changed_to(self, *targets) -> bool:
		previous = self.get_doc_before_save()
		previous_status = previous.status if previous else None
		return self.status in targets and self.status != previous_status

	def apply_review_decision(self):
		"""Stamp reviewer fields when a decision is made; block self-review."""
		if self._status_changed_to("Approved", "Rejected"):
			self._guard_against_self_review()
			self.reviewed_by = frappe.session.user
			self.reviewed_at = now_datetime()

	def _guard_against_self_review(self):
		"""An investor cannot directly approve/reject their own KYC."""
		actor = frappe.session.user
		if actor == "Administrator":
			return
		if self.user == actor and not any(role in REVIEWER_ROLES for role in frappe.get_roles(actor)):
			frappe.throw(
				_("You cannot review your own KYC verification."),
				title=_("Self-review Not Allowed"),
			)

	def propagate_status_to_profile(self):
		"""Mirror the KYC decision onto the linked Investor Profile."""
		if not self.investor_profile:
			return

		current = frappe.db.get_value("Investor Profile", self.investor_profile, "kyc_status")
		if current != self.status:
			frappe.db.set_value("Investor Profile", self.investor_profile, "kyc_status", self.status)


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def get_permission_query_conditions(user: str | None = None) -> str:
	"""Restrict list/report access so an Investor sees only their own KYC records."""
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	return "(`tabKYC Verification`.`user` = {user})".format(user=frappe.db.escape(user))


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	if _is_privileged(user):
		return True
	return doc.user == user
