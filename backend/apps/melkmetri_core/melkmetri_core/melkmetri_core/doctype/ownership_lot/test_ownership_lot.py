# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.melkmetri_core.doctype.investor_profile.test_investor_profile import make_user
from melkmetri_core.melkmetri_core.doctype.property_project.test_property_project import make_project
from melkmetri_core.services import investment_service, ownership_service

PRICE_PER_METER = 100000
MIN_INVESTMENT = 1000000


def make_investor(suffix: str, national_id: str):
	user = make_user(f"own_{suffix}@melkmetri.test")
	return frappe.get_doc(
		{
			"doctype": "Investor Profile",
			"user": user,
			"full_name": f"owner {suffix}",
			"mobile": "09120000000",
			"national_id": national_id,
			"kyc_status": "Approved",
		}
	).insert(ignore_permissions=True)


def make_open_project(suffix: str):
	return make_project(
		project_name=f"Own Project {suffix}",
		slug=f"own-{suffix}",
		project_status="Open for Investment",
		is_public=1,
		price_per_meter=PRICE_PER_METER,
		minimum_investment_amount=MIN_INVESTMENT,
		total_area_m2=1000,
		investable_area_m2=600,
	).insert(ignore_permissions=True)


def make_confirmed_order(suffix: str, national_id: str, meters=20):
	profile = make_investor(suffix, national_id)
	project = make_open_project(suffix)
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
	order.reload()
	return profile, project, order


class TestOwnershipLot(FrappeTestCase):
	# 1
	def test_create_ownership_lot(self):
		profile = make_investor("lot_a", "8100000001")
		project = make_open_project("lot_a")
		lot = ownership_service.create_ownership_lot(
			profile.name, project.name, owned_meters=20, acquisition_price_per_meter=PRICE_PER_METER
		)
		self.assertTrue(frappe.db.exists("Ownership Lot", lot.name))
		self.assertEqual(lot.status, "Active")
		self.assertTrue(lot.acquired_at)

	# 2
	def test_lot_derived_fields(self):
		profile = make_investor("lot_b", "8100000002")
		project = make_open_project("lot_b")
		lot = ownership_service.create_ownership_lot(
			profile.name, project.name, owned_meters=20, acquisition_price_per_meter=PRICE_PER_METER
		)
		self.assertEqual(lot.available_meters, 20)
		self.assertEqual(lot.total_acquisition_amount, 20 * PRICE_PER_METER)

	# 9
	def test_lock_prevents_over_available(self):
		profile = make_investor("lot_c", "8100000003")
		project = make_open_project("lot_c")
		ownership_service.create_ownership_lot(
			profile.name, project.name, owned_meters=20, acquisition_price_per_meter=PRICE_PER_METER
		)
		# Locking 30 of 20 available must fail.
		with self.assertRaises(frappe.exceptions.ValidationError):
			ownership_service.lock_meters_for_sale(profile.name, project.name, 30)
		# Locking 5 is fine; available drops to 15.
		ownership_service.lock_meters_for_sale(profile.name, project.name, 5)
		self.assertEqual(ownership_service.get_project_owned_meters(profile.name, project.name), 20)

	# 10
	def test_investor_cannot_access_other_lot(self):
		profile = make_investor("lot_d", "8100000004")
		project = make_open_project("lot_d")
		lot = ownership_service.create_ownership_lot(
			profile.name, project.name, owned_meters=20, acquisition_price_per_meter=PRICE_PER_METER
		)
		other = make_user("own_lot_other@melkmetri.test")
		u = frappe.get_doc("User", other)
		if "Investor" not in frappe.get_roles(other):
			u.add_roles("Investor")
		frappe.set_user(other)
		try:
			self.assertFalse(frappe.has_permission("Ownership Lot", doc=lot.name, ptype="read"))
		finally:
			frappe.set_user("Administrator")
