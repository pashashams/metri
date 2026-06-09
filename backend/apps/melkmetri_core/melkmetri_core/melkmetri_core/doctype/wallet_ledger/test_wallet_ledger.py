# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.melkmetri_core.doctype.investor_profile.test_investor_profile import make_user
from melkmetri_core.services import wallet_service as wallet


def make_investor(suffix: str, national_id: str):
	user = make_user(f"wallet_{suffix}@melkmetri.test")
	return frappe.get_doc(
		{
			"doctype": "Investor Profile",
			"user": user,
			"full_name": f"wallet {suffix}",
			"mobile": "09120000000",
			"national_id": national_id,
		}
	).insert(ignore_permissions=True)


class TestWalletLedger(FrappeTestCase):
	# 1
	def test_credit_wallet(self):
		profile = make_investor("a", "8000000001")
		wallet.credit_wallet(profile.name, 1000, source_type="Topup")
		self.assertEqual(wallet.get_wallet_balance(profile.name), 1000)

	# 2
	def test_debit_when_sufficient(self):
		profile = make_investor("b", "8000000002")
		wallet.credit_wallet(profile.name, 1000)
		wallet.debit_wallet(profile.name, 400, source_type="Investment")
		self.assertEqual(wallet.get_wallet_balance(profile.name), 600)

	# 3
	def test_debit_rejected_when_insufficient(self):
		profile = make_investor("c", "8000000003")
		wallet.credit_wallet(profile.name, 1000)
		with self.assertRaises(frappe.exceptions.ValidationError):
			wallet.debit_wallet(profile.name, 2000, source_type="Investment")

	# 4
	def test_balance_derived_from_ledger(self):
		profile = make_investor("d", "8000000004")
		wallet.credit_wallet(profile.name, 1000)
		wallet.credit_wallet(profile.name, 500)
		wallet.debit_wallet(profile.name, 300)
		self.assertEqual(wallet.get_wallet_balance(profile.name), 1200)
		summary = wallet.get_wallet_summary(profile.name)
		self.assertEqual(summary["total_credit"], 1500)
		self.assertEqual(summary["total_debit"], 300)
		self.assertEqual(summary["balance"], 1200)

	# 5
	def test_duplicate_idempotency_no_double_credit(self):
		profile = make_investor("e", "8000000005")
		first = wallet.credit_wallet(profile.name, 1000, idempotency_key="DUP-E")
		second = wallet.credit_wallet(profile.name, 1000, idempotency_key="DUP-E")
		self.assertEqual(first.name, second.name)
		self.assertEqual(wallet.get_wallet_balance(profile.name), 1000)

	# 6
	def test_entry_cannot_be_edited(self):
		profile = make_investor("f", "8000000006")
		entry = wallet.credit_wallet(profile.name, 1000)
		entry.amount = 9999
		with self.assertRaises(frappe.exceptions.ValidationError):
			entry.save(ignore_permissions=True)

	# 7
	def test_entry_cannot_be_deleted(self):
		profile = make_investor("g", "8000000007")
		entry = wallet.credit_wallet(profile.name, 1000)
		with self.assertRaises(frappe.exceptions.ValidationError):
			frappe.delete_doc("Wallet Ledger", entry.name)
