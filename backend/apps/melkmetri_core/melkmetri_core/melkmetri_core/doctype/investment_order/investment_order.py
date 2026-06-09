# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import flt, now_datetime

from melkmetri_core.services import investment_service as svc

# Roles that may see/manage every order (row-level bypass).
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Project Manager")
# Roles allowed to confirm an order or cancel a confirmed one.
CONFIRM_ROLES = ("System Manager", "Platform Admin")

# Statuses that consume/intend capacity (and are subject to amount/capacity checks).
ACTIVE_STATUSES = ("Draft", "Pending Payment", "Confirmed")
# Statuses requiring the project to be public + Open for Investment.
OPEN_REQUIRED_STATUSES = ("Draft", "Pending Payment")
# Statuses requiring Approved KYC.
KYC_GATED_STATUSES = ("Pending Payment", "Confirmed")

# Allowed order_status transitions (old -> set of permitted new). ``None`` = creation.
ALLOWED_TRANSITIONS = {
	None: {"Draft", "Pending Payment"},
	"Draft": {"Draft", "Pending Payment", "Cancelled"},
	"Pending Payment": {"Pending Payment", "Confirmed", "Cancelled", "Expired"},
	"Confirmed": {"Confirmed", "Cancelled"},
	"Cancelled": {"Cancelled"},
	"Expired": {"Expired"},
}

_EPSILON = 1e-9


class InvestmentOrder(Document):
	def before_insert(self):
		# Always populate a unique idempotency key to (a) honour the unique
		# constraint and (b) avoid the MariaDB "Duplicate entry ''" pitfall for
		# multiple orders created without an explicit key.
		if not self.idempotency_key:
			self.idempotency_key = frappe.generate_hash(length=24)

	def validate(self):
		if not self.order_status:
			self.order_status = "Draft"
		self.copy_investor_snapshot()
		self.copy_project_snapshot()
		self.validate_basic()
		self.validate_ownership()
		self.calculate_amounts()
		self.validate_kyc_gate()
		self.validate_project_open()
		self.validate_minimum_investment()
		self.capacity_snapshot_and_check()
		self.validate_status_transition()
		self.set_timestamps()

	# --- snapshots -----------------------------------------------------

	def copy_investor_snapshot(self):
		if not self.investor_profile:
			return
		profile = frappe.db.get_value(
			"Investor Profile",
			self.investor_profile,
			["user", "full_name", "kyc_status"],
			as_dict=True,
		)
		if profile:
			self.user = profile.user
			self.investor_full_name = profile.full_name
			self.kyc_status = profile.kyc_status

	def copy_project_snapshot(self):
		if not self.project:
			return
		project = frappe.db.get_value(
			"Property Project",
			self.project,
			[
				"project_name",
				"project_status",
				"price_per_meter",
				"minimum_investment_amount",
				"investable_area_m2",
				"is_public",
			],
			as_dict=True,
		)
		if project:
			self.project_name = project.project_name
			self.project_status = project.project_status
			self.minimum_investment_amount = project.minimum_investment_amount
			self.project_investable_area_m2 = project.investable_area_m2
			# transient flag (not a stored field) used by the open-project gate
			self._project_is_public = project.is_public

	# --- validation ----------------------------------------------------

	def validate_basic(self):
		if not self.investor_profile:
			frappe.throw(_("An investor profile is required."))
		if not self.project:
			frappe.throw(_("A project is required."))
		if flt(self.requested_meters) <= 0:
			frappe.throw(_("Requested meters must be greater than 0."))

	def validate_ownership(self):
		"""A non-privileged investor may only act on their own orders."""
		actor = frappe.session.user
		if actor == "Administrator" or _is_privileged(actor):
			return
		if self.user and self.user != actor:
			frappe.throw(_("You cannot create or modify an order for another investor."))

	def calculate_amounts(self):
		if not self.project:
			return
		amounts = svc.calculate_investment_amount(self.project, self.requested_meters)
		self.price_per_meter = amounts["price_per_meter"]
		self.gross_amount = amounts["gross_amount"]
		self.platform_fee = amounts["platform_fee"]
		self.payable_amount = amounts["payable_amount"]

	def validate_kyc_gate(self):
		if self.order_status in KYC_GATED_STATUSES and self.kyc_status != "Approved":
			frappe.throw(
				_("Investor KYC must be Approved before the order can move to {0}.").format(
					self.order_status
				),
				title=_("KYC Not Approved"),
			)

	def validate_project_open(self):
		if self.order_status not in OPEN_REQUIRED_STATUSES:
			return
		if not getattr(self, "_project_is_public", 0) or self.project_status != "Open for Investment":
			frappe.throw(
				_("The project must be public and 'Open for Investment' to place this order."),
				title=_("Project Not Open"),
			)

	def validate_minimum_investment(self):
		if self.order_status not in ACTIVE_STATUSES:
			return
		minimum = flt(self.minimum_investment_amount)
		if minimum and flt(self.payable_amount) < minimum:
			frappe.throw(
				_("Payable amount ({0}) is below the project's minimum investment ({1}).").format(
					flt(self.payable_amount), minimum
				),
				title=_("Below Minimum Investment"),
			)

	def capacity_snapshot_and_check(self):
		if not self.project:
			return
		exclude = None if self.is_new() else self.name
		reserved = svc.get_project_reserved_meters(self.project, exclude_order=exclude)
		confirmed = svc.get_project_confirmed_meters(self.project, exclude_order=exclude)
		investable = flt(self.project_investable_area_m2)
		available = investable - reserved - confirmed

		self.project_reserved_meters = reserved
		self.project_confirmed_meters = confirmed
		self.project_available_meters = available

		if self.order_status in ACTIVE_STATUSES and flt(self.requested_meters) > available + _EPSILON:
			frappe.throw(
				_("Requested meters ({0}) exceed the available capacity ({1}).").format(
					flt(self.requested_meters), available
				),
				title=_("Insufficient Capacity"),
			)

	def validate_status_transition(self):
		previous = self.get_doc_before_save()
		old = previous.order_status if previous else None
		new = self.order_status

		if new not in ALLOWED_TRANSITIONS.get(old, set()):
			frappe.throw(
				_("Invalid order status transition: {0} → {1}.").format(old or _("New"), new),
				title=_("Invalid Transition"),
			)

		# Investors may not confirm directly — only the service flag or a
		# privileged actor (i.e. the future payment service) may.
		if new == "Confirmed" and old != "Confirmed":
			if not (self.flags.get("allow_confirm") or _actor_can_confirm()):
				frappe.throw(
					_("Investors cannot confirm orders directly; confirmation is done by the payment service."),
					title=_("Confirmation Not Allowed"),
				)

		# Reversing a confirmed order is an admin-only correction.
		if old == "Confirmed" and new == "Cancelled" and not _actor_can_confirm():
			frappe.throw(
				_("Only Platform Admin or System Manager can cancel a confirmed order."),
				title=_("Cancellation Not Allowed"),
			)

	def set_timestamps(self):
		if not self.created_at:
			self.created_at = now_datetime()
		if self.order_status == "Confirmed" and not self.confirmed_at:
			self.confirmed_at = now_datetime()
		if self.order_status == "Cancelled" and not self.cancelled_at:
			self.cancelled_at = now_datetime()


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def _actor_can_confirm() -> bool:
	return any(role in CONFIRM_ROLES for role in frappe.get_roles(frappe.session.user))


def get_permission_query_conditions(user: str | None = None) -> str:
	"""Investors only see their own orders; privileged roles see all."""
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	return "(`tabInvestment Order`.`user` = {user})".format(user=frappe.db.escape(user))


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	# 'create' is governed by DocPerm; the row owner field is not populated until
	# validate runs, so row-level scoping only applies to existing records.
	if ptype == "create":
		return True
	if _is_privileged(user):
		return True
	return doc.user == user
