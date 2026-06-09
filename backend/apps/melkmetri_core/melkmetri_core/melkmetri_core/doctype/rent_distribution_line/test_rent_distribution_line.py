# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.melkmetri_core.doctype.rent_distribution.test_rent_distribution import (
	make_owned_project,
)
from melkmetri_core.services import rent_service


def _grant_investor_role(user: str):
	if "Investor" not in frappe.get_roles(user):
		frappe.get_doc("User", user).add_roles("Investor")


class TestRentDistributionLine(FrappeTestCase):
	def _line_for(self, dist_name, profile_name):
		return frappe.get_all(
			"Rent Distribution Line",
			filters={"rent_distribution": dist_name, "investor_profile": profile_name},
			pluck="name",
		)[0]

	# 16
	def test_investor_reads_own_line(self):
		project, profiles = make_owned_project("ln_a", [("x", "8400000001", 20)])
		dist = rent_service.create_rent_distribution(project.name, "1403-01", 200000)
		line = self._line_for(dist.name, profiles[0].name)
		_grant_investor_role(profiles[0].user)
		frappe.set_user(profiles[0].user)
		try:
			self.assertTrue(
				frappe.has_permission("Rent Distribution Line", doc=line, ptype="read")
			)
		finally:
			frappe.set_user("Administrator")

	# 17
	def test_investor_cannot_read_other_line(self):
		project, profiles = make_owned_project(
			"ln_b", [("x", "8400000002", 20), ("y", "8400000003", 30)]
		)
		dist = rent_service.create_rent_distribution(project.name, "1403-01", 500000)
		other_line = self._line_for(dist.name, profiles[1].name)
		_grant_investor_role(profiles[0].user)
		frappe.set_user(profiles[0].user)
		try:
			self.assertFalse(
				frappe.has_permission("Rent Distribution Line", doc=other_line, ptype="read")
			)
		finally:
			frappe.set_user("Administrator")
