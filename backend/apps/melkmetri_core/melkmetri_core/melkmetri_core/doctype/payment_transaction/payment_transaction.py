# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import flt, now_datetime

# Roles that may see/manage every payment (row-level bypass) and confirm payments.
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Finance Manager")
CONFIRM_ROLES = PRIVILEGED_ROLES

# Allowed status transitions (old -> permitted new). ``None`` = creation.
ALLOWED_TRANSITIONS = {
	None: {"Pending"},
	"Pending": {"Pending", "Confirmed", "Failed", "Cancelled"},
	"Confirmed": {"Confirmed", "Refunded"},
	"Failed": {"Failed"},
	"Cancelled": {"Cancelled"},
	"Refunded": {"Refunded"},
}

# Statuses after which the record is financially settled and must not be deleted.
SETTLED_STATUSES = ("Confirmed", "Refunded")

_EPSILON = 1e-6


class PaymentTransaction(Document):
	def before_insert(self):
		if not self.idempotency_key:
			self.idempotency_key = frappe.generate_hash(length=24)

	def validate(self):
		# Normalise empty gateway_reference to NULL so the unique index allows
		# many payments without a gateway reference (avoids "Duplicate entry ''").
		if not self.gateway_reference:
			self.gateway_reference = None

		if not self.status:
			self.status = "Pending"

		self.copy_investor_snapshot()
		self.validate_basic()
		self.validate_investment_payment()
		self.validate_status_transition()
		self.set_timestamps()

	def on_trash(self):
		if self.status in SETTLED_STATUSES:
			frappe.throw(
				_("A {0} payment transaction cannot be deleted.").format(self.status),
				title=_("Delete Not Allowed"),
			)

	# --- helpers -------------------------------------------------------

	def copy_investor_snapshot(self):
		if not self.investor_profile:
			frappe.throw(_("An investor profile is required."))
		profile = frappe.db.get_value(
			"Investor Profile", self.investor_profile, ["user", "full_name"], as_dict=True
		)
		if profile:
			self.user = profile.user
			self.investor_full_name = profile.full_name

	def validate_basic(self):
		if flt(self.amount) <= 0:
			frappe.throw(_("Amount must be greater than 0."))

	def validate_investment_payment(self):
		if self.transaction_type != "Investment Payment":
			return
		if not self.investment_order:
			frappe.throw(_("An investment order is required for an Investment Payment."))
		payable = flt(frappe.db.get_value("Investment Order", self.investment_order, "payable_amount"))
		if abs(flt(self.amount) - payable) > _EPSILON:
			frappe.throw(
				_("Payment amount ({0}) must equal the investment order payable amount ({1}).").format(
					flt(self.amount), payable
				),
				title=_("Amount Mismatch"),
			)

	def validate_status_transition(self):
		previous = self.get_doc_before_save()
		old = previous.status if previous else None
		new = self.status

		if new not in ALLOWED_TRANSITIONS.get(old, set()):
			frappe.throw(
				_("Invalid payment status transition: {0} → {1}.").format(old or _("New"), new),
				title=_("Invalid Transition"),
			)

		# Investors cannot confirm a payment manually — only the payment service
		# (which sets the flag) or a privileged actor may.
		if new == "Confirmed" and old != "Confirmed":
			if not (self.flags.get("allow_confirm") or _actor_can_confirm()):
				frappe.throw(
					_("Investors cannot confirm payments directly; confirmation is done by the payment service."),
					title=_("Confirmation Not Allowed"),
				)

		if new == "Failed" and not (self.failure_reason and self.failure_reason.strip()):
			frappe.throw(_("A failure reason is required when a payment is marked Failed."))

	def set_timestamps(self):
		if not self.requested_at:
			self.requested_at = now_datetime()
		stamp_map = {
			"Confirmed": "confirmed_at",
			"Failed": "failed_at",
			"Refunded": "refunded_at",
			"Cancelled": "cancelled_at",
		}
		field = stamp_map.get(self.status)
		if field and not self.get(field):
			self.set(field, now_datetime())


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def _actor_can_confirm() -> bool:
	return any(role in CONFIRM_ROLES for role in frappe.get_roles(frappe.session.user))


def get_permission_query_conditions(user: str | None = None) -> str:
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	return "(`tabPayment Transaction`.`user` = {user})".format(user=frappe.db.escape(user))


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	if _is_privileged(user):
		return True
	return doc.user == user
