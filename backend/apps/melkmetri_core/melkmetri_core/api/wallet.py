# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Wallet APIs. Wallet balance is always derived from Wallet Ledger via the
wallet service — never computed here."""

import frappe

from melkmetri_core.services import payment_service, wallet_service
from melkmetri_core.utils.api import ApiError, api_endpoint, get_current_investor_profile, paginate, to_float
from melkmetri_core.utils.formatters import serialize_wallet_entry

ENTRY_FIELDS = ["name", "entry_type", "source_type", "amount", "balance_effect", "description", "posting_date"]

WITHDRAWAL_FIELDS = [
	"name", "amount", "status", "payment_method",
	"requested_at", "confirmed_at", "cancelled_at", "failed_at", "failure_reason",
]


def _serialize_withdrawal(r) -> dict:
	return {
		"name": r.name,
		"amount": float(r.amount or 0),
		"status": r.status,
		"paymentMethod": r.payment_method,
		"requestedAt": r.requested_at,
		# A withdrawal is only "paid" once finance confirms it (confirmed_at).
		"settledAt": r.confirmed_at,
		"cancelledAt": r.cancelled_at,
		"failedAt": r.failed_at,
		"failureReason": r.failure_reason,
	}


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


@frappe.whitelist()
@api_endpoint
def list_withdrawals(page=1, page_size=20):
	"""The current investor's withdrawal requests (most recent first)."""
	profile = get_current_investor_profile()
	page, page_size, start = paginate(page, page_size)
	filters = {"investor_profile": profile, "transaction_type": "Withdrawal"}
	total = frappe.db.count("Payment Transaction", filters)
	rows = frappe.get_all(
		"Payment Transaction", filters=filters, fields=WITHDRAWAL_FIELDS,
		order_by="creation desc", start=start, page_length=page_size,
	)
	return {
		"items": [_serialize_withdrawal(frappe._dict(r)) for r in rows],
		"pagination": {
			"page": page, "pageSize": page_size, "total": total,
			"totalPages": (total + page_size - 1) // page_size if page_size else 1,
		},
	}


@frappe.whitelist(methods=["POST"])
@api_endpoint
def request_withdrawal(amount=None, idempotency_key=None):
	"""Submit a withdrawal request (additive MVP workflow).

	Creates a *Pending* Payment Transaction of type ``Withdrawal``. It does NOT
	debit the wallet — the balance is reduced only when finance settles the
	request (marks it Confirmed). The wallet balance remains derived from the
	immutable Wallet Ledger; this endpoint never mutates existing accounting.
	"""
	profile = get_current_investor_profile()
	amount = to_float(amount)
	if amount <= 0:
		raise ApiError("BAD_REQUEST", "مبلغ برداشت باید بزرگ‌تر از صفر باشد.", 400)

	# KYC gate — the backend exposes kyc_status on Investor Profile.
	kyc_status = frappe.db.get_value("Investor Profile", profile, "kyc_status")
	if kyc_status != "Approved":
		raise ApiError(
			"KYC_REQUIRED",
			"برای برداشت وجه، احراز هویت شما باید تأیید شده باشد.",
			403,
		)

	summary = wallet_service.get_wallet_summary(profile)
	balance = float(summary.get("balance") or 0)
	pending_total = wallet_service.get_pending_withdrawal_total(profile)
	available = balance - pending_total
	if amount > available + 1e-6:
		raise ApiError(
			"INSUFFICIENT_BALANCE",
			"مبلغ درخواستی از موجودی قابل برداشت بیشتر است.",
			400,
		)

	key = idempotency_key or f"withdrawal::{frappe.generate_hash(length=18)}"
	payment = payment_service.create_payment_transaction(
		investor_profile=profile,
		transaction_type="Withdrawal",
		amount=amount,
		payment_method="Bank Transfer",
		idempotency_key=key,
	)
	return {
		"request": _serialize_withdrawal(payment),
		"balance": balance,
		"pendingWithdrawalTotal": wallet_service.get_pending_withdrawal_total(profile),
		"availableToWithdraw": balance - wallet_service.get_pending_withdrawal_total(profile),
	}
