# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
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

	def test_mock_topup_blocked_outside_dev_or_test(self):
		"""Production guard: no developer_mode + not in a test run -> forbidden,
		and crucially no Wallet Ledger credit is created."""
		investor = make_investor("wal_blk", "9300000031")
		original_in_test = frappe.flags.in_test
		original_dev = frappe.conf.get("developer_mode")
		try:
			frappe.flags.in_test = False
			frappe.conf["developer_mode"] = 0
			with as_user(investor.user):
				res = wallet.create_mock_topup(amount=1000)
				self.assertFalse(res["ok"])
				self.assertEqual(res["error"]["code"], "FORBIDDEN")
				summary = wallet.get_wallet_summary()
			self.assertEqual(summary["data"]["balance"], 0)
		finally:
			frappe.flags.in_test = original_in_test
			if original_dev is None:
				frappe.conf.pop("developer_mode", None)
			else:
				frappe.conf["developer_mode"] = original_dev

	def test_transactions_paginated(self):
		investor = make_investor("wal_d", "9300000004")
		for _ in range(5):
			topup(investor, 100)
		with as_user(investor.user):
			res = wallet.get_wallet_transactions(page=1, page_size=2)
		self.assertTrue(res["ok"])
		self.assertEqual(len(res["data"]["items"]), 2)
		self.assertEqual(res["data"]["pagination"]["total"], 5)

	def test_initiate_topup_creates_pending_without_credit(self):
		investor = make_investor("wal_tu", "9300000020")
		with as_user(investor.user):
			res = wallet.initiate_topup(amount=5000)
			self.assertTrue(res["ok"])
			# No gateway configured in tests -> placeholder, no redirect URL.
			self.assertFalse(res["data"]["gatewayEnabled"])
			self.assertIsNone(res["data"]["paymentUrl"])
			self.assertEqual(res["data"]["status"], "Pending")
			# Crucially, the wallet is NOT credited by initiating a top-up.
			summary = wallet.get_wallet_summary()
		self.assertEqual(summary["data"]["balance"], 0)

	def test_initiate_topup_rejects_non_positive(self):
		investor = make_investor("wal_tv", "9300000021")
		with as_user(investor.user):
			res = wallet.initiate_topup(amount=0)
		self.assertFalse(res["ok"])
		self.assertEqual(res["error"]["code"], "BAD_REQUEST")

	def test_initiate_topup_idempotent(self):
		investor = make_investor("wal_tw", "9300000022")
		with as_user(investor.user):
			first = wallet.initiate_topup(amount=5000, idempotency_key="API-TOPUP-INIT")
			second = wallet.initiate_topup(amount=5000, idempotency_key="API-TOPUP-INIT")
		self.assertEqual(first["data"]["paymentId"], second["data"]["paymentId"])

	def test_request_withdrawal_creates_pending_no_debit(self):
		investor = make_investor("wal_wd", "9300000010")
		topup(investor, 5000)
		with as_user(investor.user):
			res = wallet.request_withdrawal(amount=2000)
			self.assertTrue(res["ok"])
			self.assertEqual(res["data"]["request"]["status"], "Pending")
			# Wallet is NOT debited on request; balance is unchanged, but the
			# reserved amount reduces what's still available to withdraw.
			summary = wallet.get_wallet_summary()
		self.assertEqual(summary["data"]["balance"], 5000)
		self.assertEqual(res["data"]["availableToWithdraw"], 3000)

	def test_request_withdrawal_rejects_over_balance(self):
		investor = make_investor("wal_we", "9300000011")
		topup(investor, 1000)
		with as_user(investor.user):
			res = wallet.request_withdrawal(amount=2000)
		self.assertFalse(res["ok"])
		self.assertEqual(res["error"]["code"], "INSUFFICIENT_BALANCE")

	def test_request_withdrawal_reserves_pending(self):
		investor = make_investor("wal_wf", "9300000012")
		topup(investor, 1000)
		with as_user(investor.user):
			first = wallet.request_withdrawal(amount=700)
			self.assertTrue(first["ok"])
			# 700 is reserved -> only 300 remains available; 400 must be rejected.
			second = wallet.request_withdrawal(amount=400)
		self.assertFalse(second["ok"])
		self.assertEqual(second["error"]["code"], "INSUFFICIENT_BALANCE")

	def test_request_withdrawal_requires_kyc(self):
		investor = make_investor("wal_wg", "9300000013", kyc_status="Pending")
		topup(investor, 5000)
		with as_user(investor.user):
			res = wallet.request_withdrawal(amount=1000)
		self.assertFalse(res["ok"])
		self.assertEqual(res["error"]["code"], "KYC_REQUIRED")

	def test_list_withdrawals_own_only(self):
		investor = make_investor("wal_wh", "9300000014")
		topup(investor, 5000)
		with as_user(investor.user):
			wallet.request_withdrawal(amount=1000)
			res = wallet.list_withdrawals()
		self.assertTrue(res["ok"])
		self.assertEqual(res["data"]["pagination"]["total"], 1)
		self.assertEqual(res["data"]["items"][0]["amount"], 1000)
