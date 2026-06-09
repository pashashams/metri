# Copyright (c) 2026, ملک متری and contributors
# See license.txt

from frappe.tests.utils import FrappeTestCase

from melkmetri_core.api import secondary_market as sm_api
from melkmetri_core.api.api_test_helpers import as_user, give_ownership, make_investor, make_open_project, topup


class TestSecondaryMarketApi(FrappeTestCase):
	def test_create_sell_order(self):
		seller = make_investor("sm_a", "9500000001")
		project = make_open_project("sm_a")
		lot = give_ownership(seller, project, 20)
		with as_user(seller.user):
			res = sm_api.create_market_order(
				project=project.name, order_type="Sell", meters=20, limit_price_per_meter=120000, ownership_lot=lot.name
			)
		self.assertTrue(res["ok"])
		self.assertEqual(res["data"]["order"]["orderType"], "Sell")

	def test_create_buy_order(self):
		buyer = make_investor("sm_b", "9500000002")
		project = make_open_project("sm_b")
		topup(buyer, 5000000)
		with as_user(buyer.user):
			res = sm_api.create_market_order(
				project=project.name, order_type="Buy", meters=20, limit_price_per_meter=120000
			)
		self.assertTrue(res["ok"])
		self.assertEqual(res["data"]["order"]["orderType"], "Buy")

	def test_cancel_own_and_not_others(self):
		seller = make_investor("sm_c1", "9500000003")
		outsider = make_investor("sm_c2", "9500000004")
		project = make_open_project("sm_c")
		lot = give_ownership(seller, project, 20)
		with as_user(seller.user):
			created = sm_api.create_market_order(
				project=project.name, order_type="Sell", meters=20, limit_price_per_meter=120000, ownership_lot=lot.name
			)
			order_name = created["data"]["order"]["name"]
		# outsider cannot cancel
		with as_user(outsider.user):
			denied = sm_api.cancel_market_order(order=order_name)
		self.assertFalse(denied["ok"])
		# owner can cancel
		with as_user(seller.user):
			ok = sm_api.cancel_market_order(order=order_name)
		self.assertTrue(ok["ok"])
		self.assertEqual(ok["data"]["order"]["status"], "Cancelled")

	def test_list_market_orders_open_only(self):
		buyer = make_investor("sm_d", "9500000005")
		project = make_open_project("sm_d")
		topup(buyer, 5000000)
		with as_user(buyer.user):
			sm_api.create_market_order(project=project.name, order_type="Buy", meters=20, limit_price_per_meter=120000)
		res = sm_api.list_market_orders(project=project.name)
		self.assertTrue(res["ok"])
		self.assertTrue(all(o["status"] in ("Open", "Partially Filled") for o in res["data"]["items"]))
		self.assertGreaterEqual(len(res["data"]["items"]), 1)

	def test_list_my_trades_own_only(self):
		# Build a full trade, then check each party sees it and an outsider does not.
		seller = make_investor("sm_e_s", "9500000006")
		buyer = make_investor("sm_e_b", "9500000007")
		outsider = make_investor("sm_e_o", "9500000008")
		project = make_open_project("sm_e")
		lot = give_ownership(seller, project, 20)
		topup(buyer, 5000000)
		with as_user(seller.user):
			so = sm_api.create_market_order(project=project.name, order_type="Sell", meters=20, limit_price_per_meter=120000, ownership_lot=lot.name)
		with as_user(buyer.user):
			bo = sm_api.create_market_order(project=project.name, order_type="Buy", meters=20, limit_price_per_meter=120000)
		# execute as Administrator (privileged)
		from melkmetri_core.services import secondary_market_service
		secondary_market_service.execute_trade(bo["data"]["order"]["name"], so["data"]["order"]["name"])

		with as_user(buyer.user):
			mine = sm_api.list_my_trades()
		self.assertEqual(len(mine["data"]["items"]), 1)
		with as_user(outsider.user):
			theirs = sm_api.list_my_trades()
		self.assertEqual(len(theirs["data"]["items"]), 0)
