# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Ownership service — current-state Ownership Lots + immutable Ownership Ledger.

This is ownership foundation only. It does NOT touch Wallet Ledger or Payment
Transaction. The Payment batch will later call these services *after* payment
confirmation. No Secondary Market orders are created here.
"""

from decimal import Decimal

import frappe
from frappe import _
from frappe.utils import flt

_EPSILON = 1e-9

# Lot statuses that still represent a live position the investor holds.
LIVE_LOT_STATUSES = ("Active", "Locked", "Listed For Sale")


def get_project_owned_meters(investor_profile: str, project: str) -> float:
	rows = frappe.get_all(
		"Ownership Lot",
		filters={
			"investor_profile": investor_profile,
			"project": project,
			"status": ["in", LIVE_LOT_STATUSES],
		},
		fields=["owned_meters"],
	)
	return sum(flt(r.owned_meters) for r in rows)


def get_user_ownership_summary(investor_profile: str) -> dict:
	rows = frappe.get_all(
		"Ownership Lot",
		filters={"investor_profile": investor_profile, "status": ["in", LIVE_LOT_STATUSES]},
		fields=["project", "owned_meters", "locked_meters", "available_meters", "total_acquisition_amount"],
	)
	owned = locked = available = 0.0
	amount = Decimal("0")
	by_project: dict = {}
	for r in rows:
		owned += flt(r.owned_meters)
		locked += flt(r.locked_meters)
		available += flt(r.available_meters)
		amount += Decimal(str(flt(r.total_acquisition_amount)))
		by_project.setdefault(r.project, 0.0)
		by_project[r.project] += flt(r.owned_meters)
	return {
		"lot_count": len(rows),
		"total_owned_meters": owned,
		"total_locked_meters": locked,
		"total_available_meters": available,
		"total_acquisition_amount": flt(amount),
		"by_project": by_project,
	}


def create_ownership_ledger_entry(
	investor_profile: str,
	project: str,
	movement_type: str,
	meters_delta,
	price_per_meter=None,
	amount=None,
	source_doctype: str | None = None,
	source_name: str | None = None,
	ownership_lot: str | None = None,
	description: str | None = None,
	idempotency_key: str | None = None,
):
	if idempotency_key:
		existing = frappe.db.get_value(
			"Ownership Ledger", {"idempotency_key": idempotency_key}, "name"
		)
		if existing:
			return frappe.get_doc("Ownership Ledger", existing)

	entry = frappe.get_doc(
		{
			"doctype": "Ownership Ledger",
			"investor_profile": investor_profile,
			"project": project,
			"movement_type": movement_type,
			"meters_delta": meters_delta,
			"price_per_meter": price_per_meter,
			"amount": amount,
			"source_doctype": source_doctype,
			"source_name": source_name,
			"ownership_lot": ownership_lot,
			"description": description,
			"idempotency_key": idempotency_key or None,
		}
	)
	entry.insert(ignore_permissions=True)
	return entry


def create_ownership_lot(
	investor_profile: str,
	project: str,
	owned_meters,
	acquisition_price_per_meter,
	source_investment_order: str | None = None,
	status: str = "Active",
):
	lot = frappe.get_doc(
		{
			"doctype": "Ownership Lot",
			"investor_profile": investor_profile,
			"project": project,
			"owned_meters": owned_meters,
			"acquisition_price_per_meter": acquisition_price_per_meter,
			"source_investment_order": source_investment_order,
			"status": status,
		}
	)
	lot.insert(ignore_permissions=True)
	return lot


def create_ownership_from_investment_order(order_name: str):
	"""Create the Ownership Lot + a Buy Ownership Ledger entry for a Confirmed order.

	Idempotent on the source Investment Order: a second call returns the
	existing lot without creating duplicates. Does NOT touch Wallet Ledger or
	Payment Transaction.
	"""
	order = frappe.get_doc("Investment Order", order_name)
	if order.order_status != "Confirmed":
		frappe.throw(
			_("Ownership can only be created from a Confirmed Investment Order."),
			title=_("Order Not Confirmed"),
		)

	existing_lot = frappe.db.get_value(
		"Ownership Lot", {"source_investment_order": order.name}, "name"
	)
	if existing_lot:
		return frappe.get_doc("Ownership Lot", existing_lot)

	lot = create_ownership_lot(
		investor_profile=order.investor_profile,
		project=order.project,
		owned_meters=order.requested_meters,
		acquisition_price_per_meter=order.price_per_meter,
		source_investment_order=order.name,
		status="Active",
	)
	create_ownership_ledger_entry(
		investor_profile=order.investor_profile,
		project=order.project,
		movement_type="Buy",
		meters_delta=flt(order.requested_meters),
		price_per_meter=order.price_per_meter,
		amount=order.payable_amount,
		source_doctype="Investment Order",
		source_name=order.name,
		ownership_lot=lot.name,
		idempotency_key=f"ownbuy::{order.name}",
	)
	return lot


def lock_meters_for_sale(investor_profile: str, project: str, meters):
	"""Lock ``meters`` across the investor's live lots in ``project``.

	Prevents locking more than the currently available meters. Updates Ownership
	Lot current-state only — does NOT create any Secondary Market order.
	"""
	meters = flt(meters)
	if meters <= 0:
		frappe.throw(_("Meters to lock must be greater than 0."))

	lots = frappe.get_all(
		"Ownership Lot",
		filters={
			"investor_profile": investor_profile,
			"project": project,
			"status": ["in", ("Active", "Listed For Sale")],
		},
		fields=["name", "owned_meters", "locked_meters"],
	)
	total_available = sum(flt(l.owned_meters) - flt(l.locked_meters) for l in lots)
	if meters > total_available + _EPSILON:
		frappe.throw(
			_("Cannot lock {0} meters; only {1} are available.").format(meters, total_available),
			title=_("Insufficient Available Meters"),
		)

	remaining = meters
	for row in lots:
		if remaining <= _EPSILON:
			break
		lot = frappe.get_doc("Ownership Lot", row.name)
		lot_available = flt(lot.owned_meters) - flt(lot.locked_meters)
		if lot_available <= 0:
			continue
		take = min(lot_available, remaining)
		lot.locked_meters = flt(lot.locked_meters) + take
		if flt(lot.locked_meters) >= flt(lot.owned_meters) - _EPSILON:
			lot.status = "Locked"
		lot.save(ignore_permissions=True)
		remaining -= take
	return meters


def release_locked_meters(investor_profile: str, project: str, meters):
	"""Release previously locked meters back to available across the investor's lots."""
	meters = flt(meters)
	if meters <= 0:
		frappe.throw(_("Meters to release must be greater than 0."))

	lots = frappe.get_all(
		"Ownership Lot",
		filters={
			"investor_profile": investor_profile,
			"project": project,
			"locked_meters": [">", 0],
		},
		fields=["name", "owned_meters", "locked_meters", "status"],
	)
	total_locked = sum(flt(l.locked_meters) for l in lots)
	if meters > total_locked + _EPSILON:
		frappe.throw(
			_("Cannot release {0} meters; only {1} are locked.").format(meters, total_locked),
			title=_("Insufficient Locked Meters"),
		)

	remaining = meters
	for row in lots:
		if remaining <= _EPSILON:
			break
		lot = frappe.get_doc("Ownership Lot", row.name)
		take = min(flt(lot.locked_meters), remaining)
		lot.locked_meters = flt(lot.locked_meters) - take
		if lot.status == "Locked" and flt(lot.locked_meters) < flt(lot.owned_meters):
			lot.status = "Active"
		lot.save(ignore_permissions=True)
		remaining -= take
	return meters


def sell_from_ownership_lot(
	lot_name: str,
	meters,
	source_doctype: str,
	source_name: str,
	price_per_meter,
	idempotency_key: str | None = None,
):
	"""Reduce a seller's lot by ``meters`` and record an immutable Sell ledger entry.

	The meters being sold must already be locked on the lot (the secondary-market
	Sell order locks them at creation). Idempotent on the ledger idempotency_key.
	"""
	if idempotency_key:
		existing = frappe.db.get_value("Ownership Ledger", {"idempotency_key": idempotency_key}, "name")
		if existing:
			return frappe.get_doc("Ownership Ledger", existing)

	meters = flt(meters)
	if meters <= 0:
		frappe.throw(_("Meters to sell must be greater than 0."))

	lot = frappe.get_doc("Ownership Lot", lot_name)
	if flt(lot.locked_meters) + _EPSILON < meters:
		frappe.throw(_("Not enough locked meters on the lot to complete the sale."))

	lot.owned_meters = flt(lot.owned_meters) - meters
	lot.locked_meters = flt(lot.locked_meters) - meters
	if flt(lot.owned_meters) <= _EPSILON:
		lot.owned_meters = 0
		lot.locked_meters = 0
		lot.status = "Sold"
	lot.save(ignore_permissions=True)

	return create_ownership_ledger_entry(
		investor_profile=lot.investor_profile,
		project=lot.project,
		movement_type="Sell",
		meters_delta=-meters,
		price_per_meter=price_per_meter,
		amount=flt(meters) * flt(price_per_meter),
		source_doctype=source_doctype,
		source_name=source_name,
		ownership_lot=lot.name,
		idempotency_key=idempotency_key,
	)


def buy_secondary_market_ownership(
	investor_profile: str,
	project: str,
	meters,
	price_per_meter,
	source_doctype: str,
	source_name: str,
	idempotency_key: str | None = None,
):
	"""Create a buyer Ownership Lot + a Buy ledger entry for a secondary-market purchase.

	Idempotent on the ledger idempotency_key. Does NOT touch Wallet Ledger.
	"""
	if idempotency_key:
		existing = frappe.db.get_value(
			"Ownership Ledger", {"idempotency_key": idempotency_key}, "ownership_lot"
		)
		if existing:
			return frappe.get_doc("Ownership Lot", existing)

	lot = create_ownership_lot(
		investor_profile=investor_profile,
		project=project,
		owned_meters=meters,
		acquisition_price_per_meter=price_per_meter,
		status="Active",
	)
	create_ownership_ledger_entry(
		investor_profile=investor_profile,
		project=project,
		movement_type="Buy",
		meters_delta=flt(meters),
		price_per_meter=price_per_meter,
		amount=flt(meters) * flt(price_per_meter),
		source_doctype=source_doctype,
		source_name=source_name,
		ownership_lot=lot.name,
		idempotency_key=idempotency_key,
	)
	return lot
