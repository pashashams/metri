# Copyright (c) 2026, ملک متری and contributors
# Shared helpers for API tests (not a test module itself).

import frappe

from melkmetri_core.melkmetri_core.doctype.investor_profile.test_investor_profile import make_user
from melkmetri_core.melkmetri_core.doctype.property_project.test_property_project import make_project
from melkmetri_core.services import investment_service, ownership_service, payment_service, wallet_service


def make_investor(key: str, national_id: str, kyc_status: str = "Approved", grant_role: bool = True):
	user = make_user(f"api_{key}@melkmetri.test")
	profile = frappe.get_doc(
		{
			"doctype": "Investor Profile",
			"user": user,
			"full_name": f"api {key}",
			"mobile": "09120000000",
			"national_id": national_id,
			"kyc_status": kyc_status,
		}
	).insert(ignore_permissions=True)
	if grant_role and "Investor" not in frappe.get_roles(user):
		frappe.get_doc("User", user).add_roles("Investor")
	return profile


def make_open_project(suffix: str, is_public: int = 1, status: str = "Open for Investment", **overrides):
	values = {
		"project_name": f"API Project {suffix}",
		"slug": f"api-{suffix}",
		"project_status": status,
		"is_public": is_public,
		"price_per_meter": 100000,
		"minimum_investment_amount": 1000000,
		"total_area_m2": 1000,
		"investable_area_m2": 600,
	}
	values.update(overrides)
	return make_project(**values).insert(ignore_permissions=True)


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


def topup(profile, amount):
	return wallet_service.credit_wallet(profile.name, amount, source_type="Topup")


class as_user:
	"""Context manager to run a block as a given user, restoring Administrator."""

	def __init__(self, user):
		self.user = user

	def __enter__(self):
		frappe.set_user(self.user)
		return self

	def __exit__(self, *exc):
		frappe.set_user("Administrator")
		return False
