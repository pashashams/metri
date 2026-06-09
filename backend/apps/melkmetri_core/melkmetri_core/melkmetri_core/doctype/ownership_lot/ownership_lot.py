# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

from decimal import Decimal

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import flt, now_datetime

# Roles that may see/manage every ownership lot (row-level bypass).
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Finance Manager")


class OwnershipLot(Document):
	"""Current ownership position of an investor in a project.

	This is mutable current-state (lock/release/status change). Every movement
	is *also* recorded in the immutable Ownership Ledger by the service layer.
	"""

	def validate(self):
		self.copy_snapshots()
		self.validate_meters()
		self.compute_derived()
		if not self.acquired_at:
			self.acquired_at = now_datetime()

	def copy_snapshots(self):
		if not self.investor_profile:
			frappe.throw(_("An investor profile is required."))
		if not self.project:
			frappe.throw(_("A project is required."))
		profile = frappe.db.get_value(
			"Investor Profile", self.investor_profile, ["user", "full_name"], as_dict=True
		)
		if profile:
			self.user = profile.user
			self.investor_full_name = profile.full_name
		self.project_name = frappe.db.get_value("Property Project", self.project, "project_name")

	def validate_meters(self):
		# A fully divested lot legitimately reaches 0 meters once Sold/Exited
		# (e.g. via a secondary-market sale); otherwise meters must be positive.
		if flt(self.owned_meters) < 0:
			frappe.throw(_("Owned meters cannot be negative."))
		if flt(self.owned_meters) == 0 and self.status not in ("Sold", "Exited"):
			frappe.throw(_("Owned meters must be greater than 0."))
		if flt(self.locked_meters) < 0:
			frappe.throw(_("Locked meters cannot be negative."))
		if flt(self.locked_meters) > flt(self.owned_meters):
			frappe.throw(_("Locked meters cannot exceed owned meters."))
		if flt(self.acquisition_price_per_meter) <= 0:
			frappe.throw(_("Acquisition price per meter must be greater than 0."))

	def compute_derived(self):
		self.available_meters = flt(self.owned_meters) - flt(self.locked_meters)
		total = Decimal(str(flt(self.owned_meters))) * Decimal(
			str(flt(self.acquisition_price_per_meter))
		)
		self.total_acquisition_amount = flt(total)


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def get_permission_query_conditions(user: str | None = None) -> str:
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	return "(`tabOwnership Lot`.`user` = {user})".format(user=frappe.db.escape(user))


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	if _is_privileged(user):
		return True
	return doc.user == user
