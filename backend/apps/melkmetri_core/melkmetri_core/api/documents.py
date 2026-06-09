# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Project document APIs with ownership-gated visibility.

Never exposes 'Admin Only' to non-privileged users. 'Investors Only' is exposed
only to investors who own meters in that project; otherwise only 'Public'.
"""

import frappe

from melkmetri_core.utils.api import ApiError, api_endpoint, is_privileged, require_auth
from melkmetri_core.utils.formatters import serialize_document
from melkmetri_core.utils.permissions import (
	LIVE_LOT_STATUSES,
	visible_document_visibilities,
)

DOC_FIELDS = ["name", "document_title", "document_type", "project", "visibility", "file", "uploaded_at", "is_verified"]


def _current_profile_optional() -> str | None:
	user = require_auth()
	return frappe.db.get_value("Investor Profile", {"user": user}, "name")


def _owned_projects(investor_profile: str) -> list[str]:
	rows = frappe.get_all(
		"Ownership Lot",
		filters={"investor_profile": investor_profile, "status": ["in", list(LIVE_LOT_STATUSES)], "owned_meters": [">", 0]},
		fields=["project"],
		distinct=True,
	)
	return [r.project for r in rows]


@frappe.whitelist()
@api_endpoint
def list_project_documents(project=None):
	if not project:
		raise ApiError("BAD_REQUEST", "شناسه پروژه ارسال نشده است.", 400)
	profile = _current_profile_optional()
	allowed = visible_document_visibilities(profile, project)
	rows = frappe.get_all(
		"Project Document",
		filters={"project": project, "visibility": ["in", allowed]},
		fields=DOC_FIELDS,
		order_by="creation desc",
	)
	return {"items": [serialize_document(frappe._dict(r), file_url=r.get("file")) for r in rows]}


@frappe.whitelist()
@api_endpoint
def list_user_documents():
	profile = _current_profile_optional()
	if not profile:
		return {"items": []}
	if is_privileged():
		rows = frappe.get_all("Project Document", fields=DOC_FIELDS, order_by="creation desc")
		return {"items": [serialize_document(frappe._dict(r), file_url=r.get("file")) for r in rows]}

	projects = _owned_projects(profile)
	if not projects:
		return {"items": []}
	rows = frappe.get_all(
		"Project Document",
		filters={"project": ["in", projects], "visibility": ["in", ["Public", "Investors Only"]]},
		fields=DOC_FIELDS,
		order_by="creation desc",
	)
	return {"items": [serialize_document(frappe._dict(r), file_url=r.get("file")) for r in rows]}
