# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase


def make_user(email: str) -> str:
	if not frappe.db.exists("User", email):
		frappe.get_doc(
			{
				"doctype": "User",
				"email": email,
				"first_name": email.split("@")[0],
				"send_welcome_email": 0,
			}
		).insert(ignore_permissions=True)
	return email


def make_investor_profile(**overrides) -> "frappe.model.document.Document":
	values = {
		"doctype": "Investor Profile",
		"user": overrides.get("user") or make_user("investor_ip@melkmetri.test"),
		"full_name": "آزمون سرمایه‌گذار",
		"mobile": "09120000000",
		"national_id": "1234567890",
	}
	values.update(overrides)
	return frappe.get_doc(values)


class TestInvestorProfile(FrappeTestCase):
	def test_create_investor_profile(self):
		user = make_user("investor_create@melkmetri.test")
		doc = make_investor_profile(user=user, national_id="1111111111").insert(
			ignore_permissions=True
		)
		self.assertTrue(frappe.db.exists("Investor Profile", doc.name))
		# created_at is auto-populated.
		self.assertTrue(doc.created_at)
		# sensible defaults.
		self.assertEqual(doc.kyc_status, "Pending")
		self.assertEqual(doc.investor_type, "Individual")

	def test_duplicate_user_rejected(self):
		user = make_user("investor_dupuser@melkmetri.test")
		make_investor_profile(user=user, national_id="2222222222").insert(
			ignore_permissions=True
		)
		with self.assertRaises(frappe.exceptions.ValidationError):
			make_investor_profile(user=user, national_id="3333333333").insert(
				ignore_permissions=True
			)

	def test_duplicate_national_id_rejected(self):
		make_investor_profile(
			user=make_user("investor_nid_a@melkmetri.test"), national_id="4444444444"
		).insert(ignore_permissions=True)
		with self.assertRaises(frappe.exceptions.ValidationError):
			make_investor_profile(
				user=make_user("investor_nid_b@melkmetri.test"), national_id="4444444444"
			).insert(ignore_permissions=True)

	def test_invalid_national_id_rejected(self):
		with self.assertRaises(frappe.exceptions.ValidationError):
			make_investor_profile(
				user=make_user("investor_badnid@melkmetri.test"), national_id="12345"
			).insert(ignore_permissions=True)

	def test_iban_normalised(self):
		doc = make_investor_profile(
			user=make_user("investor_iban@melkmetri.test"),
			national_id="5555555555",
			iban="ir06 0540 1234 5678",
		).insert(ignore_permissions=True)
		self.assertEqual(doc.iban, "IR0605401234 5678".replace(" ", ""))
