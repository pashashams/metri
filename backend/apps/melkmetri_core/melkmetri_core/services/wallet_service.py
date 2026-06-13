# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Wallet service — the single entry point for wallet money movements.

Wallet balance is **derived** from the immutable Wallet Ledger (never stored as
a mutable field). All money math uses ``Decimal``. No Payment Transaction, PSP,
or gateway integration happens here (Batch 4 boundary).
"""

from decimal import Decimal

import frappe
from frappe import _
from frappe.utils import flt

_EPSILON = 1e-9


def get_wallet_balance(investor_profile: str) -> float:
	"""Balance = sum(balance_effect) over all Wallet Ledger entries."""
	rows = frappe.get_all(
		"Wallet Ledger",
		filters={"investor_profile": investor_profile},
		fields=["balance_effect"],
	)
	total = Decimal("0")
	for row in rows:
		total += Decimal(str(flt(row.balance_effect)))
	return flt(total)


def get_wallet_summary(investor_profile: str) -> dict:
	rows = frappe.get_all(
		"Wallet Ledger",
		filters={"investor_profile": investor_profile},
		fields=["entry_type", "amount", "balance_effect"],
	)
	credit = Decimal("0")
	debit = Decimal("0")
	for row in rows:
		if row.entry_type == "Credit":
			credit += Decimal(str(flt(row.amount)))
		else:
			debit += Decimal(str(flt(row.amount)))
	return {
		"balance": flt(credit - debit),
		"total_credit": flt(credit),
		"total_debit": flt(debit),
		"entry_count": len(rows),
	}


def get_pending_withdrawal_total(investor_profile: str) -> float:
	"""Sum of the investor's Pending withdrawal requests.

	Withdrawal requests do NOT debit the Wallet Ledger when submitted (a debit
	is only posted when finance settles them). To stop a user from requesting
	more than they hold, this reserved total is subtracted from the balance when
	computing the available-to-withdraw amount.
	"""
	rows = frappe.get_all(
		"Payment Transaction",
		filters={
			"investor_profile": investor_profile,
			"transaction_type": "Withdrawal",
			"status": "Pending",
		},
		fields=["amount"],
	)
	total = Decimal("0")
	for row in rows:
		total += Decimal(str(flt(row.amount)))
	return flt(total)


def create_wallet_ledger_entry(
	investor_profile: str,
	entry_type: str,
	source_type: str,
	amount,
	source_doctype: str | None = None,
	source_name: str | None = None,
	description: str | None = None,
	idempotency_key: str | None = None,
	reversal_of: str | None = None,
	allow_negative: bool = False,
):
	"""Create one immutable Wallet Ledger entry.

	Idempotency: if ``idempotency_key`` already exists, the existing entry is
	returned (no double-credit/double-debit). The balance guard lives in the
	Wallet Ledger controller; ``allow_negative`` sets the bypass flag for
	privileged reversal/adjustment flows.
	"""
	if idempotency_key:
		existing = frappe.db.get_value(
			"Wallet Ledger", {"idempotency_key": idempotency_key}, "name"
		)
		if existing:
			return frappe.get_doc("Wallet Ledger", existing)

	entry = frappe.get_doc(
		{
			"doctype": "Wallet Ledger",
			"investor_profile": investor_profile,
			"entry_type": entry_type,
			"source_type": source_type,
			"amount": amount,
			"source_doctype": source_doctype,
			"source_name": source_name,
			"description": description,
			"idempotency_key": idempotency_key or None,
			"reversal_of": reversal_of,
		}
	)
	if allow_negative:
		entry.flags.ignore_balance_check = True
	entry.insert(ignore_permissions=True)
	return entry


def credit_wallet(investor_profile: str, amount, source_type: str = "Topup", **kwargs):
	return create_wallet_ledger_entry(investor_profile, "Credit", source_type, amount, **kwargs)


def debit_wallet(
	investor_profile: str, amount, source_type: str = "Investment", allow_negative: bool = False, **kwargs
):
	return create_wallet_ledger_entry(
		investor_profile, "Debit", source_type, amount, allow_negative=allow_negative, **kwargs
	)


def reverse_wallet_entry(ledger_name: str, idempotency_key: str | None = None):
	"""Create a NEW opposite entry that reverses ``ledger_name``.

	The original entry is left untouched (immutability is absolute) — we do NOT
	flip its ``is_reversed`` flag, because doing so would violate the immutable
	ledger policy. The reversal entry links back via ``reversal_of``.
	"""
	original = frappe.get_doc("Wallet Ledger", ledger_name)
	opposite = "Debit" if original.entry_type == "Credit" else "Credit"
	return create_wallet_ledger_entry(
		investor_profile=original.investor_profile,
		entry_type=opposite,
		source_type=original.source_type,
		amount=original.amount,
		source_doctype="Wallet Ledger",
		source_name=original.name,
		description=f"Reversal of {original.name}",
		idempotency_key=idempotency_key,
		reversal_of=original.name,
		# Reversing a credit produces a debit which may drive the balance down;
		# this is an authorised correction, so the balance guard is bypassed.
		allow_negative=True,
	)
