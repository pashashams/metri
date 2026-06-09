# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.melkmetri_core.doctype.investor_profile.test_investor_profile import make_user
from melkmetri_core.melkmetri_core.doctype.property_project.test_property_project import make_project
from melkmetri_core.services import payment_service, wallet_service

PRICE_PER_METER = 100000
MIN_INVESTMENT = 1000000


def setup_payment(suffix: str, national_id: str, meters=20, wallet=5000000):
	user = make_user(f"pay_{suffix}@melkmetri.test")
	profile = frappe.get_doc(
		{
			"doctype": "Investor Profile",
			"user": user,
			"full_name": f"payer {suffix}",
			"mobile": "09120000000",
			"national_id": national_id,
			"kyc_status": "Approved",
		}
	).insert(ignore_permissions=True)
	project = make_project(
		project_name=f"Pay Project {suffix}",
		slug=f"pay-{suffix}",
		project_status="Open for Investment",
		is_public=1,
		price_per_meter=PRICE_PER_METER,
		minimum_investment_amount=MIN_INVESTMENT,
		total_area_m2=1000,
		investable_area_m2=600,
	).insert(ignore_permissions=True)
	order = frappe.get_doc(
		{
			"doctype": "Investment Order",
			"investor_profile": profile.name,
			"project": project.name,
			"requested_meters": meters,
			"order_status": "Pending Payment",
		}
	).insert(ignore_permissions=True)
	if wallet:
		wallet_service.credit_wallet(profile.name, wallet)
	return profile, project, order


class TestPaymentTransaction(FrappeTestCase):
	# 1
	def test_create_pending_investment_payment(self):
		profile, _project, order = setup_payment("a", "9000000001")
		payment = payment_service.create_investment_payment_transaction(profile.user, order.name)
		self.assertEqual(payment.status, "Pending")
		self.assertEqual(payment.transaction_type, "Investment Payment")
		self.assertEqual(payment.amount, order.payable_amount)
		self.assertTrue(payment.requested_at)

	# 2
	def test_copies_snapshot(self):
		profile, _project, order = setup_payment("b", "9000000002")
		payment = payment_service.create_investment_payment_transaction(profile.user, order.name)
		self.assertEqual(payment.user, profile.user)
		self.assertEqual(payment.investor_full_name, profile.full_name)

	# 3
	def test_investment_payment_requires_order(self):
		profile, _project, _order = setup_payment("c", "9000000003")
		with self.assertRaises(frappe.exceptions.ValidationError):
			frappe.get_doc(
				{
					"doctype": "Payment Transaction",
					"investor_profile": profile.name,
					"transaction_type": "Investment Payment",
					"amount": 2000000,
					"payment_method": "Wallet",
				}
			).insert(ignore_permissions=True)

	# 4
	def test_amount_must_match_order(self):
		profile, _project, order = setup_payment("d", "9000000004")
		with self.assertRaises(frappe.exceptions.ValidationError):
			frappe.get_doc(
				{
					"doctype": "Payment Transaction",
					"investor_profile": profile.name,
					"transaction_type": "Investment Payment",
					"investment_order": order.name,
					"amount": 999,
					"payment_method": "Wallet",
				}
			).insert(ignore_permissions=True)

	# 5
	def test_confirm_rejected_if_order_not_pending(self):
		profile, _project, order = setup_payment("e", "9000000005")
		payment = payment_service.create_investment_payment_transaction(profile.user, order.name)
		order.reload()
		order.order_status = "Cancelled"
		order.save(ignore_permissions=True)
		with self.assertRaises(frappe.exceptions.ValidationError):
			payment_service.confirm_payment_transaction(payment.name)

	# 6
	def test_confirm_rejected_if_insufficient_balance(self):
		profile, _project, order = setup_payment("f", "9000000006", wallet=1000000)
		payment = payment_service.create_investment_payment_transaction(profile.user, order.name)
		with self.assertRaises(frappe.exceptions.ValidationError):
			payment_service.confirm_payment_transaction(payment.name)
		order.reload()
		self.assertEqual(order.order_status, "Pending Payment")
		self.assertEqual(wallet_service.get_wallet_balance(profile.name), 1000000)

	# 7
	def test_confirm_debits_wallet_once(self):
		profile, _project, order = setup_payment("g", "9000000007")
		payment = payment_service.create_investment_payment_transaction(profile.user, order.name)
		payment_service.confirm_payment_transaction(payment.name)
		debits = frappe.db.count(
			"Wallet Ledger", {"source_name": payment.name, "entry_type": "Debit"}
		)
		self.assertEqual(debits, 1)
		self.assertEqual(wallet_service.get_wallet_balance(profile.name), 3000000)

	# 8
	def test_confirm_marks_order_confirmed(self):
		profile, _project, order = setup_payment("h", "9000000008")
		payment = payment_service.create_investment_payment_transaction(profile.user, order.name)
		payment_service.confirm_payment_transaction(payment.name)
		order.reload()
		self.assertEqual(order.order_status, "Confirmed")

	# 9 + 10 + 11
	def test_confirm_creates_ownership_and_links(self):
		profile, _project, order = setup_payment("i", "9000000009")
		payment = payment_service.create_investment_payment_transaction(profile.user, order.name)
		payment = payment_service.confirm_payment_transaction(payment.name)
		self.assertEqual(
			frappe.db.count("Ownership Lot", {"source_investment_order": order.name}), 1
		)
		self.assertEqual(
			frappe.db.count(
				"Ownership Ledger", {"source_name": order.name, "movement_type": "Buy"}
			),
			1,
		)
		self.assertTrue(payment.wallet_ledger_entry)
		self.assertTrue(payment.ownership_lot)
		self.assertTrue(payment.ownership_ledger_entry)

	# 12 + 13
	def test_confirm_twice_is_idempotent(self):
		profile, _project, order = setup_payment("j", "9000000010")
		payment = payment_service.create_investment_payment_transaction(profile.user, order.name)
		payment_service.confirm_payment_transaction(payment.name)
		payment_service.confirm_payment_transaction(payment.name)
		self.assertEqual(
			frappe.db.count("Wallet Ledger", {"source_name": payment.name, "entry_type": "Debit"}), 1
		)
		self.assertEqual(wallet_service.get_wallet_balance(profile.name), 3000000)
		self.assertEqual(
			frappe.db.count("Ownership Lot", {"source_investment_order": order.name}), 1
		)
		self.assertEqual(
			frappe.db.count("Ownership Ledger", {"source_name": order.name, "movement_type": "Buy"}), 1
		)

	# 14
	def test_duplicate_idempotency_key_returns_existing(self):
		profile, _project, order = setup_payment("k", "9000000011")
		first = payment_service.create_investment_payment_transaction(
			profile.user, order.name, idempotency_key="PAY-K"
		)
		second = payment_service.create_investment_payment_transaction(
			profile.user, order.name, idempotency_key="PAY-K"
		)
		self.assertEqual(first.name, second.name)

	# 15
	def test_duplicate_gateway_reference_cannot_double_confirm(self):
		p1, _pr1, o1 = setup_payment("l1", "9000000012")
		p2, _pr2, o2 = setup_payment("l2", "9000000013")
		pay1 = payment_service.create_investment_payment_transaction(p1.user, o1.name)
		pay2 = payment_service.create_investment_payment_transaction(p2.user, o2.name)
		payment_service.confirm_payment_transaction(pay1.name, gateway_reference="GW-SHARED")
		with self.assertRaises(Exception):
			payment_service.confirm_payment_transaction(pay2.name, gateway_reference="GW-SHARED")

	# 16
	def test_failed_payment_sets_fields(self):
		profile, _project, order = setup_payment("m", "9000000014")
		payment = payment_service.create_investment_payment_transaction(profile.user, order.name)
		payment = payment_service.fail_payment_transaction(payment.name, "Gateway declined")
		self.assertEqual(payment.status, "Failed")
		self.assertTrue(payment.failed_at)
		self.assertEqual(payment.failure_reason, "Gateway declined")

	# 17
	def test_cancelled_payment_sets_fields(self):
		profile, _project, order = setup_payment("n", "9000000015")
		payment = payment_service.create_investment_payment_transaction(profile.user, order.name)
		payment = payment_service.cancel_payment_transaction(payment.name)
		self.assertEqual(payment.status, "Cancelled")
		self.assertTrue(payment.cancelled_at)

	# 18
	def test_investor_cannot_access_other_payment(self):
		profile, _project, order = setup_payment("o", "9000000016")
		payment = payment_service.create_investment_payment_transaction(profile.user, order.name)
		other = make_user("pay_other@melkmetri.test")
		u = frappe.get_doc("User", other)
		if "Investor" not in frappe.get_roles(other):
			u.add_roles("Investor")
		frappe.set_user(other)
		try:
			self.assertFalse(
				frappe.has_permission("Payment Transaction", doc=payment.name, ptype="read")
			)
		finally:
			frappe.set_user("Administrator")

	# 19
	def test_confirmed_payment_cannot_be_deleted(self):
		profile, _project, order = setup_payment("p", "9000000017")
		payment = payment_service.create_investment_payment_transaction(profile.user, order.name)
		payment_service.confirm_payment_transaction(payment.name)
		with self.assertRaises(frappe.exceptions.ValidationError):
			frappe.delete_doc("Payment Transaction", payment.name)
