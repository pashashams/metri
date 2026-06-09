# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.melkmetri_core.doctype.investor_profile.test_investor_profile import make_user
from melkmetri_core.melkmetri_core.doctype.property_project.test_property_project import make_project
from melkmetri_core.services import (
	investment_service,
	ownership_service,
	secondary_market_service as sms,
	wallet_service,
)


def make_open_project(suffix: str):
	return make_project(
		project_name=f"SM Project {suffix}",
		slug=f"sm-{suffix}",
		project_status="Open for Investment",
		is_public=1,
		price_per_meter=100000,
		minimum_investment_amount=1000000,
		total_area_m2=1000,
		investable_area_m2=600,
	).insert(ignore_permissions=True)


def make_investor(key: str, national_id: str):
	user = make_user(f"sm_{key}@melkmetri.test")
	return frappe.get_doc(
		{
			"doctype": "Investor Profile",
			"user": user,
			"full_name": f"sm {key}",
			"mobile": "09120000000",
			"national_id": national_id,
			"kyc_status": "Approved",
		}
	).insert(ignore_permissions=True)


def give_ownership(profile, project, meters):
	order = frappe.get_doc(
		{
			"doctype": "Investment Order",
			"investor_profile": profile.name,
			"project": project.name,
			"requested_meters": meters,
			"order_status": "Pending Payment",
		}
	).insert(ignore_permissions=True)
	investment_service.mark_order_confirmed(order.name)
	return ownership_service.create_ownership_from_investment_order(order.name)


def grant_investor(user: str):
	if "Investor" not in frappe.get_roles(user):
		frappe.get_doc("User", user).add_roles("Investor")


class TestSecondaryMarketOrder(FrappeTestCase):
	# 1, 2
	def test_create_sell_order_locks_meters(self):
		project = make_open_project("o1")
		seller = make_investor("o1_s", "8600000001")
		lot = give_ownership(seller, project, 20)
		order = sms.create_market_order(seller.user, project.name, "Sell", 20, 120000, ownership_lot=lot.name)
		self.assertEqual(order.order_type, "Sell")
		self.assertEqual(order.status, "Open")
		self.assertEqual(order.remaining_meters, 20)
		self.assertEqual(order.locked_meters, 20)
		lot.reload()
		self.assertEqual(lot.locked_meters, 20)
		self.assertEqual(lot.available_meters, 0)

	# 3
	def test_reject_sell_above_available(self):
		project = make_open_project("o2")
		seller = make_investor("o2_s", "8600000002")
		lot = give_ownership(seller, project, 20)
		with self.assertRaises(frappe.exceptions.ValidationError):
			sms.create_market_order(seller.user, project.name, "Sell", 30, 120000, ownership_lot=lot.name)

	# 4
	def test_cancel_sell_releases_locked(self):
		project = make_open_project("o3")
		seller = make_investor("o3_s", "8600000003")
		lot = give_ownership(seller, project, 20)
		order = sms.create_market_order(seller.user, project.name, "Sell", 20, 120000, ownership_lot=lot.name)
		order = sms.cancel_market_order(order.name)
		self.assertEqual(order.status, "Cancelled")
		lot.reload()
		self.assertEqual(lot.locked_meters, 0)
		self.assertEqual(lot.available_meters, 20)

	# 5
	def test_create_buy_order_sufficient_balance(self):
		project = make_open_project("o4")
		buyer = make_investor("o4_b", "8600000004")
		wallet_service.credit_wallet(buyer.name, 5000000)
		order = sms.create_market_order(buyer.user, project.name, "Buy", 20, 120000)
		self.assertEqual(order.order_type, "Buy")
		self.assertEqual(order.status, "Open")
		self.assertEqual(order.reserved_wallet_amount, 2400000)

	# 6
	def test_reject_buy_insufficient_balance(self):
		project = make_open_project("o5")
		buyer = make_investor("o5_b", "8600000005")
		wallet_service.credit_wallet(buyer.name, 1000000)
		with self.assertRaises(frappe.exceptions.ValidationError):
			sms.create_market_order(buyer.user, project.name, "Buy", 20, 120000)

	# 7
	def test_duplicate_idempotency_key(self):
		project = make_open_project("o6")
		buyer = make_investor("o6_b", "8600000006")
		wallet_service.credit_wallet(buyer.name, 5000000)
		first = sms.create_market_order(buyer.user, project.name, "Buy", 20, 120000, idempotency_key="SMO-O6")
		second = sms.create_market_order(buyer.user, project.name, "Buy", 20, 120000, idempotency_key="SMO-O6")
		self.assertEqual(first.name, second.name)

	# 8
	def test_investor_cannot_cancel_other_order(self):
		project = make_open_project("o7")
		seller = make_investor("o7_s", "8600000007")
		other = make_investor("o7_o", "8600000008")
		lot = give_ownership(seller, project, 20)
		order = sms.create_market_order(seller.user, project.name, "Sell", 20, 120000, ownership_lot=lot.name)
		frappe.set_user(other.user)
		try:
			with self.assertRaises(frappe.exceptions.ValidationError):
				sms.cancel_market_order(order.name)
		finally:
			frappe.set_user("Administrator")

	# 9
	def test_investor_reads_own_order(self):
		project = make_open_project("o8")
		seller = make_investor("o8_s", "8600000009")
		lot = give_ownership(seller, project, 20)
		order = sms.create_market_order(seller.user, project.name, "Sell", 20, 120000, ownership_lot=lot.name)
		grant_investor(seller.user)
		frappe.set_user(seller.user)
		try:
			self.assertTrue(frappe.has_permission("Secondary Market Order", doc=order.name, ptype="read"))
		finally:
			frappe.set_user("Administrator")

	# 10
	def test_investor_cannot_read_other_non_open_order(self):
		project = make_open_project("o9")
		seller = make_investor("o9_s", "8600000010")
		other = make_investor("o9_o", "8600000011")
		lot = give_ownership(seller, project, 20)
		order = sms.create_market_order(seller.user, project.name, "Sell", 20, 120000, ownership_lot=lot.name)
		sms.cancel_market_order(order.name)  # now Cancelled (not Open)
		grant_investor(other.user)
		frappe.set_user(other.user)
		try:
			self.assertFalse(frappe.has_permission("Secondary Market Order", doc=order.name, ptype="read"))
		finally:
			frappe.set_user("Administrator")
