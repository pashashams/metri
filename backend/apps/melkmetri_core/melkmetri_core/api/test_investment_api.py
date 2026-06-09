# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.api import investment
from melkmetri_core.api.api_test_helpers import as_user, make_investor, make_open_project, topup


class TestInvestmentApi(FrappeTestCase):
	def test_full_investment_flow(self):
		investor = make_investor("inv_a", "9200000001")
		project = make_open_project("inv_a")
		topup(investor, 5000000)
		with as_user(investor.user):
			created = investment.create_investment_order(project=project.name, requested_meters=20)
			self.assertTrue(created["ok"])
			order_name = created["data"]["order"]["name"]
			self.assertEqual(created["data"]["amountBreakdown"]["payableAmount"], 2000000)

			pay = investment.create_investment_payment(investment_order=order_name)
			self.assertTrue(pay["ok"])
			payment_name = pay["data"]["payment"]["name"]

			confirmed = investment.confirm_mock_payment(payment_transaction=payment_name)
			self.assertTrue(confirmed["ok"])
			self.assertEqual(confirmed["data"]["investmentOrder"]["orderStatus"], "Confirmed")
			self.assertTrue(confirmed["data"]["ownershipLot"])

	def test_insufficient_wallet_returns_error(self):
		investor = make_investor("inv_b", "9200000002")
		project = make_open_project("inv_b")
		topup(investor, 500000)  # less than payable 2,000,000
		with as_user(investor.user):
			created = investment.create_investment_order(project=project.name, requested_meters=20)
			order_name = created["data"]["order"]["name"]
			investment.create_investment_payment(investment_order=order_name)
			# confirm should fail due to insufficient balance
			res = investment.confirm_mock_payment(
				payment_transaction=frappe.db.get_value("Payment Transaction", {"investment_order": order_name}, "name")
			)
		self.assertFalse(res["ok"])

	def test_duplicate_idempotency_no_duplicate_order(self):
		investor = make_investor("inv_c", "9200000003")
		project = make_open_project("inv_c")
		topup(investor, 5000000)
		with as_user(investor.user):
			a = investment.create_investment_order(project=project.name, requested_meters=20, idempotency_key="API-INV-C")
			b = investment.create_investment_order(project=project.name, requested_meters=20, idempotency_key="API-INV-C")
		self.assertEqual(a["data"]["order"]["name"], b["data"]["order"]["name"])
