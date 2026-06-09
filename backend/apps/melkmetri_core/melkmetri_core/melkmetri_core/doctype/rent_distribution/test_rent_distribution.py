# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.melkmetri_core.doctype.investor_profile.test_investor_profile import make_user
from melkmetri_core.melkmetri_core.doctype.property_project.test_property_project import make_project
from melkmetri_core.services import investment_service, ownership_service, rent_service, wallet_service

PRICE_PER_METER = 100000
MIN_INVESTMENT = 1000000


def make_open_project(suffix: str):
	return make_project(
		project_name=f"Rent Project {suffix}",
		slug=f"rent-{suffix}",
		project_status="Open for Investment",
		is_public=1,
		price_per_meter=PRICE_PER_METER,
		minimum_investment_amount=MIN_INVESTMENT,
		total_area_m2=1000,
		investable_area_m2=600,
	).insert(ignore_permissions=True)


def make_owner(suffix: str, sub: str, national_id: str, project, meters: int):
	user = make_user(f"rent_{suffix}_{sub}@melkmetri.test")
	profile = frappe.get_doc(
		{
			"doctype": "Investor Profile",
			"user": user,
			"full_name": f"owner {suffix}{sub}",
			"mobile": "09120000000",
			"national_id": national_id,
			"kyc_status": "Approved",
		}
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
	investment_service.mark_order_confirmed(order.name)
	ownership_service.create_ownership_from_investment_order(order.name)
	return profile


def make_owned_project(suffix: str, owners):
	project = make_open_project(suffix)
	profiles = [make_owner(suffix, sub, nid, project, meters) for sub, nid, meters in owners]
	return project, profiles


class TestRentDistribution(FrappeTestCase):
	# 1, 4, 5, 6, 7
	def test_create_and_calculate(self):
		project, profiles = make_owned_project("a", [("x", "8300000001", 20), ("y", "8300000002", 30)])
		dist = rent_service.create_rent_distribution(project.name, "1403-01", 500000)
		self.assertEqual(dist.status, "Draft")
		self.assertEqual(dist.total_owned_meters, 50)
		self.assertEqual(dist.amount_per_meter, 10000)
		self.assertEqual(dist.line_count, 2)
		line_x = frappe.get_all(
			"Rent Distribution Line",
			filters={"rent_distribution": dist.name, "investor_profile": profiles[0].name},
			fields=["owned_meters", "amount"],
		)[0]
		self.assertEqual(line_x.owned_meters, 20)
		self.assertEqual(line_x.amount, 200000)

	# 2
	def test_reject_non_positive_amount(self):
		project, _ = make_owned_project("b", [("x", "8300000003", 20)])
		with self.assertRaises(frappe.exceptions.ValidationError):
			rent_service.create_rent_distribution(project.name, "1403-01", 0)

	# 3
	def test_reject_no_active_ownership(self):
		project = make_open_project("c")  # no owners
		with self.assertRaises(frappe.exceptions.ValidationError):
			rent_service.create_rent_distribution(project.name, "1403-01", 500000)

	# 8
	def test_duplicate_period_type_returns_existing(self):
		project, _ = make_owned_project("d", [("x", "8300000004", 20)])
		first = rent_service.create_rent_distribution(project.name, "1403-01", 500000)
		second = rent_service.create_rent_distribution(project.name, "1403-01", 500000)
		self.assertEqual(first.name, second.name)

	# 9
	def test_approve(self):
		project, _ = make_owned_project("e", [("x", "8300000005", 20)])
		dist = rent_service.create_rent_distribution(project.name, "1403-01", 200000)
		dist = rent_service.approve_rent_distribution(dist.name)
		self.assertEqual(dist.status, "Approved")
		self.assertEqual(dist.approved_by, "Administrator")
		self.assertTrue(dist.approved_at)

	# 10, 11, 12, 19
	def test_post_credits_wallets(self):
		project, profiles = make_owned_project("f", [("x", "8300000006", 20), ("y", "8300000007", 30)])
		dist = rent_service.create_rent_distribution(project.name, "1403-01", 500000)
		rent_service.approve_rent_distribution(dist.name)
		dist = rent_service.post_rent_distribution(dist.name)
		self.assertEqual(dist.status, "Posted")
		self.assertEqual(wallet_service.get_wallet_balance(profiles[0].name), 200000)
		self.assertEqual(wallet_service.get_wallet_balance(profiles[1].name), 300000)
		posted = frappe.db.count("Rent Distribution Line", {"rent_distribution": dist.name, "status": "Posted"})
		self.assertEqual(posted, 2)
		# Rent does not move meters -> no Ownership Ledger entries are created.
		self.assertEqual(
			frappe.db.count("Ownership Ledger", {"movement_type": "Rent Distribution"}), 0
		)

	# 13
	def test_post_twice_no_double_credit(self):
		project, profiles = make_owned_project("g", [("x", "8300000008", 20)])
		dist = rent_service.create_rent_distribution(project.name, "1403-01", 200000)
		rent_service.approve_rent_distribution(dist.name)
		rent_service.post_rent_distribution(dist.name)
		rent_service.post_rent_distribution(dist.name)
		self.assertEqual(wallet_service.get_wallet_balance(profiles[0].name), 200000)

	# 14
	def test_posted_cannot_be_cancelled(self):
		project, _ = make_owned_project("h", [("x", "8300000009", 20)])
		dist = rent_service.create_rent_distribution(project.name, "1403-01", 200000)
		rent_service.approve_rent_distribution(dist.name)
		rent_service.post_rent_distribution(dist.name)
		with self.assertRaises(frappe.exceptions.ValidationError):
			rent_service.cancel_rent_distribution(dist.name)

	# 15
	def test_draft_and_approved_can_be_cancelled(self):
		project, _ = make_owned_project("i", [("x", "8300000010", 20)])
		dist = rent_service.create_rent_distribution(project.name, "1403-01", 200000)
		dist = rent_service.cancel_rent_distribution(dist.name)
		self.assertEqual(dist.status, "Cancelled")

		project2, _ = make_owned_project("i2", [("x", "8300000011", 20)])
		dist2 = rent_service.create_rent_distribution(project2.name, "1403-01", 200000)
		rent_service.approve_rent_distribution(dist2.name)
		dist2 = rent_service.cancel_rent_distribution(dist2.name)
		self.assertEqual(dist2.status, "Cancelled")

	# 18
	def test_investor_cannot_approve(self):
		project, profiles = make_owned_project("j", [("x", "8300000012", 20)])
		dist = rent_service.create_rent_distribution(project.name, "1403-01", 200000)
		investor_user = profiles[0].user
		frappe.set_user(investor_user)
		try:
			with self.assertRaises(frappe.exceptions.ValidationError):
				rent_service.approve_rent_distribution(dist.name)
		finally:
			frappe.set_user("Administrator")
