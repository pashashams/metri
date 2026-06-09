# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.melkmetri_core.doctype.property_project.test_property_project import (
	make_project,
)


def make_investor_user(email: str) -> str:
	if not frappe.db.exists("User", email):
		user = frappe.get_doc(
			{
				"doctype": "User",
				"email": email,
				"first_name": email.split("@")[0],
				"send_welcome_email": 0,
				"roles": [{"role": "Investor"}],
			}
		)
		user.insert(ignore_permissions=True)
	return email


def make_document(project_name, slug, **overrides):
	project = make_project(project_name=project_name, slug=slug).insert(ignore_permissions=True)
	values = {
		"doctype": "Project Document",
		"project": project.name,
		"document_title": "Sample Doc",
		"document_type": "License",
		"file": "/files/sample.pdf",
		"visibility": "Admin Only",
	}
	values.update(overrides)
	return frappe.get_doc(values), project


class TestProjectDocument(FrappeTestCase):
	def test_create_document(self):
		doc, _project = make_document("Doc Proj A", "doc-proj-a")
		doc.insert(ignore_permissions=True)
		self.assertTrue(frappe.db.exists("Project Document", doc.name))

	def test_audit_fields_set(self):
		doc, _project = make_document("Doc Proj B", "doc-proj-b")
		doc.insert(ignore_permissions=True)
		self.assertEqual(doc.uploaded_by, frappe.session.user)
		self.assertTrue(doc.uploaded_at)

	def test_file_required(self):
		doc, _project = make_document("Doc Proj C", "doc-proj-c", file=None)
		with self.assertRaises(frappe.exceptions.ValidationError):
			doc.insert(ignore_permissions=True)

	def test_investor_cannot_access_admin_only(self):
		doc, _project = make_document("Doc Proj D", "doc-proj-d", visibility="Admin Only")
		doc.insert(ignore_permissions=True)
		investor = make_investor_user("doc_investor_d@melkmetri.test")
		frappe.set_user(investor)
		try:
			self.assertFalse(
				frappe.has_permission("Project Document", doc=doc.name, ptype="read")
			)
		finally:
			frappe.set_user("Administrator")

	def test_investor_can_access_public(self):
		doc, _project = make_document("Doc Proj E", "doc-proj-e", visibility="Public")
		doc.insert(ignore_permissions=True)
		investor = make_investor_user("doc_investor_e@melkmetri.test")
		frappe.set_user(investor)
		try:
			self.assertTrue(
				frappe.has_permission("Project Document", doc=doc.name, ptype="read")
			)
		finally:
			frappe.set_user("Administrator")
