# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Payment service — coordinates the payment lifecycle.

Payment Transaction is the *operational* record; it is NOT the source of truth
for wallet balance (Wallet Ledger is) nor for ownership history (Ownership
Ledger is). This batch fully implements the **wallet-funded Investment Payment**
flow only. No real PSP/gateway/callbacks.

Confirm flow (atomic + idempotent):
    Investment Order Pending Payment
      -> Wallet Ledger Debit              (wallet_service)
      -> Investment Order Confirmed       (investment_service)
      -> Ownership Lot + Buy Ledger entry (ownership_service)
      -> Payment Transaction Confirmed
"""

from decimal import Decimal

import frappe
from frappe import _
from frappe.utils import flt

from melkmetri_core.services import investment_service, ownership_service, wallet_service

_EPSILON = 1e-6


def get_payment_transaction(payment_transaction_name: str):
	"""Return the Payment Transaction doc, or ``None`` if it does not exist."""
	if not frappe.db.exists("Payment Transaction", payment_transaction_name):
		return None
	return frappe.get_doc("Payment Transaction", payment_transaction_name)


def create_payment_transaction(
	investor_profile: str,
	transaction_type: str,
	amount,
	payment_method: str = "Wallet",
	investment_order: str | None = None,
	gateway_name: str | None = None,
	gateway_reference: str | None = None,
	idempotency_key: str | None = None,
	raw_gateway_response: str | None = None,
):
	"""Create a Pending Payment Transaction (idempotent on idempotency_key)."""
	if idempotency_key:
		existing = frappe.db.get_value(
			"Payment Transaction", {"idempotency_key": idempotency_key}, "name"
		)
		if existing:
			return frappe.get_doc("Payment Transaction", existing)

	payment = frappe.get_doc(
		{
			"doctype": "Payment Transaction",
			"investor_profile": investor_profile,
			"transaction_type": transaction_type,
			"amount": amount,
			"payment_method": payment_method,
			"status": "Pending",
			"investment_order": investment_order,
			"gateway_name": gateway_name,
			"gateway_reference": gateway_reference or None,
			"idempotency_key": idempotency_key or None,
			"raw_gateway_response": raw_gateway_response,
		}
	)
	payment.insert(ignore_permissions=True)
	return payment


def create_investment_payment_transaction(
	user: str, investment_order: str, idempotency_key: str | None = None
):
	"""Create a Pending Investment Payment for ``user`` against ``investment_order``."""
	profile = frappe.db.get_value("Investor Profile", {"user": user}, "name")
	if not profile:
		frappe.throw(_("No Investor Profile found for user {0}.").format(user))

	order = frappe.get_doc("Investment Order", investment_order)
	if order.investor_profile != profile:
		frappe.throw(_("The investment order does not belong to this investor."))
	if order.order_status != "Pending Payment":
		frappe.throw(_("The investment order must be in 'Pending Payment' status."))

	return create_payment_transaction(
		investor_profile=profile,
		transaction_type="Investment Payment",
		amount=order.payable_amount,
		payment_method="Wallet",
		investment_order=order.name,
		idempotency_key=idempotency_key,
	)


def confirm_payment_transaction(
	payment_transaction_name: str,
	gateway_reference: str | None = None,
	raw_gateway_response: str | None = None,
):
	"""Confirm a Pending Investment Payment atomically and idempotently."""
	payment = frappe.get_doc("Payment Transaction", payment_transaction_name)

	# Idempotent: already confirmed -> return as-is, no re-debit / re-ownership.
	if payment.status == "Confirmed":
		return payment
	if payment.status != "Pending":
		frappe.throw(
			_("Only a Pending payment can be confirmed (current status: {0}).").format(payment.status)
		)
	if payment.transaction_type != "Investment Payment":
		frappe.throw(_("Only Investment Payment confirmation is implemented in this batch."))

	order = frappe.get_doc("Investment Order", payment.investment_order)
	if order.investor_profile != payment.investor_profile:
		frappe.throw(_("The investment order does not belong to this investor."))
	if order.order_status != "Pending Payment":
		frappe.throw(
			_("The investment order is not awaiting payment (status: {0}).").format(order.order_status)
		)
	if abs(flt(payment.amount) - flt(order.payable_amount)) > _EPSILON:
		frappe.throw(_("Payment amount does not match the investment order payable amount."))

	frappe.db.savepoint("payment_confirm")
	try:
		# 1) Debit wallet (deterministic key -> never double-debits).
		wallet_entry = wallet_service.debit_wallet(
			payment.investor_profile,
			payment.amount,
			source_type="Investment",
			source_doctype="Payment Transaction",
			source_name=payment.name,
			idempotency_key=f"wallet-debit::{payment.name}",
		)
		# 2) Confirm the investment order.
		investment_service.mark_order_confirmed(order.name)
		# 3) Create ownership (idempotent on the source order).
		lot = ownership_service.create_ownership_from_investment_order(order.name)
		buy_entry = frappe.db.get_value(
			"Ownership Ledger",
			{"source_name": order.name, "movement_type": "Buy"},
			"name",
		)
		# 4) Record links + confirm the payment.
		payment.wallet_ledger_entry = wallet_entry.name
		payment.ownership_lot = lot.name
		payment.ownership_ledger_entry = buy_entry
		if gateway_reference:
			payment.gateway_reference = gateway_reference
		if raw_gateway_response is not None:
			payment.raw_gateway_response = raw_gateway_response
		payment.status = "Confirmed"
		payment.flags.allow_confirm = True
		payment.save(ignore_permissions=True)
	except Exception:
		frappe.db.rollback(save_point="payment_confirm")
		raise

	return payment


def fail_payment_transaction(payment_transaction_name: str, failure_reason: str):
	"""Mark a Pending payment as Failed (no wallet/ownership side effects)."""
	payment = frappe.get_doc("Payment Transaction", payment_transaction_name)
	if payment.status != "Pending":
		frappe.throw(_("Only a Pending payment can be marked Failed."))
	if not (failure_reason and failure_reason.strip()):
		frappe.throw(_("A failure reason is required."))
	payment.status = "Failed"
	payment.failure_reason = failure_reason
	payment.save(ignore_permissions=True)
	return payment


def cancel_payment_transaction(payment_transaction_name: str):
	"""Cancel a Pending payment (no wallet/ownership side effects)."""
	payment = frappe.get_doc("Payment Transaction", payment_transaction_name)
	if payment.status != "Pending":
		frappe.throw(_("Only a Pending payment can be cancelled."))
	payment.status = "Cancelled"
	payment.save(ignore_permissions=True)
	return payment
