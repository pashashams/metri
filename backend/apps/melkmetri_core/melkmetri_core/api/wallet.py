# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Wallet APIs. Wallet balance is always derived from Wallet Ledger via the
wallet service — never computed here."""

import frappe

from melkmetri_core.services import wallet_service
from melkmetri_core.utils.api import ApiError, api_endpoint, get_current_investor_profile, paginate, to_float
from melkmetri_core.utils.formatters import serialize_wallet_entry

ENTRY_FIELDS = ["name", "entry_type", "source_type", "amount", "balance_effect", "description", "posting_date"]


@frappe.whitelist()
@api_endpoint
def get_wallet_summary():
	profile = get_current_investor_profile()
	summary = wallet_service.get_wallet_summary(profile)
	recent = frappe.get_all(
		"Wallet Ledger", filters={"investor_profile": profile},
		fields=ENTRY_FIELDS, order_by="creation desc", limit=10,
	)
	return {
		"balance": float(summary.get("balance") or 0),
		"totalCredit": float(summary.get("total_credit") or 0),
		"totalDebit": float(summary.get("total_debit") or 0),
		"entryCount": summary.get("entry_count") or 0,
		"recentTransactions": [serialize_wallet_entry(frappe._dict(e)) for e in recent],
	}


@frappe.whitelist()
@api_endpoint
def get_wallet_transactions(source_type=None, entry_type=None, from_date=None, to_date=None, page=1, page_size=20):
	profile = get_current_investor_profile()
	filters: dict = {"investor_profile": profile}
	if source_type:
		filters["source_type"] = source_type
	if entry_type:
		filters["entry_type"] = entry_type
	if from_date and to_date:
		filters["posting_date"] = ["between", [from_date, to_date]]
	elif from_date:
		filters["posting_date"] = [">=", from_date]
	elif to_date:
		filters["posting_date"] = ["<=", to_date]

	page, page_size, start = paginate(page, page_size)
	total = frappe.db.count("Wallet Ledger", filters)
	rows = frappe.get_all(
		"Wallet Ledger", filters=filters, fields=ENTRY_FIELDS,
		order_by="creation desc", start=start, page_length=page_size,
	)
	return {
		"items": [serialize_wallet_entry(frappe._dict(r)) for r in rows],
		"pagination": {
			"page": page, "pageSize": page_size, "total": total,
			"totalPages": (total + page_size - 1) // page_size if page_size else 1,
		},
	}


@frappe.whitelist(methods=["POST"])
@api_endpoint
def create_mock_topup(amount=None, idempotency_key=None):
	"""DEVELOPMENT-ONLY wallet top-up (no real gateway)."""
	profile = get_current_investor_profile()
	amount = to_float(amount)
	if amount <= 0:
		raise ApiError("BAD_REQUEST", "مبلغ شارژ باید بزرگ‌تر از صفر باشد.", 400)

	key = idempotency_key or f"mock-topup::{frappe.generate_hash(length=18)}"
	wallet_service.credit_wallet(
		profile, amount, source_type="Topup",
		source_doctype="Mock Topup", source_name=key, idempotency_key=key,
	)
	summary = wallet_service.get_wallet_summary(profile)
	return {
		"balance": float(summary.get("balance") or 0),
		"totalCredit": float(summary.get("total_credit") or 0),
		"totalDebit": float(summary.get("total_debit") or 0),
		"entryCount": summary.get("entry_count") or 0,
	}
