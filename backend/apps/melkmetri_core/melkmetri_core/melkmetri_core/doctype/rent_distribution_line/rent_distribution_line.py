# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

from decimal import Decimal

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import flt, now_datetime

# Roles that may see/manage every line (row-level bypass).
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Finance Manager")

ALLOWED_TRANSITIONS = {
	None: {"Pending"},
	"Pending": {"Pending", "Posted", "Cancelled"},
	"Posted": {"Posted"},
	"Cancelled": {"Cancelled"},
}


class RentDistributionLine(Document):
	def before_insert(self):
		if not self.idempotency_key:
			self.idempotency_key = frappe.generate_hash(length=24)

	def validate(self):
		if not self.status:
			self.status = "Pending"
		self.copy_parent_snapshot()
		self.copy_investor_snapshot()
		self.validate_amounts()
		self.validate_status_transition()
		if self.status == "Posted" and not self.posted_at:
			self.posted_at = now_datetime()

	def copy_parent_snapshot(self):
		if not self.rent_distribution:
			frappe.throw(_("A parent rent distribution is required."))
		parent = frappe.db.get_value(
			"Rent Distribution", self.rent_distribution, ["project", "project_name", "period"], as_dict=True
		)
		if parent:
			self.project = parent.project
			self.project_name = parent.project_name
			self.period = parent.period

	def copy_investor_snapshot(self):
		if not self.investor_profile:
			frappe.throw(_("An investor profile is required."))
		profile = frappe.db.get_value(
			"Investor Profile", self.investor_profile, ["user", "full_name"], as_dict=True
		)
		if profile:
			self.user = profile.user
			self.investor_full_name = profile.full_name

	def validate_amounts(self):
		if flt(self.owned_meters) <= 0:
			frappe.throw(_("Owned meters must be greater than 0."))
		if flt(self.amount_per_meter) < 0:
			frappe.throw(_("Amount per meter cannot be negative."))
		amount = Decimal(str(flt(self.owned_meters))) * Decimal(str(flt(self.amount_per_meter)))
		self.amount = flt(amount)

	def validate_status_transition(self):
		previous = self.get_doc_before_save()
		old = previous.status if previous else None
		if self.status not in ALLOWED_TRANSITIONS.get(old, set()):
			frappe.throw(
				_("Invalid line status transition: {0} → {1}.").format(old or _("New"), self.status),
				title=_("Invalid Transition"),
			)


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def get_permission_query_conditions(user: str | None = None) -> str:
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	return "(`tabRent Distribution Line`.`user` = {user})".format(user=frappe.db.escape(user))


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	if _is_privileged(user):
		return True
	return doc.user == user
