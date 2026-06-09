# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.api import documents, reports
from melkmetri_core.api.api_test_helpers import as_user, give_ownership, make_investor, make_open_project


def _make_doc(project, title, visibility):
	return frappe.get_doc({
		"doctype": "Project Document", "project": project, "document_title": title,
		"document_type": "License", "file": "/files/x.pdf", "visibility": visibility,
	}).insert(ignore_permissions=True)


def _make_report(project, title, visibility, status="Published"):
	return frappe.get_doc({
		"doctype": "Project Report", "project": project, "report_title": title,
		"report_type": "Financial", "visibility": visibility, "status": status,
	}).insert(ignore_permissions=True)


class TestDocsReportsApi(FrappeTestCase):
	def test_owner_sees_investors_only_not_admin(self):
		owner = make_investor("dr_a", "9400000001")
		project = make_open_project("dr_a")
		give_ownership(owner, project, 20)
		_make_doc(project.name, "pub", "Public")
		_make_doc(project.name, "inv", "Investors Only")
		_make_doc(project.name, "admin", "Admin Only")
		with as_user(owner.user):
			res = documents.list_project_documents(project=project.name)
		titles = {d["title"] for d in res["data"]["items"]}
		self.assertEqual(titles, {"pub", "inv"})  # admin-only excluded

	def test_non_owner_cannot_see_investors_only(self):
		owner = make_investor("dr_b1", "9400000002")
		outsider = make_investor("dr_b2", "9400000003")
		project = make_open_project("dr_b")
		give_ownership(owner, project, 20)
		_make_doc(project.name, "pub", "Public")
		_make_doc(project.name, "inv", "Investors Only")
		with as_user(outsider.user):
			res = documents.list_project_documents(project=project.name)
		titles = {d["title"] for d in res["data"]["items"]}
		self.assertEqual(titles, {"pub"})  # only public for non-owner

	def test_reports_visibility(self):
		owner = make_investor("dr_c", "9400000004")
		project = make_open_project("dr_c")
		give_ownership(owner, project, 20)
		_make_report(project.name, "pub", "Public", "Published")
		_make_report(project.name, "inv", "Investors Only", "Published")
		_make_report(project.name, "draft", "Public", "Draft")
		_make_report(project.name, "admin", "Admin Only", "Published")
		with as_user(owner.user):
			res = reports.list_project_reports(project=project.name)
		titles = {r["reportTitle"] for r in res["data"]["items"]}
		self.assertEqual(titles, {"pub", "inv"})  # no draft, no admin-only
