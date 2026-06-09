# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.melkmetri_core.doctype.investor_profile.test_investor_profile import make_user
from melkmetri_core.melkmetri_core.doctype.property_project.test_property_project import make_project
from melkmetri_core.services import investment_service as svc

PRICE_PER_METER = 100000
MIN_INVESTMENT = 1000000  # => requires >= 10 meters


def make_approved_investor(suffix: str, national_id: str):
	user = make_user(f"invord_{suffix}@melkmetri.test")
	return frappe.get_doc(
		{
			"doctype": "Investor Profile",
			"user": user,
			"full_name": f"investor {suffix}",
			"mobile": "09120000000",
			"national_id": national_id,
			"kyc_status": "Approved",
		}
	).insert(ignore_permissions=True)


def make_open_project(slug: str, **overrides):
	values = {
		"project_name": f"Project {slug}",
		"slug": slug,
		"project_status": "Open for Investment",
		"is_public": 1,
		"price_per_meter": PRICE_PER_METER,
		"minimum_investment_amount": MIN_INVESTMENT,
		"total_area_m2": 1000,
		"investable_area_m2": 600,
	}
	values.update(overrides)
	return make_project(**values).insert(ignore_permissions=True)


def make_order(profile, project, meters=20, status="Draft", **overrides):
	values = {
		"doctype": "Investment Order",
		"investor_profile": profile,
		"project": project,
		"requested_meters": meters,
		"order_status": status,
	}
	values.update(overrides)
	return frappe.get_doc(values)


class TestInvestmentOrder(FrappeTestCase):
	# 1
	def test_create_draft_order(self):
		profile = make_approved_investor("a", "7000000001")
		project = make_open_project("invord-a")
		order = make_order(profile, project, meters=20).insert(ignore_permissions=True)
		self.assertTrue(frappe.db.exists("Investment Order", order.name))
		self.assertEqual(order.order_status, "Draft")
		self.assertTrue(order.created_at)
		self.assertTrue(order.idempotency_key)  # auto-generated

	# 2
	def test_copies_snapshot_fields(self):
		profile = make_approved_investor("b", "7000000002")
		project = make_open_project("invord-b")
		order = make_order(profile, project, meters=20).insert(ignore_permissions=True)
		self.assertEqual(order.user, profile.user)
		self.assertEqual(order.investor_full_name, profile.full_name)
		self.assertEqual(order.kyc_status, "Approved")
		self.assertEqual(order.project_name, project.project_name)
		self.assertEqual(order.project_status, "Open for Investment")
		self.assertEqual(order.price_per_meter, PRICE_PER_METER)
		self.assertEqual(order.minimum_investment_amount, MIN_INVESTMENT)
		self.assertEqual(order.project_investable_area_m2, 600)

	# 3
	def test_amount_calculation(self):
		profile = make_approved_investor("c", "7000000003")
		project = make_open_project("invord-c")
		order = make_order(profile, project, meters=20).insert(ignore_permissions=True)
		self.assertEqual(order.gross_amount, 20 * PRICE_PER_METER)
		self.assertEqual(order.platform_fee, 0)
		self.assertEqual(order.payable_amount, 20 * PRICE_PER_METER)

	# 4
	def test_pending_payment_requires_approved_kyc(self):
		user = make_user("invord_d@melkmetri.test")
		profile = frappe.get_doc(
			{
				"doctype": "Investor Profile",
				"user": user,
				"full_name": "pending kyc",
				"mobile": "09120000000",
				"national_id": "7000000004",
				"kyc_status": "Pending",
			}
		).insert(ignore_permissions=True)
		project = make_open_project("invord-d")
		order = make_order(profile, project, meters=20, status="Draft").insert(
			ignore_permissions=True
		)
		order.order_status = "Pending Payment"
		with self.assertRaises(frappe.exceptions.ValidationError):
			order.save(ignore_permissions=True)

	# 5
	def test_rejects_project_not_open(self):
		profile = make_approved_investor("e", "7000000005")
		project = make_project(
			project_name="Closed Proj", slug="invord-e-closed",
			project_status="Draft", is_public=0,
		).insert(ignore_permissions=True)
		with self.assertRaises(frappe.exceptions.ValidationError):
			make_order(profile, project, meters=20).insert(ignore_permissions=True)

	# 6
	def test_rejects_non_positive_meters(self):
		profile = make_approved_investor("f", "7000000006")
		project = make_open_project("invord-f")
		with self.assertRaises(frappe.exceptions.ValidationError):
			make_order(profile, project, meters=0).insert(ignore_permissions=True)

	# 7
	def test_rejects_below_minimum_investment(self):
		profile = make_approved_investor("g", "7000000007")
		project = make_open_project("invord-g")
		# 5 meters * 100000 = 500000 < min 1000000
		with self.assertRaises(frappe.exceptions.ValidationError):
			make_order(profile, project, meters=5).insert(ignore_permissions=True)

	# 8
	def test_rejects_above_capacity(self):
		profile = make_approved_investor("h", "7000000008")
		project = make_open_project("invord-h")  # investable 600
		# Reserve the whole project.
		make_order(profile, project, meters=600, status="Pending Payment").insert(
			ignore_permissions=True
		)
		# A second order has zero capacity left.
		with self.assertRaises(frappe.exceptions.ValidationError):
			make_order(profile, project, meters=10).insert(ignore_permissions=True)

	# 9
	def test_pending_payment_counts_as_reserved(self):
		profile = make_approved_investor("i", "7000000009")
		project = make_open_project("invord-i")
		make_order(profile, project, meters=50, status="Pending Payment").insert(
			ignore_permissions=True
		)
		self.assertEqual(svc.get_project_reserved_meters(project.name), 50)
		self.assertEqual(svc.get_project_available_meters(project.name), 550)

	# 10
	def test_confirmed_counts_as_confirmed(self):
		profile = make_approved_investor("j", "7000000010")
		project = make_open_project("invord-j")
		order = make_order(profile, project, meters=40, status="Pending Payment").insert(
			ignore_permissions=True
		)
		svc.mark_order_confirmed(order.name)
		self.assertEqual(svc.get_project_reserved_meters(project.name), 0)
		self.assertEqual(svc.get_project_confirmed_meters(project.name), 40)

	# 11
	def test_cancelled_and_expired_do_not_count(self):
		profile = make_approved_investor("k", "7000000011")
		project = make_open_project("invord-k")
		o1 = make_order(profile, project, meters=30, status="Pending Payment").insert(
			ignore_permissions=True
		)
		o2 = make_order(profile, project, meters=20, status="Pending Payment").insert(
			ignore_permissions=True
		)
		svc.cancel_investment_order(o1.name)
		o2.reload()
		o2.order_status = "Expired"
		o2.save(ignore_permissions=True)
		self.assertEqual(svc.get_project_reserved_meters(project.name), 0)
		self.assertEqual(svc.get_project_confirmed_meters(project.name), 0)
		self.assertEqual(svc.get_project_available_meters(project.name), 600)

	# 12
	def test_investor_cannot_access_other_order(self):
		profile1 = make_approved_investor("l1", "7000000012")
		project = make_open_project("invord-l")
		order = make_order(profile1, project, meters=20).insert(ignore_permissions=True)

		other = make_user("invord_l2@melkmetri.test")
		if "Investor" not in frappe.get_roles(other):
			u = frappe.get_doc("User", other)
			u.add_roles("Investor")
		frappe.set_user(other)
		try:
			self.assertFalse(
				frappe.has_permission("Investment Order", doc=order.name, ptype="read")
			)
		finally:
			frappe.set_user("Administrator")

	# 13
	def test_idempotency_key_safely_handled(self):
		profile = make_approved_investor("m", "7000000013")
		project = make_open_project("invord-m")
		first = svc.create_investment_order(profile.user, project.name, 20, idempotency_key="IDEMP-M")
		second = svc.create_investment_order(profile.user, project.name, 20, idempotency_key="IDEMP-M")
		self.assertEqual(first.name, second.name)
		count = frappe.db.count("Investment Order", {"idempotency_key": "IDEMP-M"})
		self.assertEqual(count, 1)

	# 14
	def test_mark_order_confirmed_no_side_effects(self):
		profile = make_approved_investor("n", "7000000014")
		project = make_open_project("invord-n")
		order = make_order(profile, project, meters=20, status="Pending Payment").insert(
			ignore_permissions=True
		)
		confirmed = svc.mark_order_confirmed(order.name)
		self.assertEqual(confirmed.order_status, "Confirmed")
		self.assertTrue(confirmed.confirmed_at)
		# Confirming the order must NOT itself create any ownership/ledger rows
		# (that is the Payment batch's job, via ownership_service, later).
		self.assertEqual(
			frappe.db.count("Ownership Lot", {"source_investment_order": order.name}), 0
		)
		self.assertEqual(
			frappe.db.count("Ownership Ledger", {"source_name": order.name}), 0
		)
		# Confirming the order directly creates no Payment Transaction either.
		self.assertEqual(
			frappe.db.count("Payment Transaction", {"investment_order": order.name}), 0
		)
