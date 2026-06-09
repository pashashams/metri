# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

from decimal import Decimal

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import flt, now_datetime

# Roles that may see/manage every order (row-level bypass).
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Finance Manager")

ALLOWED_TRANSITIONS = {
	None: {"Open"},
	"Open": {"Open", "Partially Filled", "Filled", "Cancelled", "Expired"},
	"Partially Filled": {"Partially Filled", "Filled", "Cancelled", "Expired"},
	"Filled": {"Filled"},
	"Cancelled": {"Cancelled"},
	"Expired": {"Expired"},
}


class SecondaryMarketOrder(Document):
	def before_insert(self):
		if not self.idempotency_key:
			self.idempotency_key = frappe.generate_hash(length=24)

	def validate(self):
		if not self.status:
			self.status = "Open"
		self.copy_snapshots()
		self.validate_basic()
		self.validate_ownership_actor()
		self.compute_amount()
		if self.is_new():
			self.remaining_meters = self.meters
		self.validate_remaining_bounds()
		self.validate_sell_side()
		self.validate_status_transition()
		if not self.created_at:
			self.created_at = now_datetime()
		if self.status == "Cancelled" and not self.cancelled_at:
			self.cancelled_at = now_datetime()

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

	def validate_basic(self):
		if not self.order_type:
			frappe.throw(_("An order type is required."))
		if flt(self.meters) <= 0:
			frappe.throw(_("Order meters must be greater than 0."))
		if flt(self.limit_price_per_meter) <= 0:
			frappe.throw(_("Limit price per meter must be greater than 0."))

	def validate_ownership_actor(self):
		actor = frappe.session.user
		if actor == "Administrator" or _is_privileged(actor):
			return
		if self.user and self.user != actor:
			frappe.throw(_("You cannot create or modify an order for another investor."))

	def compute_amount(self):
		total = Decimal(str(flt(self.meters))) * Decimal(str(flt(self.limit_price_per_meter)))
		self.total_order_amount = flt(total)

	def validate_remaining_bounds(self):
		if flt(self.remaining_meters) < 0:
			frappe.throw(_("Remaining meters cannot be negative."))
		if flt(self.remaining_meters) > flt(self.meters) + 1e-9:
			frappe.throw(_("Remaining meters cannot exceed the ordered meters."))

	def validate_sell_side(self):
		if self.order_type != "Sell":
			return
		if not self.ownership_lot:
			frappe.throw(_("A Sell order requires a source ownership lot."))
		lot = frappe.db.get_value(
			"Ownership Lot", self.ownership_lot, ["investor_profile", "project"], as_dict=True
		)
		if not lot:
			frappe.throw(_("The referenced ownership lot does not exist."))
		if lot.investor_profile != self.investor_profile:
			frappe.throw(_("The ownership lot does not belong to this investor."))
		if lot.project != self.project:
			frappe.throw(_("The ownership lot is not part of this project."))

	def validate_status_transition(self):
		previous = self.get_doc_before_save()
		old = previous.status if previous else None
		if self.status not in ALLOWED_TRANSITIONS.get(old, set()):
			frappe.throw(
				_("Invalid order status transition: {0} → {1}.").format(old or _("New"), self.status),
				title=_("Invalid Transition"),
			)


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def get_permission_query_conditions(user: str | None = None) -> str:
	"""Investors see their own orders plus any Open (public) market order."""
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	escaped = frappe.db.escape(user)
	return (
		"(`tabSecondary Market Order`.`user` = {user} "
		"or `tabSecondary Market Order`.`status` = 'Open')"
	).format(user=escaped)


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	if _is_privileged(user):
		return True
	return doc.user == user or doc.status == "Open"
