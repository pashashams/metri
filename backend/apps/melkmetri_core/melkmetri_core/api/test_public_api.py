# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.api import public
from melkmetri_core.api.api_test_helpers import make_open_project, make_investor, give_ownership


class TestPublicApi(FrappeTestCase):
	def test_homepage_data_ok(self):
		make_open_project("pub_home", is_public=1)
		res = public.get_homepage_data()
		self.assertTrue(res["ok"])
		self.assertIn("stats", res["data"])
		self.assertIn("featuredProjects", res["data"])

	def test_list_public_projects_excludes_private(self):
		pub = make_open_project("pub_list_a", is_public=1)
		make_open_project("pub_list_b", is_public=0, status="Draft")  # private/draft
		res = public.list_public_projects(page_size=100)
		self.assertTrue(res["ok"])
		names = {item["name"] for item in res["data"]["items"]}
		self.assertIn(pub.name, names)
		# the private/draft one must not appear
		draft = frappe.db.get_value("Property Project", {"slug": "pub-list-b"}, "name")
		self.assertNotIn(draft, names)

	def test_project_detail_public_docs_and_reports_only(self):
		project = make_open_project("pub_detail", is_public=1)
		# documents: one Public, one Admin Only
		for vis in ("Public", "Admin Only"):
			frappe.get_doc({
				"doctype": "Project Document", "project": project.name,
				"document_title": f"doc {vis}", "document_type": "License",
				"file": "/files/x.pdf", "visibility": vis,
			}).insert(ignore_permissions=True)
		# reports: published+public, draft+public, published+admin
		frappe.get_doc({"doctype": "Project Report", "project": project.name, "report_title": "pub", "report_type": "Financial", "visibility": "Public", "status": "Published"}).insert(ignore_permissions=True)
		frappe.get_doc({"doctype": "Project Report", "project": project.name, "report_title": "draft", "report_type": "Financial", "visibility": "Public", "status": "Draft"}).insert(ignore_permissions=True)
		frappe.get_doc({"doctype": "Project Report", "project": project.name, "report_title": "admin", "report_type": "Financial", "visibility": "Admin Only", "status": "Published"}).insert(ignore_permissions=True)

		res = public.get_public_project_detail(slug=project.slug)
		self.assertTrue(res["ok"])
		doc_titles = {d["title"] for d in res["data"]["documents"]}
		self.assertEqual(doc_titles, {"doc Public"})
		report_titles = {r["reportTitle"] for r in res["data"]["reports"]}
		self.assertEqual(report_titles, {"pub"})
