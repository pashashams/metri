# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

from decimal import Decimal

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import flt, now_datetime

# Roles that may see/manage every ownership ledger entry (row-level bypass).
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Finance Manager")

# movement_type -> required sign of meters_delta (None = any non-zero sign).
POSITIVE_MOVEMENTS = ("Buy",)
NEGATIVE_MOVEMENTS = ("Sell", "Exit")


class OwnershipLedger(Document):
	"""Immutable audit trail of ownership meter movements."""

	def before_insert(self):
		if not self.idempotency_key:
			self.idempotency_key = frappe.generate_hash(length=24)

	def validate(self):
		self.copy_snapshots()
		self.validate_movement()
		self.compute_amount()
		if not self.posting_date:
			self.posting_date = now_datetime()

	def on_update(self):
		if self.get_doc_before_save() is not None:
			frappe.throw(
				_("Ownership Ledger entries are immutable and cannot be edited."),
				title=_("Immutable Ledger"),
			)

	def on_trash(self):
		frappe.throw(
			_("Ownership Ledger entries are immutable and cannot be deleted."),
			title=_("Immutable Ledger"),
		)

	# --- helpers -------------------------------------------------------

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

	def validate_movement(self):
		if not self.movement_type:
			frappe.throw(_("A movement type is required."))
		if flt(self.meters_delta) == 0:
			frappe.throw(_("Meters delta cannot be zero."))
		if self.movement_type in POSITIVE_MOVEMENTS and flt(self.meters_delta) <= 0:
			frappe.throw(_("A '{0}' movement must have a positive meters delta.").format(self.movement_type))
		if self.movement_type in NEGATIVE_MOVEMENTS and flt(self.meters_delta) >= 0:
			frappe.throw(_("A '{0}' movement must have a negative meters delta.").format(self.movement_type))

	def compute_amount(self):
		# Derive amount from price * |meters_delta| only when not explicitly set.
		if not self.amount and self.price_per_meter and self.meters_delta:
			amount = Decimal(str(abs(flt(self.meters_delta)))) * Decimal(str(flt(self.price_per_meter)))
			self.amount = flt(amount)


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def get_permission_query_conditions(user: str | None = None) -> str:
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	return "(`tabOwnership Ledger`.`user` = {user})".format(user=frappe.db.escape(user))


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	if _is_privileged(user):
		return True
	return doc.user == user
