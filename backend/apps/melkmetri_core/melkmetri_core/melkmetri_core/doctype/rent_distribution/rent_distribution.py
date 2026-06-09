# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import flt, now_datetime

# Roles allowed to approve / post / cancel a distribution.
MANAGE_ROLES = ("System Manager", "Platform Admin", "Finance Manager")

ALLOWED_TRANSITIONS = {
	None: {"Draft"},
	"Draft": {"Draft", "Approved", "Cancelled"},
	"Approved": {"Approved", "Posted", "Cancelled"},
	"Posted": {"Posted"},
	"Cancelled": {"Cancelled"},
}
MANAGED_STATUSES = ("Approved", "Posted", "Cancelled")


class RentDistribution(Document):
	def before_insert(self):
		if not self.idempotency_key:
			self.idempotency_key = frappe.generate_hash(length=24)

	def validate(self):
		if not self.status:
			self.status = "Draft"
		self.copy_project_snapshot()
		self.validate_basic()
		self.validate_status_transition()
		self.set_timestamps()

	def copy_project_snapshot(self):
		if not self.project:
			frappe.throw(_("A project is required."))
		self.project_name = frappe.db.get_value("Property Project", self.project, "project_name")

	def validate_basic(self):
		if not self.period:
			frappe.throw(_("A distribution period is required."))
		if flt(self.total_distribution_amount) <= 0:
			frappe.throw(_("Total distribution amount must be greater than 0."))

	def validate_status_transition(self):
		previous = self.get_doc_before_save()
		old = previous.status if previous else None
		new = self.status
		if new not in ALLOWED_TRANSITIONS.get(old, set()):
			frappe.throw(
				_("Invalid distribution status transition: {0} → {1}.").format(old or _("New"), new),
				title=_("Invalid Transition"),
			)
		# Approve / post / cancel are privileged operations — investors may not.
		if new in MANAGED_STATUSES and new != old and not _actor_can_manage():
			frappe.throw(
				_("Only Finance Manager / Platform Admin / System Manager may approve, post or cancel a distribution."),
				title=_("Not Allowed"),
			)

	def set_timestamps(self):
		if not self.created_at:
			self.created_at = now_datetime()
		if self.status == "Approved":
			if not self.approved_at:
				self.approved_at = now_datetime()
			if not self.approved_by:
				self.approved_by = frappe.session.user
		if self.status == "Posted" and not self.posted_at:
			self.posted_at = now_datetime()
		if self.status == "Cancelled" and not self.cancelled_at:
			self.cancelled_at = now_datetime()


def _actor_can_manage() -> bool:
	return any(role in MANAGE_ROLES for role in frappe.get_roles(frappe.session.user))
