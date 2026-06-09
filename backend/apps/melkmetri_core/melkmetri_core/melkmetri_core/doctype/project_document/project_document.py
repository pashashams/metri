# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import now_datetime

# Roles that may see/manage every project document regardless of visibility.
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Project Manager")


class ProjectDocument(Document):
	def validate(self):
		if not self.project:
			frappe.throw(_("A project is required."))
		if not self.file:
			frappe.throw(_("A file is required."))
		self.set_audit_fields()

	def set_audit_fields(self):
		if not self.uploaded_by:
			self.uploaded_by = frappe.session.user
		if not self.uploaded_at:
			self.uploaded_at = now_datetime()


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def get_permission_query_conditions(user: str | None = None) -> str:
	"""Baseline: non-privileged users (Investors) only see Public documents.

	NOTE: 'Investors Only' visibility will be tightened to project-ownership
	once the Ownership ledger exists (later batch). For now only Public
	documents are exposed to non-privileged users — Admin Only is never shown.
	"""
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	return "(`tabProject Document`.`visibility` = 'Public')"


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	if _is_privileged(user):
		return True
	return doc.visibility == "Public"
