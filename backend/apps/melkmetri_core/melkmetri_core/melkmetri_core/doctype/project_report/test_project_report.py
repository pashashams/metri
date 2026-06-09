# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.melkmetri_core.doctype.project_document.test_project_document import (
	make_investor_user,
)
from melkmetri_core.melkmetri_core.doctype.property_project.test_property_project import (
	make_project,
)


def make_report(project_name, slug, **overrides):
	project = make_project(project_name=project_name, slug=slug).insert(ignore_permissions=True)
	values = {
		"doctype": "Project Report",
		"project": project.name,
		"report_title": "Q1 Progress",
		"report_type": "Monthly Progress",
		"visibility": "Investors Only",
		"status": "Draft",
	}
	values.update(overrides)
	return frappe.get_doc(values), project


class TestProjectReport(FrappeTestCase):
	def test_create_report(self):
		report, _project = make_report("Rep Proj A", "rep-proj-a")
		report.insert(ignore_permissions=True)
		self.assertTrue(frappe.db.exists("Project Report", report.name))
		self.assertTrue(report.created_at)

	def test_publish_sets_published_at(self):
		report, _project = make_report("Rep Proj B", "rep-proj-b", status="Draft")
		report.insert(ignore_permissions=True)
		self.assertFalse(report.published_at)
		report.status = "Published"
		report.save(ignore_permissions=True)
		self.assertTrue(report.published_at)

	def test_draft_not_visible_to_investor(self):
		report, _project = make_report(
			"Rep Proj C", "rep-proj-c", status="Draft", visibility="Public"
		)
		report.insert(ignore_permissions=True)
		investor = make_investor_user("rep_investor_c@melkmetri.test")
		frappe.set_user(investor)
		try:
			self.assertFalse(
				frappe.has_permission("Project Report", doc=report.name, ptype="read")
			)
		finally:
			frappe.set_user("Administrator")

	def test_admin_only_not_visible_to_investor(self):
		report, _project = make_report(
			"Rep Proj D", "rep-proj-d", status="Published", visibility="Admin Only"
		)
		report.insert(ignore_permissions=True)
		investor = make_investor_user("rep_investor_d@melkmetri.test")
		frappe.set_user(investor)
		try:
			self.assertFalse(
				frappe.has_permission("Project Report", doc=report.name, ptype="read")
			)
		finally:
			frappe.set_user("Administrator")

	def test_published_public_visible_to_investor(self):
		report, _project = make_report(
			"Rep Proj E", "rep-proj-e", status="Published", visibility="Public"
		)
		report.insert(ignore_permissions=True)
		investor = make_investor_user("rep_investor_e@melkmetri.test")
		frappe.set_user(investor)
		try:
			self.assertTrue(
				frappe.has_permission("Project Report", doc=report.name, ptype="read")
			)
		finally:
			frappe.set_user("Administrator")
