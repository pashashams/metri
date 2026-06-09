# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Secondary market service — investor-to-investor resale of owned meters.

A regulated property-share secondary market (NOT a crypto exchange): orders are
limit orders against real ownership and real wallet balance, and every executed
trade produces a full, auditable set of ledger entries:

    buyer Wallet Ledger Debit + seller Wallet Ledger Credit
    seller Ownership Ledger Sell + buyer Ownership Ledger Buy
    updated Ownership Lot state

Execution is atomic (savepoint) and idempotent. Uses wallet_service and
ownership_service; never bypasses or mutates the immutable ledgers.
"""

from decimal import Decimal

import frappe
from frappe import _
from frappe.utils import flt

from melkmetri_core.services import ownership_service, wallet_service

_EPSILON = 1e-6
OPEN_STATUSES = ("Open", "Partially Filled")
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Finance Manager")


def _resolve_profile(user: str) -> str:
	profile = frappe.db.get_value("Investor Profile", {"user": user}, "name")
	if not profile:
		frappe.throw(_("No Investor Profile found for user {0}.").format(user))
	return profile


# --- order lifecycle ---------------------------------------------------


def create_market_order(
	user: str,
	project: str,
	order_type: str,
	meters,
	limit_price_per_meter,
	ownership_lot: str | None = None,
	idempotency_key: str | None = None,
	expires_at=None,
):
	profile = _resolve_profile(user)
	if not frappe.db.exists("Property Project", project):
		frappe.throw(_("Project {0} does not exist.").format(project))
	if flt(meters) <= 0:
		frappe.throw(_("Order meters must be greater than 0."))
	if flt(limit_price_per_meter) <= 0:
		frappe.throw(_("Limit price per meter must be greater than 0."))

	if idempotency_key:
		existing = frappe.db.get_value(
			"Secondary Market Order", {"idempotency_key": idempotency_key}, "name"
		)
		if existing:
			return frappe.get_doc("Secondary Market Order", existing)

	total = flt(Decimal(str(flt(meters))) * Decimal(str(flt(limit_price_per_meter))))
	values = {
		"doctype": "Secondary Market Order",
		"investor_profile": profile,
		"project": project,
		"order_type": order_type,
		"status": "Open",
		"meters": meters,
		"limit_price_per_meter": limit_price_per_meter,
		"idempotency_key": idempotency_key or None,
		"expires_at": expires_at,
	}

	if order_type == "Sell":
		if not ownership_lot:
			frappe.throw(_("A Sell order requires a source ownership lot."))
		lot = frappe.get_doc("Ownership Lot", ownership_lot)
		if lot.investor_profile != profile:
			frappe.throw(_("The ownership lot does not belong to this investor."))
		if lot.project != project:
			frappe.throw(_("The ownership lot is not part of this project."))
		available = flt(lot.owned_meters) - flt(lot.locked_meters)
		if flt(meters) > available + _EPSILON:
			frappe.throw(
				_("Sell meters ({0}) exceed the available meters on the lot ({1}).").format(
					flt(meters), available
				)
			)
		# Lock the meters for sale on the ownership lot.
		ownership_service.lock_meters_for_sale(profile, project, meters)
		values["ownership_lot"] = ownership_lot
		values["locked_meters"] = meters
	elif order_type == "Buy":
		balance = wallet_service.get_wallet_balance(profile)
		if balance + _EPSILON < total:
			frappe.throw(
				_("Insufficient wallet balance ({0}) for this buy order ({1}).").format(balance, total),
				title=_("Insufficient Balance"),
			)
		values["reserved_wallet_amount"] = total
	else:
		frappe.throw(_("Order type must be 'Buy' or 'Sell'."))

	order = frappe.get_doc(values)
	order.insert(ignore_permissions=True)
	return order


def cancel_market_order(order_name: str, user: str | None = None):
	order = frappe.get_doc("Secondary Market Order", order_name)
	actor = user or frappe.session.user
	if order.status not in OPEN_STATUSES:
		frappe.throw(_("Only Open or Partially Filled orders can be cancelled."))
	if (
		actor != "Administrator"
		and not any(role in PRIVILEGED_ROLES for role in frappe.get_roles(actor))
		and order.user != actor
	):
		frappe.throw(_("You cannot cancel another investor's order."))

	if order.order_type == "Sell":
		# Release whatever meters are still locked for this order.
		still_locked = flt(order.locked_meters) if order.locked_meters else flt(order.remaining_meters)
		if still_locked > _EPSILON:
			ownership_service.release_locked_meters(order.investor_profile, order.project, still_locked)
		order.locked_meters = 0
	# Buy orders hold no wallet reservation ledger, so nothing to release there.

	order.status = "Cancelled"
	order.save(ignore_permissions=True)
	return order


def list_market_orders(project: str | None = None, order_type: str | None = None, status: str | None = None):
	filters: dict = {}
	if project:
		filters["project"] = project
	if order_type:
		filters["order_type"] = order_type
	if status:
		filters["status"] = status
	return frappe.get_all(
		"Secondary Market Order",
		filters=filters,
		fields=[
			"name", "project", "order_type", "status", "meters", "remaining_meters",
			"limit_price_per_meter", "investor_profile",
		],
		order_by="creation asc",
	)


def get_market_overview(project: str | None = None) -> dict:
	filters = {"status": ["in", OPEN_STATUSES]}
	if project:
		filters["project"] = project
	orders = frappe.get_all(
		"Secondary Market Order",
		filters=filters,
		fields=["order_type", "remaining_meters", "limit_price_per_meter"],
	)
	buy = [o for o in orders if o.order_type == "Buy"]
	sell = [o for o in orders if o.order_type == "Sell"]
	return {
		"open_buy_orders": len(buy),
		"open_sell_orders": len(sell),
		"total_buy_meters": sum(flt(o.remaining_meters) for o in buy),
		"total_sell_meters": sum(flt(o.remaining_meters) for o in sell),
	}


# --- trade execution ---------------------------------------------------


def _apply_fill(order, traded_meters: float):
	order.remaining_meters = flt(order.remaining_meters) - traded_meters
	if order.order_type == "Sell":
		order.locked_meters = max(0.0, flt(order.remaining_meters))
	if flt(order.remaining_meters) <= _EPSILON:
		order.remaining_meters = 0
		order.status = "Filled"
	else:
		order.status = "Partially Filled"
	order.save(ignore_permissions=True)


def execute_trade(
	buy_order_name: str,
	sell_order_name: str,
	meters=None,
	price_per_meter=None,
	idempotency_key: str | None = None,
):
	"""Execute a trade between a buy and a sell order — atomic + idempotent."""
	# Idempotency first: an already-executed trade for this explicit key is
	# returned as-is, even though its orders are now Filled (no re-validation).
	if idempotency_key:
		prior = frappe.db.get_value("Secondary Market Trade", {"idempotency_key": idempotency_key}, "name")
		if prior:
			prior_doc = frappe.get_doc("Secondary Market Trade", prior)
			if prior_doc.status == "Executed":
				return prior_doc

	buy = frappe.get_doc("Secondary Market Order", buy_order_name)
	sell = frappe.get_doc("Secondary Market Order", sell_order_name)

	if buy.order_type != "Buy":
		frappe.throw(_("The buy order must be of type Buy."))
	if sell.order_type != "Sell":
		frappe.throw(_("The sell order must be of type Sell."))
	if buy.project != sell.project:
		frappe.throw(_("Buy and sell orders must be for the same project."))
	if buy.investor_profile == sell.investor_profile:
		frappe.throw(_("Buyer and seller cannot be the same investor."))
	if buy.status not in OPEN_STATUSES or sell.status not in OPEN_STATUSES:
		frappe.throw(_("Both orders must be Open or Partially Filled."))

	trade_meters = flt(meters) if meters else min(flt(buy.remaining_meters), flt(sell.remaining_meters))
	if trade_meters <= 0:
		frappe.throw(_("Trade meters must be greater than 0."))
	if trade_meters > flt(buy.remaining_meters) + _EPSILON or trade_meters > flt(sell.remaining_meters) + _EPSILON:
		frappe.throw(_("Trade meters exceed the remaining meters of an order."))

	exec_price = flt(price_per_meter) if price_per_meter else flt(sell.limit_price_per_meter)
	if exec_price <= 0:
		frappe.throw(_("Execution price must be greater than 0."))
	if flt(buy.limit_price_per_meter) + _EPSILON < exec_price:
		frappe.throw(_("The buyer's limit price is below the execution price."))

	total = flt(Decimal(str(trade_meters)) * Decimal(str(exec_price)))

	key = idempotency_key or f"smt::{buy.name}::{sell.name}::{trade_meters}::{exec_price}"
	existing = frappe.db.get_value("Secondary Market Trade", {"idempotency_key": key}, "name")
	if existing:
		trade = frappe.get_doc("Secondary Market Trade", existing)
		if trade.status == "Executed":
			return trade
	else:
		trade = frappe.get_doc(
			{
				"doctype": "Secondary Market Trade",
				"buy_order": buy.name,
				"sell_order": sell.name,
				"buyer": buy.investor_profile,
				"seller": sell.investor_profile,
				"project": buy.project,
				"meters": trade_meters,
				"price_per_meter": exec_price,
				"status": "Draft",
				"idempotency_key": key,
			}
		)
		trade.insert(ignore_permissions=True)

	# Re-check buyer wallet balance at execution time.
	if wallet_service.get_wallet_balance(buy.investor_profile) + _EPSILON < total:
		frappe.throw(
			_("The buyer's wallet balance is insufficient to settle this trade."),
			title=_("Insufficient Balance"),
		)

	frappe.db.savepoint("smt_exec")
	try:
		buyer_debit = wallet_service.debit_wallet(
			buy.investor_profile, total,
			source_type="Secondary Market", source_doctype="Secondary Market Trade",
			source_name=trade.name, idempotency_key=f"sm-buyer-debit::{trade.name}",
		)
		seller_credit = wallet_service.credit_wallet(
			sell.investor_profile, total,
			source_type="Secondary Market", source_doctype="Secondary Market Trade",
			source_name=trade.name, idempotency_key=f"sm-seller-credit::{trade.name}",
		)
		sell_ledger = ownership_service.sell_from_ownership_lot(
			sell.ownership_lot, trade_meters,
			source_doctype="Secondary Market Trade", source_name=trade.name,
			price_per_meter=exec_price, idempotency_key=f"sm-sell::{trade.name}",
		)
		buyer_lot = ownership_service.buy_secondary_market_ownership(
			buy.investor_profile, buy.project, trade_meters, exec_price,
			source_doctype="Secondary Market Trade", source_name=trade.name,
			idempotency_key=f"sm-buy::{trade.name}",
		)
		buy_ledger = frappe.db.get_value(
			"Ownership Ledger", {"idempotency_key": f"sm-buy::{trade.name}"}, "name"
		)

		_apply_fill(buy, trade_meters)
		_apply_fill(sell, trade_meters)

		trade.buyer_wallet_ledger_entry = buyer_debit.name
		trade.seller_wallet_ledger_entry = seller_credit.name
		trade.seller_ownership_lot = sell.ownership_lot
		trade.buyer_ownership_lot = buyer_lot.name
		trade.seller_ownership_ledger_entry = sell_ledger.name
		trade.buyer_ownership_ledger_entry = buy_ledger
		trade.status = "Executed"
		trade.save(ignore_permissions=True)
	except Exception:
		frappe.db.rollback(save_point="smt_exec")
		raise

	return frappe.get_doc("Secondary Market Trade", trade.name)


def match_orders(project: str | None = None):
	"""Basic price-compatible matcher: pair Open/Partial buy & sell orders and execute."""
	base_filters = {"status": ["in", OPEN_STATUSES]}
	if project:
		base_filters["project"] = project
	buys = frappe.get_all(
		"Secondary Market Order",
		filters={**base_filters, "order_type": "Buy"},
		fields=["name", "project", "investor_profile", "limit_price_per_meter"],
		order_by="limit_price_per_meter desc, creation asc",
	)
	sells = frappe.get_all(
		"Secondary Market Order",
		filters={**base_filters, "order_type": "Sell"},
		fields=["name", "project", "investor_profile", "limit_price_per_meter"],
		order_by="limit_price_per_meter asc, creation asc",
	)
	executed = []
	for buy in buys:
		for sell in sells:
			if buy.project != sell.project or buy.investor_profile == sell.investor_profile:
				continue
			if flt(buy.limit_price_per_meter) < flt(sell.limit_price_per_meter):
				continue
			b = frappe.get_doc("Secondary Market Order", buy.name)
			s = frappe.get_doc("Secondary Market Order", sell.name)
			if b.status not in OPEN_STATUSES or s.status not in OPEN_STATUSES:
				continue
			if min(flt(b.remaining_meters), flt(s.remaining_meters)) <= 0:
				continue
			trade = execute_trade(b.name, s.name)
			executed.append(trade.name)
	return executed
