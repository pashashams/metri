# Copyright (c) 2026, ملک متری and contributors
# See license.txt

from frappe.tests.utils import FrappeTestCase

from melkmetri_core.api import wallet
from melkmetri_core.api.api_test_helpers import as_user, make_investor, topup


class TestWalletApi(FrappeTestCase):
	def test_wallet_summary_own_only(self):
		investor = make_investor("wal_a", "9300000001")
		topup(investor, 1000)
		with as_user(investor.user):
			res = wallet.get_wallet_summary()
		self.assertTrue(res["ok"])
		self.assertEqual(res["data"]["balance"], 1000)

	def test_mock_topup_credits_wallet(self):
		investor = make_investor("wal_b", "9300000002")
		with as_user(investor.user):
			res = wallet.create_mock_topup(amount=2500)
			self.assertTrue(res["ok"])
			self.assertEqual(res["data"]["balance"], 2500)

	def test_duplicate_topup_no_double_credit(self):
		investor = make_investor("wal_c", "9300000003")
		with as_user(investor.user):
			wallet.create_mock_topup(amount=3000, idempotency_key="API-TOPUP-C")
			res = wallet.create_mock_topup(amount=3000, idempotency_key="API-TOPUP-C")
		self.assertEqual(res["data"]["balance"], 3000)

	def test_transactions_paginated(self):
		investor = make_investor("wal_d", "9300000004")
		for _ in range(5):
			topup(investor, 100)
		with as_user(investor.user):
			res = wallet.get_wallet_transactions(page=1, page_size=2)
		self.assertTrue(res["ok"])
		self.assertEqual(len(res["data"]["items"]), 2)
		self.assertEqual(res["data"]["pagination"]["total"], 5)
