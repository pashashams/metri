# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

from decimal import Decimal

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import flt, now_datetime

# Roles that may see/manage every trade (row-level bypass).
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Finance Manager")

ALLOWED_TRANSITIONS = {
	None: {"Draft"},
	"Draft": {"Draft", "Executed", "Cancelled", "Failed"},
	"Executed": {"Executed"},
	"Cancelled": {"Cancelled"},
	"Failed": {"Failed"},
}


class SecondaryMarketTrade(Document):
	def before_insert(self):
		if not self.idempotency_key:
			self.idempotency_key = frappe.generate_hash(length=24)

	def validate(self):
		previous = self.get_doc_before_save()
		# Immutable once executed: block any edit to an already-Executed trade.
		if previous is not None and previous.status == "Executed":
			frappe.throw(
				_("An executed trade is immutable and cannot be edited."),
				title=_("Immutable Trade"),
			)
		if not self.status:
			self.status = "Draft"
		self.copy_snapshots()
		self.validate_basic()
		self.compute_amount()
		self.validate_status_transition(previous)
		if self.status == "Executed" and not self.executed_at:
			self.executed_at = now_datetime()

	def on_trash(self):
		if self.status == "Executed":
			frappe.throw(
				_("An executed trade cannot be deleted."),
				title=_("Delete Not Allowed"),
			)

	# --- helpers -------------------------------------------------------

	def copy_snapshots(self):
		if self.buyer:
			self.buyer_user = frappe.db.get_value("Investor Profile", self.buyer, "user")
		if self.seller:
			self.seller_user = frappe.db.get_value("Investor Profile", self.seller, "user")
		if self.project:
			self.project_name = frappe.db.get_value("Property Project", self.project, "project_name")

	def validate_basic(self):
		if not self.buy_order or not self.sell_order:
			frappe.throw(_("Both a buy order and a sell order are required."))
		if not self.buyer or not self.seller:
			frappe.throw(_("Both buyer and seller are required."))
		if self.buyer == self.seller:
			frappe.throw(_("Buyer and seller cannot be the same investor."))
		if flt(self.meters) <= 0:
			frappe.throw(_("Trade meters must be greater than 0."))
		if flt(self.price_per_meter) <= 0:
			frappe.throw(_("Trade price per meter must be greater than 0."))

	def compute_amount(self):
		total = Decimal(str(flt(self.meters))) * Decimal(str(flt(self.price_per_meter)))
		self.total_amount = flt(total)

	def validate_status_transition(self, previous):
		old = previous.status if previous else None
		if self.status not in ALLOWED_TRANSITIONS.get(old, set()):
			frappe.throw(
				_("Invalid trade status transition: {0} → {1}.").format(old or _("New"), self.status),
				title=_("Invalid Transition"),
			)


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def get_permission_query_conditions(user: str | None = None) -> str:
	"""Investors see only trades where they are the buyer or the seller."""
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	escaped = frappe.db.escape(user)
	return (
		"(`tabSecondary Market Trade`.`buyer_user` = {user} "
		"or `tabSecondary Market Trade`.`seller_user` = {user})"
	).format(user=escaped)


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	if _is_privileged(user):
		return True
	return doc.buyer_user == user or doc.seller_user == user
