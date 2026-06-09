# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Rent / profit distribution service.

A project-level Rent Distribution (parent) is split pro-rata by current owned
meters into one Rent Distribution Line per investor. Posting a distribution
credits each investor's wallet through ``wallet_service`` (Wallet Ledger stays
the single source of wallet balance).

Ownership Ledger decision: rent/profit does NOT change ownership meters, and the
Ownership Ledger forbids zero-meter movements, so this batch deliberately creates
NO Ownership Ledger entries for rent — that preserves ledger integrity. The
line's ``ownership_ledger_entry`` link is therefore intentionally left empty.
"""

from decimal import Decimal

import frappe
from frappe import _
from frappe.utils import flt

from melkmetri_core.services import wallet_service

# Lot statuses that still represent a live position eligible for distribution.
ACTIVE_LOT_STATUSES = ("Active", "Locked", "Listed For Sale")
MANAGE_ROLES = ("System Manager", "Platform Admin", "Finance Manager")


def _ensure_can_manage():
	if not any(role in MANAGE_ROLES for role in frappe.get_roles(frappe.session.user)):
		frappe.throw(
			_("Only Finance Manager / Platform Admin / System Manager may manage rent distributions."),
			title=_("Not Allowed"),
		)


def get_project_active_ownership(project: str):
	"""Return ``(by_investor: {profile: meters}, total_meters)`` for a project."""
	lots = frappe.get_all(
		"Ownership Lot",
		filters={"project": project, "status": ["in", ACTIVE_LOT_STATUSES], "owned_meters": [">", 0]},
		fields=["investor_profile", "owned_meters"],
	)
	by_investor: dict = {}
	for lot in lots:
		by_investor.setdefault(lot.investor_profile, 0.0)
		by_investor[lot.investor_profile] += flt(lot.owned_meters)
	total = sum(by_investor.values())
	return by_investor, total


def calculate_rent_distribution(project: str, total_distribution_amount) -> dict:
	by_investor, total = get_project_active_ownership(project)
	if total <= 0:
		frappe.throw(_("No active ownership exists for this project; cannot distribute."))
	amount_per_meter = Decimal(str(flt(total_distribution_amount))) / Decimal(str(total))
	return {
		"by_investor": by_investor,
		"total_owned_meters": total,
		"amount_per_meter": flt(amount_per_meter),
	}


def create_rent_distribution(
	project: str,
	period: str,
	total_distribution_amount,
	distribution_type: str = "Rent",
	idempotency_key: str | None = None,
):
	"""Create a Draft Rent Distribution and generate its lines (idempotent)."""
	_ensure_can_manage()
	if not frappe.db.exists("Property Project", project):
		frappe.throw(_("Project {0} does not exist.").format(project))
	if flt(total_distribution_amount) <= 0:
		frappe.throw(_("Total distribution amount must be greater than 0."))
	if not period:
		frappe.throw(_("A distribution period is required."))

	key = idempotency_key or f"rent::{project}::{period}::{distribution_type}"
	existing = frappe.db.get_value("Rent Distribution", {"idempotency_key": key}, "name")
	if existing:
		return frappe.get_doc("Rent Distribution", existing)

	# Reject up-front if there is no active ownership to distribute to.
	calculate_rent_distribution(project, total_distribution_amount)

	distribution = frappe.get_doc(
		{
			"doctype": "Rent Distribution",
			"project": project,
			"period": period,
			"distribution_type": distribution_type,
			"total_distribution_amount": total_distribution_amount,
			"status": "Draft",
			"idempotency_key": key,
		}
	)
	distribution.insert(ignore_permissions=True)
	generate_distribution_lines(distribution.name)
	return frappe.get_doc("Rent Distribution", distribution.name)


def generate_distribution_lines(rent_distribution_name: str) -> int:
	"""(Re)generate one line per investor. Refuses if any line is already Posted."""
	distribution = frappe.get_doc("Rent Distribution", rent_distribution_name)
	if distribution.status not in ("Draft", "Approved"):
		frappe.throw(_("Lines can only be generated while the distribution is Draft or Approved."))
	if frappe.db.count("Rent Distribution Line", {"rent_distribution": rent_distribution_name, "status": "Posted"}):
		frappe.throw(_("Cannot regenerate lines: some lines are already Posted."))

	for line_name in frappe.get_all(
		"Rent Distribution Line", filters={"rent_distribution": rent_distribution_name}, pluck="name"
	):
		frappe.delete_doc("Rent Distribution Line", line_name, ignore_permissions=True, force=True)

	calc = calculate_rent_distribution(distribution.project, distribution.total_distribution_amount)
	amount_per_meter = calc["amount_per_meter"]
	count = 0
	for investor_profile, owned_meters in calc["by_investor"].items():
		frappe.get_doc(
			{
				"doctype": "Rent Distribution Line",
				"rent_distribution": rent_distribution_name,
				"investor_profile": investor_profile,
				"owned_meters": owned_meters,
				"amount_per_meter": amount_per_meter,
				"status": "Pending",
				"idempotency_key": f"rent-line::{rent_distribution_name}::{investor_profile}",
			}
		).insert(ignore_permissions=True)
		count += 1

	distribution.db_set("total_owned_meters", calc["total_owned_meters"])
	distribution.db_set("amount_per_meter", amount_per_meter)
	distribution.db_set("line_count", count)
	return count


def approve_rent_distribution(rent_distribution_name: str):
	_ensure_can_manage()
	distribution = frappe.get_doc("Rent Distribution", rent_distribution_name)
	if distribution.status != "Draft":
		frappe.throw(_("Only a Draft distribution can be approved."))
	if frappe.db.count("Rent Distribution Line", {"rent_distribution": rent_distribution_name}) < 1:
		frappe.throw(_("Cannot approve a distribution with no lines."))
	distribution.status = "Approved"
	distribution.save(ignore_permissions=True)
	return distribution


def post_rent_distribution(rent_distribution_name: str):
	"""Atomically credit every Pending line's wallet and mark everything Posted."""
	_ensure_can_manage()
	distribution = frappe.get_doc("Rent Distribution", rent_distribution_name)
	if distribution.status == "Posted":
		return distribution  # idempotent: already fully posted
	if distribution.status != "Approved":
		frappe.throw(_("Only an Approved distribution can be posted."))

	frappe.db.savepoint("rent_post")
	try:
		line_names = frappe.get_all(
			"Rent Distribution Line", filters={"rent_distribution": rent_distribution_name}, pluck="name"
		)
		for line_name in line_names:
			line = frappe.get_doc("Rent Distribution Line", line_name)
			if line.status == "Posted":
				continue
			# Credit wallet (deterministic key -> never double-credits).
			entry = wallet_service.credit_wallet(
				line.investor_profile,
				line.amount,
				source_type="Rent Distribution",
				source_doctype="Rent Distribution Line",
				source_name=line.name,
				idempotency_key=f"rent-credit::{line.name}",
			)
			# NOTE: no Ownership Ledger entry — rent does not move meters.
			line.wallet_ledger_entry = entry.name
			line.status = "Posted"
			line.save(ignore_permissions=True)

		distribution.status = "Posted"
		distribution.save(ignore_permissions=True)
	except Exception:
		frappe.db.rollback(save_point="rent_post")
		raise

	return frappe.get_doc("Rent Distribution", rent_distribution_name)


def cancel_rent_distribution(rent_distribution_name: str):
	_ensure_can_manage()
	distribution = frappe.get_doc("Rent Distribution", rent_distribution_name)
	if distribution.status not in ("Draft", "Approved"):
		frappe.throw(_("Only a Draft or Approved distribution can be cancelled (Posted is terminal)."))
	distribution.status = "Cancelled"
	distribution.save(ignore_permissions=True)
	for line_name in frappe.get_all(
		"Rent Distribution Line",
		filters={"rent_distribution": rent_distribution_name, "status": ["!=", "Posted"]},
		pluck="name",
	):
		line = frappe.get_doc("Rent Distribution Line", line_name)
		line.status = "Cancelled"
		line.save(ignore_permissions=True)
	return distribution


def get_distribution_summary(rent_distribution_name: str):
	"""Return a summary dict, or ``None`` if the distribution does not exist."""
	if not frappe.db.exists("Rent Distribution", rent_distribution_name):
		return None
	distribution = frappe.get_doc("Rent Distribution", rent_distribution_name)
	lines = frappe.get_all(
		"Rent Distribution Line",
		filters={"rent_distribution": rent_distribution_name},
		fields=["status", "amount"],
	)
	posted_amount = sum(flt(line.amount) for line in lines if line.status == "Posted")
	return {
		"name": distribution.name,
		"project": distribution.project,
		"period": distribution.period,
		"distribution_type": distribution.distribution_type,
		"status": distribution.status,
		"total_distribution_amount": flt(distribution.total_distribution_amount),
		"total_owned_meters": flt(distribution.total_owned_meters),
		"amount_per_meter": flt(distribution.amount_per_meter),
		"line_count": distribution.line_count,
		"posted_amount": posted_amount,
		"lines": len(lines),
	}
