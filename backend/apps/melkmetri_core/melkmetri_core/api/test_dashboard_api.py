# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.api import dashboard
from melkmetri_core.api.api_test_helpers import as_user, give_ownership, make_investor, make_open_project, topup


class TestDashboardApi(FrappeTestCase):
	def test_authenticated_investor_dashboard(self):
		investor = make_investor("dash_a", "9100000001")
		project = make_open_project("dash_a")
		give_ownership(investor, project, 20)
		topup(investor, 500000)
		with as_user(investor.user):
			res = dashboard.get_dashboard_summary()
		self.assertTrue(res["ok"])
		self.assertEqual(res["data"]["walletBalance"], 500000)
		self.assertEqual(res["data"]["ownedMeters"], 20)
		self.assertEqual(res["data"]["activeProjectCount"], 1)

	def test_dashboard_isolated_per_investor(self):
		a = make_investor("dash_b1", "9100000002")
		b = make_investor("dash_b2", "9100000003")
		project = make_open_project("dash_b")
		give_ownership(a, project, 20)
		topup(b, 999)
		with as_user(b.user):
			res = dashboard.get_dashboard_summary()
		# B has no ownership; sees only its own (empty) portfolio.
		self.assertEqual(res["data"]["ownedMeters"], 0)
		self.assertEqual(res["data"]["walletBalance"], 999)

	def test_unauthenticated_dashboard_fails(self):
		with as_user("Guest"):
			res = dashboard.get_dashboard_summary()
		self.assertFalse(res["ok"])
		self.assertEqual(res["error"]["code"], "NOT_AUTHENTICATED")
