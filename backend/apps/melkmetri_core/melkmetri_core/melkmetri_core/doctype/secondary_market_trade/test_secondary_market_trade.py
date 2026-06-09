# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.melkmetri_core.doctype.secondary_market_order.test_secondary_market_order import (
	give_ownership,
	grant_investor,
	make_investor,
	make_open_project,
)
from melkmetri_core.services import secondary_market_service as sms
from melkmetri_core.services import wallet_service

PRICE = 120000  # trade price per meter


def make_pair(suffix, seller_nid, buyer_nid, seller_meters=20, buy_meters=20, wallet=5000000,
			  sell_price=PRICE, buy_price=PRICE):
	project = make_open_project(suffix)
	seller = make_investor(f"{suffix}_s", seller_nid)
	buyer = make_investor(f"{suffix}_b", buyer_nid)
	lot = give_ownership(seller, project, seller_meters)
	wallet_service.credit_wallet(buyer.name, wallet)
	sell_order = sms.create_market_order(seller.user, project.name, "Sell", seller_meters, sell_price, ownership_lot=lot.name)
	buy_order = sms.create_market_order(buyer.user, project.name, "Buy", buy_meters, buy_price)
	return {
		"project": project, "seller": seller, "buyer": buyer, "lot": lot,
		"sell_order": sell_order, "buy_order": buy_order,
	}


class TestSecondaryMarketTrade(FrappeTestCase):
	# 1..8
	def test_execute_full_trade(self):
		ctx = make_pair("t1", "8700000001", "8700000002")
		trade = sms.execute_trade(ctx["buy_order"].name, ctx["sell_order"].name)
		self.assertEqual(trade.status, "Executed")
		total = 20 * PRICE
		# 2 buyer debited once
		self.assertEqual(
			frappe.db.count("Wallet Ledger", {"source_name": trade.name, "entry_type": "Debit"}), 1
		)
		self.assertEqual(wallet_service.get_wallet_balance(ctx["buyer"].name), 5000000 - total)
		# 3 seller credited once
		self.assertEqual(
			frappe.db.count("Wallet Ledger", {"source_name": trade.name, "entry_type": "Credit"}), 1
		)
		self.assertEqual(wallet_service.get_wallet_balance(ctx["seller"].name), total)
		# 4 seller lot reduced (fully sold)
		ctx["lot"].reload()
		self.assertEqual(ctx["lot"].owned_meters, 0)
		self.assertEqual(ctx["lot"].status, "Sold")
		# 5 buyer lot created
		buyer_lots = frappe.get_all(
			"Ownership Lot", filters={"investor_profile": ctx["buyer"].name, "project": ctx["project"].name}
		)
		self.assertEqual(len(buyer_lots), 1)
		# 6 seller Sell ledger
		self.assertEqual(
			frappe.db.count("Ownership Ledger", {"source_name": trade.name, "movement_type": "Sell"}), 1
		)
		# 7 buyer Buy ledger
		self.assertEqual(
			frappe.db.count("Ownership Ledger", {"source_name": trade.name, "movement_type": "Buy"}), 1
		)
		# 8 both orders Filled
		self.assertEqual(frappe.db.get_value("Secondary Market Order", ctx["buy_order"].name, "status"), "Filled")
		self.assertEqual(frappe.db.get_value("Secondary Market Order", ctx["sell_order"].name, "status"), "Filled")

	# 9
	def test_partial_fill(self):
		ctx = make_pair("t2", "8700000003", "8700000004", seller_meters=30, buy_meters=20)
		trade = sms.execute_trade(ctx["buy_order"].name, ctx["sell_order"].name)
		self.assertEqual(trade.meters, 20)
		self.assertEqual(frappe.db.get_value("Secondary Market Order", ctx["buy_order"].name, "status"), "Filled")
		self.assertEqual(
			frappe.db.get_value("Secondary Market Order", ctx["sell_order"].name, "status"), "Partially Filled"
		)
		self.assertEqual(
			frappe.db.get_value("Secondary Market Order", ctx["sell_order"].name, "remaining_meters"), 10
		)

	# 10
	def test_execute_idempotent(self):
		ctx = make_pair("t3", "8700000005", "8700000006")
		t1 = sms.execute_trade(ctx["buy_order"].name, ctx["sell_order"].name, idempotency_key="SMT-T3")
		t2 = sms.execute_trade(ctx["buy_order"].name, ctx["sell_order"].name, idempotency_key="SMT-T3")
		self.assertEqual(t1.name, t2.name)
		total = 20 * PRICE
		self.assertEqual(
			frappe.db.count("Wallet Ledger", {"source_name": t1.name, "entry_type": "Debit"}), 1
		)
		self.assertEqual(wallet_service.get_wallet_balance(ctx["buyer"].name), 5000000 - total)
		self.assertEqual(
			frappe.db.count("Ownership Ledger", {"source_name": t1.name, "movement_type": "Buy"}), 1
		)

	# 11
	def test_reject_insufficient_balance_at_execution(self):
		# Buyer has exactly the order amount, then funds are drained below it.
		ctx = make_pair("t4", "8700000007", "8700000008", wallet=2400000)
		wallet_service.debit_wallet(ctx["buyer"].name, 1000000, source_type="Withdrawal")
		with self.assertRaises(frappe.exceptions.ValidationError):
			sms.execute_trade(ctx["buy_order"].name, ctx["sell_order"].name)
		ctx["lot"].reload()
		self.assertEqual(ctx["lot"].owned_meters, 20)  # seller lot untouched

	# 12
	def test_reject_same_buyer_seller(self):
		project = make_open_project("t5")
		investor = make_investor("t5_x", "8700000009")
		lot = give_ownership(investor, project, 20)
		wallet_service.credit_wallet(investor.name, 5000000)
		sell_order = sms.create_market_order(investor.user, project.name, "Sell", 20, PRICE, ownership_lot=lot.name)
		buy_order = sms.create_market_order(investor.user, project.name, "Buy", 20, PRICE)
		with self.assertRaises(frappe.exceptions.ValidationError):
			sms.execute_trade(buy_order.name, sell_order.name)

	# 13
	def test_reject_project_mismatch(self):
		project_a = make_open_project("t6a")
		project_b = make_open_project("t6b")
		seller = make_investor("t6_s", "8700000010")
		buyer = make_investor("t6_b", "8700000011")
		lot_b = give_ownership(seller, project_b, 20)
		wallet_service.credit_wallet(buyer.name, 5000000)
		sell_order = sms.create_market_order(seller.user, project_b.name, "Sell", 20, PRICE, ownership_lot=lot_b.name)
		buy_order = sms.create_market_order(buyer.user, project_a.name, "Buy", 20, PRICE)
		with self.assertRaises(frappe.exceptions.ValidationError):
			sms.execute_trade(buy_order.name, sell_order.name)

	# 14
	def test_reject_buyer_limit_below_sell_price(self):
		ctx = make_pair("t7", "8700000012", "8700000013", sell_price=120000, buy_price=100000)
		with self.assertRaises(frappe.exceptions.ValidationError):
			sms.execute_trade(ctx["buy_order"].name, ctx["sell_order"].name)

	# 15
	def test_investor_reads_own_trade(self):
		ctx = make_pair("t8", "8700000014", "8700000015")
		trade = sms.execute_trade(ctx["buy_order"].name, ctx["sell_order"].name)
		grant_investor(ctx["buyer"].user)
		frappe.set_user(ctx["buyer"].user)
		try:
			self.assertTrue(frappe.has_permission("Secondary Market Trade", doc=trade.name, ptype="read"))
		finally:
			frappe.set_user("Administrator")

	# 16
	def test_investor_cannot_read_unrelated_trade(self):
		ctx = make_pair("t9", "8700000016", "8700000017")
		trade = sms.execute_trade(ctx["buy_order"].name, ctx["sell_order"].name)
		outsider = make_investor("t9_x", "8700000018")
		grant_investor(outsider.user)
		frappe.set_user(outsider.user)
		try:
			self.assertFalse(frappe.has_permission("Secondary Market Trade", doc=trade.name, ptype="read"))
		finally:
			frappe.set_user("Administrator")

	# 17
	def test_executed_trade_cannot_be_deleted(self):
		ctx = make_pair("t10", "8700000019", "8700000020")
		trade = sms.execute_trade(ctx["buy_order"].name, ctx["sell_order"].name)
		with self.assertRaises(frappe.exceptions.ValidationError):
			frappe.delete_doc("Secondary Market Trade", trade.name)
