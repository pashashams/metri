# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase
from frappe.utils import add_to_date, now_datetime


def _make_challenge(**overrides):
	values = {
		"doctype": "OTP Challenge",
		"phone": "09123456789",
		"normalized_phone": "09123456789",
		"otp_hash": "deadbeef",
		"expires_at": add_to_date(now_datetime(), seconds=120),
	}
	values.update(overrides)
	return frappe.get_doc(values).insert(ignore_permissions=True)


class TestOTPChallenge(FrappeTestCase):
	def test_defaults_on_insert(self):
		doc = _make_challenge()
		self.assertEqual(doc.status, "Pending")
		self.assertEqual(doc.send_count, 1)
		self.assertTrue(doc.last_sent_at)

	def test_is_expired_false_when_in_window(self):
		doc = _make_challenge(expires_at=add_to_date(now_datetime(), seconds=120))
		self.assertFalse(doc.is_expired())
		self.assertTrue(doc.is_consumable())

	def test_is_expired_true_when_past(self):
		doc = _make_challenge(expires_at=add_to_date(now_datetime(), seconds=-1))
		self.assertTrue(doc.is_expired())
		self.assertFalse(doc.is_consumable())

	def test_verified_is_not_consumable(self):
		doc = _make_challenge(status="Verified")
		self.assertFalse(doc.is_consumable())
