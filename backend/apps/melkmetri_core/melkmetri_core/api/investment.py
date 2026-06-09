# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Investment + (mock) payment APIs. Thin wrappers over the service layer."""

import frappe

from melkmetri_core.services import investment_service, payment_service, wallet_service
from melkmetri_core.utils.api import (
	ApiError,
	api_endpoint,
	get_current_investor_profile,
	is_privileged,
	require_auth,
)
from melkmetri_core.utils.formatters import serialize_investment_order, serialize_payment

MOCK_PAYMENT_METHODS = ("Wallet", "Mock Gateway")


def _own_order(order_name: str):
	order = frappe.get_doc("Investment Order", order_name)
	profile = get_current_investor_profile()
	if order.investor_profile != profile and not is_privileged():
		raise ApiError("PERMISSION_DENIED", "این سفارش متعلق به شما نیست.", 403)
	return order


@frappe.whitelist(methods=["POST"])
@api_endpoint
def create_investment_order(project=None, requested_meters=None, idempotency_key=None):
	user = require_auth()
	if not project or not requested_meters:
		raise ApiError("BAD_REQUEST", "پروژه و متراژ درخواستی الزامی است.", 400)

	order = investment_service.create_investment_order(
		user, project, requested_meters, idempotency_key=idempotency_key
	)
	available = investment_service.get_project_available_meters(project, exclude_order=order.name)
	return {
		"order": serialize_investment_order(order),
		"amountBreakdown": {
			"pricePerMeter": float(order.price_per_meter or 0),
			"grossAmount": float(order.gross_amount or 0),
			"platformFee": float(order.platform_fee or 0),
			"payableAmount": float(order.payable_amount or 0),
		},
		"projectSnapshot": {
			"project": order.project,
			"projectName": order.project_name,
			"projectStatus": order.project_status,
			"minimumInvestmentAmount": float(order.minimum_investment_amount or 0),
		},
		"availableMeters": available,
	}


@frappe.whitelist()
@api_endpoint
def get_investment_order(order=None):
	if not order:
		raise ApiError("BAD_REQUEST", "شناسه سفارش ارسال نشده است.", 400)
	doc = _own_order(order)
	return {"order": serialize_investment_order(doc)}


@frappe.whitelist(methods=["POST"])
@api_endpoint
def cancel_investment_order(order=None):
	if not order:
		raise ApiError("BAD_REQUEST", "شناسه سفارش ارسال نشده است.", 400)
	_own_order(order)  # ownership/permission check
	cancelled = investment_service.cancel_investment_order(order, user=require_auth())
	return {"order": serialize_investment_order(cancelled)}


@frappe.whitelist(methods=["POST"])
@api_endpoint
def create_investment_payment(investment_order=None, idempotency_key=None):
	user = require_auth()
	if not investment_order:
		raise ApiError("BAD_REQUEST", "شناسه سفارش سرمایه‌گذاری الزامی است.", 400)
	order = _own_order(investment_order)  # must own the order

	# Move a Draft order to 'Pending Payment' (checkout) before raising a payment.
	if order.order_status == "Draft":
		order.order_status = "Pending Payment"
		order.save(ignore_permissions=True)
	elif order.order_status != "Pending Payment":
		raise ApiError("INVALID_ORDER_STATE", "این سفارش قابل پرداخت نیست.", 400)

	payment = payment_service.create_investment_payment_transaction(
		user, investment_order, idempotency_key=idempotency_key
	)
	profile = get_current_investor_profile()
	return {
		"payment": serialize_payment(payment),
		"payableAmount": float(payment.amount or 0),
		"walletBalance": wallet_service.get_wallet_balance(profile),
	}


@frappe.whitelist(methods=["POST"])
@api_endpoint
def confirm_mock_payment(payment_transaction=None, gateway_reference=None):
	"""DEVELOPMENT-ONLY mock confirmation simulating a successful PSP callback.
	This is NOT a real gateway. It only handles wallet / mock-gateway payments."""
	require_auth()
	if not payment_transaction:
		raise ApiError("BAD_REQUEST", "شناسه تراکنش پرداخت الزامی است.", 400)

	payment = frappe.get_doc("Payment Transaction", payment_transaction)
	profile = get_current_investor_profile()
	if payment.investor_profile != profile and not is_privileged():
		raise ApiError("PERMISSION_DENIED", "این تراکنش متعلق به شما نیست.", 403)
	if payment.payment_method not in MOCK_PAYMENT_METHODS:
		raise ApiError("UNSUPPORTED_METHOD", "تأیید آزمایشی فقط برای پرداخت کیف پول/درگاه آزمایشی است.", 400)

	confirmed = payment_service.confirm_payment_transaction(
		payment_transaction, gateway_reference=gateway_reference
	)
	order = frappe.get_doc("Investment Order", confirmed.investment_order)
	return {
		"payment": serialize_payment(confirmed),
		"investmentOrder": serialize_investment_order(order),
		"walletLedgerEntry": confirmed.wallet_ledger_entry,
		"ownershipLot": confirmed.ownership_lot,
		"ownershipLedgerEntry": confirmed.ownership_ledger_entry,
	}
