# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Authenticated investor dashboard APIs.

NOTE on valuation: a live market valuation does not exist yet, so asset value
falls back to acquisition value (documented). Portfolio growth is derived from
real Ownership Lot acquisition dates/values (a cumulative series), flagged
``estimated`` — never random/fake data.
"""

import frappe
from frappe.utils import flt

from melkmetri_core.services import ownership_service, wallet_service
from melkmetri_core.utils.api import api_endpoint, get_current_investor_profile
from melkmetri_core.utils.formatters import serialize_ownership_lot

LIVE_LOT_STATUSES = ("Active", "Locked", "Listed For Sale")


def _rent_received(investor_profile: str) -> float:
	rows = frappe.get_all(
		"Rent Distribution Line",
		filters={"investor_profile": investor_profile, "status": "Posted"},
		fields=["amount"],
	)
	return flt(sum(flt(r.amount) for r in rows), 2)


@frappe.whitelist()
@api_endpoint
def get_dashboard_summary():
	profile_name = get_current_investor_profile()
	profile = frappe.get_doc("Investor Profile", profile_name)

	wallet = wallet_service.get_wallet_summary(profile_name)
	ownership = ownership_service.get_user_ownership_summary(profile_name)
	rent_received = _rent_received(profile_name)
	acquisition_value = flt(ownership.get("total_acquisition_amount"), 2)

	total_return_percent = flt((rent_received / acquisition_value * 100.0) if acquisition_value else 0.0, 2)

	return {
		"user": {
			"investorProfile": profile_name,
			"fullName": profile.full_name,
			"kycStatus": profile.kyc_status,
		},
		"walletBalance": flt(wallet.get("balance"), 2),
		# Fallback: acquisition value used in place of live market valuation.
		"totalAssetValue": acquisition_value,
		"totalReturnPercent": total_return_percent,
		# Fallback: total rent received (no per-month series source yet).
		"monthlyIncome": rent_received,
		"ownedMeters": flt(ownership.get("total_owned_meters"), 2),
		"activeProjectCount": len(ownership.get("by_project", {})),
	}


@frappe.whitelist()
@api_endpoint
def get_portfolio_growth():
	profile_name = get_current_investor_profile()
	lots = frappe.get_all(
		"Ownership Lot",
		filters={"investor_profile": profile_name, "status": ["in", list(LIVE_LOT_STATUSES)]},
		fields=["acquired_at", "total_acquisition_amount"],
		order_by="acquired_at asc",
	)
	series = []
	cumulative = 0.0
	for lot in lots:
		cumulative += flt(lot.total_acquisition_amount)
		series.append({
			"date": lot.acquired_at,
			"value": flt(cumulative, 2),
		})
	return {"series": series, "estimated": True}


@frappe.whitelist()
@api_endpoint
def get_asset_allocation():
	profile_name = get_current_investor_profile()
	lots = frappe.get_all(
		"Ownership Lot",
		filters={"investor_profile": profile_name, "status": ["in", list(LIVE_LOT_STATUSES)]},
		fields=["project", "project_name", "owned_meters", "total_acquisition_amount"],
	)
	by_project: dict = {}
	for lot in lots:
		entry = by_project.setdefault(
			lot.project,
			{"project": lot.project, "projectName": lot.project_name, "ownedMeters": 0.0, "acquisitionValue": 0.0},
		)
		entry["ownedMeters"] += flt(lot.owned_meters)
		entry["acquisitionValue"] += flt(lot.total_acquisition_amount)

	total_value = sum(e["acquisitionValue"] for e in by_project.values())
	allocation = []
	for entry in by_project.values():
		entry["ownedMeters"] = flt(entry["ownedMeters"], 2)
		entry["acquisitionValue"] = flt(entry["acquisitionValue"], 2)
		entry["percent"] = flt((entry["acquisitionValue"] / total_value * 100.0) if total_value else 0.0, 2)
		allocation.append(entry)
	return {"allocation": allocation, "totalValue": flt(total_value, 2)}


@frappe.whitelist()
@api_endpoint
def get_active_investments():
	profile_name = get_current_investor_profile()
	lots = frappe.get_all(
		"Ownership Lot",
		filters={"investor_profile": profile_name, "status": ["in", list(LIVE_LOT_STATUSES)]},
		fields=[
			"name", "project", "project_name", "owned_meters", "locked_meters",
			"available_meters", "acquisition_price_per_meter", "total_acquisition_amount",
			"status", "acquired_at",
		],
		order_by="acquired_at desc",
	)
	return {"items": [serialize_ownership_lot(frappe._dict(lot)) for lot in lots]}


@frappe.whitelist()
@api_endpoint
def get_recent_activities(limit=20):
	profile_name = get_current_investor_profile()
	limit = max(1, min(int(limit or 20), 50))
	activities = []

	for w in frappe.get_all(
		"Wallet Ledger", filters={"investor_profile": profile_name},
		fields=["name", "entry_type", "source_type", "amount", "posting_date"],
		order_by="creation desc", limit=limit,
	):
		activities.append({
			"type": "wallet", "ref": w.name, "title": f"{w.entry_type} - {w.source_type}",
			"amount": flt(w.amount, 2), "date": w.posting_date,
		})
	for o in frappe.get_all(
		"Ownership Ledger", filters={"investor_profile": profile_name},
		fields=["name", "movement_type", "meters_delta", "amount", "posting_date"],
		order_by="creation desc", limit=limit,
	):
		activities.append({
			"type": "ownership", "ref": o.name, "title": o.movement_type,
			"meters": flt(o.meters_delta, 2), "amount": flt(o.amount, 2), "date": o.posting_date,
		})
	for p in frappe.get_all(
		"Payment Transaction", filters={"investor_profile": profile_name},
		fields=["name", "transaction_type", "status", "amount", "requested_at"],
		order_by="creation desc", limit=limit,
	):
		activities.append({
			"type": "payment", "ref": p.name, "title": f"{p.transaction_type} ({p.status})",
			"amount": flt(p.amount, 2), "date": p.requested_at,
		})
	for r in frappe.get_all(
		"Rent Distribution Line", filters={"investor_profile": profile_name, "status": "Posted"},
		fields=["name", "project_name", "amount", "posted_at"],
		order_by="creation desc", limit=limit,
	):
		activities.append({
			"type": "rent", "ref": r.name, "title": f"اجاره - {r.project_name}",
			"amount": flt(r.amount, 2), "date": r.posted_at,
		})

	# Sort by date desc (None-safe) and cap.
	activities.sort(key=lambda a: a.get("date") or "", reverse=True)
	return {"items": activities[:limit]}
