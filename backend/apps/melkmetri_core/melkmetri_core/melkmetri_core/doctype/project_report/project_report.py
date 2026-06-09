# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import now_datetime

# Roles that may see/manage every report regardless of status/visibility.
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Project Manager")


class ProjectReport(Document):
	def validate(self):
		if not self.project:
			frappe.throw(_("A project is required."))
		if not self.report_title:
			frappe.throw(_("A report title is required."))
		self.set_created_at()
		self.handle_publish_state()

	def set_created_at(self):
		if not self.created_at:
			self.created_at = now_datetime()

	def handle_publish_state(self):
		"""Stamp published_at on first publish; never auto-clear an existing stamp."""
		if self.status == "Published" and not self.published_at:
			self.published_at = now_datetime()


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def get_permission_query_conditions(user: str | None = None) -> str:
	"""Baseline: non-privileged users (Investors) only see Published + Public reports.

	NOTE: 'Investors Only' reports will be exposed to project owners once the
	Ownership ledger exists (later batch). Draft and Admin Only reports are
	never shown to non-privileged users.
	"""
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	return (
		"(`tabProject Report`.`status` = 'Published' "
		"and `tabProject Report`.`visibility` = 'Public')"
	)


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	if _is_privileged(user):
		return True
	return doc.status == "Published" and doc.visibility == "Public"
