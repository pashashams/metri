# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Secondary market APIs. Thin wrappers over secondary_market_service."""

import frappe

from melkmetri_core.services import secondary_market_service as sms
from melkmetri_core.utils.api import (
	ApiError,
	api_endpoint,
	can_manage,
	get_current_investor_profile,
	require_auth,
)
from melkmetri_core.utils.formatters import serialize_market_order, serialize_trade

OPEN_STATUSES = ("Open", "Partially Filled")


@frappe.whitelist(allow_guest=True)
@api_endpoint
def get_market_overview(project=None):
	return sms.get_market_overview(project)


@frappe.whitelist(allow_guest=True)
@api_endpoint
def list_market_orders(project=None, order_type=None, status=None):
	# Public browse is limited to live (Open/Partially Filled) orders only.
	rows = sms.list_market_orders(project=project, order_type=order_type, status=status)
	rows = [r for r in rows if r.get("status") in OPEN_STATUSES]
	return {"items": [serialize_market_order(frappe._dict(r)) for r in rows]}


@frappe.whitelist(methods=["POST"])
@api_endpoint
def create_market_order(project=None, order_type=None, meters=None, limit_price_per_meter=None,
						ownership_lot=None, idempotency_key=None, expires_at=None):
	user = require_auth()
	if not project or not order_type or not meters or not limit_price_per_meter:
		raise ApiError("BAD_REQUEST", "پروژه، نوع سفارش، متراژ و قیمت الزامی است.", 400)
	order = sms.create_market_order(
		user, project, order_type, meters, limit_price_per_meter,
		ownership_lot=ownership_lot, idempotency_key=idempotency_key, expires_at=expires_at,
	)
	return {"order": serialize_market_order(order)}


@frappe.whitelist(methods=["POST"])
@api_endpoint
def cancel_market_order(order=None):
	user = require_auth()
	if not order:
		raise ApiError("BAD_REQUEST", "شناسه سفارش ارسال نشده است.", 400)
	cancelled = sms.cancel_market_order(order, user=user)
	return {"order": serialize_market_order(cancelled)}


@frappe.whitelist(methods=["POST"])
@api_endpoint
def execute_trade(buy_order=None, sell_order=None, meters=None, price_per_meter=None, idempotency_key=None):
	# Execution is an operational action in this phase — privileged roles only.
	require_auth()
	if not can_manage():
		raise ApiError("PERMISSION_DENIED", "اجرای معامله فقط توسط مدیران مجاز است.", 403)
	if not buy_order or not sell_order:
		raise ApiError("BAD_REQUEST", "سفارش خرید و فروش الزامی است.", 400)
	trade = sms.execute_trade(buy_order, sell_order, meters=meters, price_per_meter=price_per_meter, idempotency_key=idempotency_key)
	return {"trade": serialize_trade(trade)}


@frappe.whitelist()
@api_endpoint
def list_my_trades():
	profile = get_current_investor_profile()
	rows = frappe.get_all(
		"Secondary Market Trade",
		or_filters=[{"buyer": profile}, {"seller": profile}],
		fields=[
			"name", "project", "project_name", "buy_order", "sell_order",
			"meters", "price_per_meter", "total_amount", "status", "executed_at", "buyer", "seller",
		],
		order_by="creation desc",
	)
	# Defensive: keep only trades where the user is a party.
	rows = [r for r in rows if r.get("buyer") == profile or r.get("seller") == profile]
	return {"items": [serialize_trade(frappe._dict(r)) for r in rows]}
