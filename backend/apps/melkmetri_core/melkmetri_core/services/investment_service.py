# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Service layer for Investment Orders.

This module is the **single source of truth** for project investment capacity
and for the create / cancel / confirm lifecycle of an Investment Order.

Boundaries (Batch 3): an Investment Order is only a reservation/intent layer.
No money movement, no Payment Transaction, no Wallet Ledger, and no Ownership
allocation happen here — those belong to later batches.
"""

from decimal import Decimal

import frappe
from frappe import _
from frappe.utils import flt

# Order statuses that consume project capacity.
RESERVED_STATUS = "Pending Payment"
CONFIRMED_STATUS = "Confirmed"
# Statuses that never consume capacity: Draft, Cancelled, Expired.


def _sum_requested_meters(project: str, status: str, exclude_order: str | None = None) -> float:
	"""Sum requested_meters for a project's orders in a given status."""
	orders = frappe.get_all(
		"Investment Order",
		filters={"project": project, "order_status": status},
		fields=["name", "requested_meters"],
	)
	total = 0.0
	for order in orders:
		if exclude_order and order.name == exclude_order:
			continue
		total += flt(order.requested_meters)
	return total


def get_project_reserved_meters(project: str, exclude_order: str | None = None) -> float:
	"""Meters reserved by orders awaiting payment (status = Pending Payment)."""
	return _sum_requested_meters(project, RESERVED_STATUS, exclude_order)


def get_project_confirmed_meters(project: str, exclude_order: str | None = None) -> float:
	"""Meters locked by confirmed orders (status = Confirmed)."""
	return _sum_requested_meters(project, CONFIRMED_STATUS, exclude_order)


def get_project_available_meters(project: str, exclude_order: str | None = None) -> float:
	"""available = investable_area_m2 - reserved - confirmed."""
	investable = flt(frappe.db.get_value("Property Project", project, "investable_area_m2"))
	reserved = get_project_reserved_meters(project, exclude_order)
	confirmed = get_project_confirmed_meters(project, exclude_order)
	return investable - reserved - confirmed


def calculate_investment_amount(project: str, requested_meters) -> dict:
	"""Compute order money fields using Decimal arithmetic.

	Returns floats for storage (Frappe Currency is float-backed) but performs
	the multiplication/addition in Decimal to avoid binary float drift.
	"""
	price_per_meter, minimum_investment_amount = frappe.db.get_value(
		"Property Project", project, ["price_per_meter", "minimum_investment_amount"]
	) or (0, 0)

	price = Decimal(str(flt(price_per_meter)))
	meters = Decimal(str(flt(requested_meters)))
	gross = price * meters
	platform_fee = Decimal("0")
	payable = gross + platform_fee

	return {
		"price_per_meter": flt(price),
		"gross_amount": flt(gross),
		"platform_fee": flt(platform_fee),
		"payable_amount": flt(payable),
		"minimum_investment_amount": flt(minimum_investment_amount),
	}


def _resolve_investor_profile(user: str) -> str:
	profile = frappe.db.get_value("Investor Profile", {"user": user}, "name")
	if not profile:
		frappe.throw(_("No Investor Profile found for user {0}.").format(user))
	return profile


def create_investment_order(
	user: str, project: str, requested_meters, idempotency_key: str | None = None
):
	"""Create a Draft Investment Order for ``user`` on ``project``.

	Idempotency: if ``idempotency_key`` is supplied and an order with that key
	already exists for the same investor, the existing order is returned
	instead of creating a duplicate intent.
	"""
	profile = _resolve_investor_profile(user)

	if idempotency_key:
		existing = frappe.db.get_value(
			"Investment Order", {"idempotency_key": idempotency_key}, "name"
		)
		if existing:
			existing_doc = frappe.get_doc("Investment Order", existing)
			if existing_doc.investor_profile == profile:
				return existing_doc
			frappe.throw(_("This idempotency key is already used by another investor."))

	order = frappe.get_doc(
		{
			"doctype": "Investment Order",
			"investor_profile": profile,
			"project": project,
			"requested_meters": requested_meters,
			"order_status": "Draft",
			"idempotency_key": idempotency_key or None,
		}
	)
	order.insert()
	return order


def cancel_investment_order(order_name: str, user: str | None = None):
	"""Cancel an order. The DocType transition guard enforces who/what is allowed."""
	order = frappe.get_doc("Investment Order", order_name)
	order.order_status = "Cancelled"
	order.save()
	return order


def mark_order_confirmed(order_name: str):
	"""Privileged/service-only confirmation: Pending Payment -> Confirmed.

	Sets ``confirmed_at`` via the controller. Deliberately does NOT create any
	Payment Transaction, Wallet Ledger, Ownership Lot, or Ownership Ledger —
	confirmation here is purely the intent-state transition.
	"""
	order = frappe.get_doc("Investment Order", order_name)
	order.flags.allow_confirm = True
	order.order_status = "Confirmed"
	order.save()
	return order
