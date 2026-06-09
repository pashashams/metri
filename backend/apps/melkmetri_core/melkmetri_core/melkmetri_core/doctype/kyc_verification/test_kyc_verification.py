# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.melkmetri_core.doctype.investor_profile.test_investor_profile import (
	make_investor_profile,
	make_user,
)


def make_profile_for_kyc(suffix: str, national_id: str):
	return make_investor_profile(
		user=make_user(f"kyc_{suffix}@melkmetri.test"),
		full_name=f"کاربر {suffix}",
		national_id=national_id,
	).insert(ignore_permissions=True)


class TestKYCVerification(FrappeTestCase):
	def test_create_pending_kyc(self):
		profile = make_profile_for_kyc("create", "6000000001")
		kyc = frappe.get_doc(
			{"doctype": "KYC Verification", "investor_profile": profile.name}
		).insert(ignore_permissions=True)
		self.assertEqual(kyc.status, "Pending")
		self.assertTrue(kyc.submitted_at)

	def test_kyc_copies_identity_fields(self):
		profile = make_profile_for_kyc("copy", "6000000002")
		kyc = frappe.get_doc(
			{"doctype": "KYC Verification", "investor_profile": profile.name}
		).insert(ignore_permissions=True)
		self.assertEqual(kyc.user, profile.user)
		self.assertEqual(kyc.full_name, profile.full_name)
		self.assertEqual(kyc.national_id, profile.national_id)

	def test_rejection_requires_reason(self):
		profile = make_profile_for_kyc("reject_noreason", "6000000003")
		kyc = frappe.get_doc(
			{"doctype": "KYC Verification", "investor_profile": profile.name}
		).insert(ignore_permissions=True)
		kyc.status = "Rejected"
		with self.assertRaises(frappe.exceptions.ValidationError):
			kyc.save(ignore_permissions=True)

	def test_approve_updates_profile(self):
		profile = make_profile_for_kyc("approve", "6000000004")
		kyc = frappe.get_doc(
			{"doctype": "KYC Verification", "investor_profile": profile.name}
		).insert(ignore_permissions=True)
		kyc.status = "Approved"
		kyc.save(ignore_permissions=True)
		self.assertEqual(kyc.reviewed_by, frappe.session.user)
		self.assertTrue(kyc.reviewed_at)
		self.assertEqual(
			frappe.db.get_value("Investor Profile", profile.name, "kyc_status"),
			"Approved",
		)

	def test_reject_updates_profile(self):
		profile = make_profile_for_kyc("reject", "6000000005")
		kyc = frappe.get_doc(
			{"doctype": "KYC Verification", "investor_profile": profile.name}
		).insert(ignore_permissions=True)
		kyc.status = "Rejected"
		kyc.rejection_reason = "مدارک ناقص است"
		kyc.save(ignore_permissions=True)
		self.assertEqual(
			frappe.db.get_value("Investor Profile", profile.name, "kyc_status"),
			"Rejected",
		)
