# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.api import profile
from melkmetri_core.api.api_test_helpers import as_user, make_investor


class TestProfileApi(FrappeTestCase):
	def test_get_current_profile(self):
		investor = make_investor("prof_a", "9600000001")
		with as_user(investor.user):
			res = profile.get_current_profile()
		self.assertTrue(res["ok"])
		self.assertEqual(res["data"]["name"], investor.name)

	def test_update_allowed_fields(self):
		investor = make_investor("prof_b", "9600000002")
		with as_user(investor.user):
			res = profile.update_current_profile(mobile="09125550000", iban="IR000000000000000000000", risk_acceptance=1)
		self.assertTrue(res["ok"])
		updated = frappe.get_doc("Investor Profile", investor.name)
		self.assertEqual(updated.mobile, "09125550000")
		self.assertEqual(updated.risk_acceptance, 1)

	def test_update_cannot_change_kyc_status(self):
		investor = make_investor("prof_c", "9600000003", kyc_status="Pending")
		with as_user(investor.user):
			profile.update_current_profile(kyc_status="Approved", mobile="09120000001")
		updated = frappe.get_doc("Investor Profile", investor.name)
		self.assertEqual(updated.kyc_status, "Pending")  # unchanged
		self.assertEqual(updated.mobile, "09120000001")  # allowed field changed

	def test_normalize_kyc_state_mapping(self):
		# Pending without a submitted verification reads as "not started".
		self.assertEqual(profile.normalize_kyc_state("Pending", False), "not_started")
		# Pending with a verification on file is "in review".
		self.assertEqual(profile.normalize_kyc_state("Pending", True), "pending")
		self.assertEqual(profile.normalize_kyc_state("Approved", True), "verified")
		self.assertEqual(profile.normalize_kyc_state("Rejected", True), "rejected")
		self.assertEqual(profile.normalize_kyc_state("Needs Update", True), "needs_update")
		self.assertEqual(profile.normalize_kyc_state(None, False), "not_started")

	def test_get_kyc_status_returns_state(self):
		investor = make_investor("prof_d", "9600000004", kyc_status="Approved")
		with as_user(investor.user):
			res = profile.get_kyc_status()
		self.assertTrue(res["ok"])
		self.assertEqual(res["data"]["state"], "verified")
