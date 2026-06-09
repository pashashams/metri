# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Project report APIs with ownership-gated visibility.

Never exposes Draft or 'Admin Only' reports to non-privileged users.
'Investors Only' (Published) reports require ownership in the project.
"""

import frappe

from melkmetri_core.utils.api import ApiError, api_endpoint, is_privileged, require_auth
from melkmetri_core.utils.formatters import serialize_report
from melkmetri_core.utils.permissions import LIVE_LOT_STATUSES, user_owns_meters_in_project

REPORT_FIELDS = ["name", "report_title", "report_type", "report_period", "project", "summary", "file", "published_at", "status", "visibility"]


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


def _serialize(rows):
	return [serialize_report(frappe._dict(r), file_url=r.get("file")) for r in rows]


@frappe.whitelist()
@api_endpoint
def list_project_reports(project=None):
	if not project:
		raise ApiError("BAD_REQUEST", "شناسه پروژه ارسال نشده است.", 400)
	profile = _current_profile_optional()
	if is_privileged():
		rows = frappe.get_all("Project Report", filters={"project": project}, fields=REPORT_FIELDS, order_by="published_at desc")
		return {"items": _serialize(rows)}

	visibilities = ["Public"]
	if user_owns_meters_in_project(profile, project):
		visibilities.append("Investors Only")
	rows = frappe.get_all(
		"Project Report",
		filters={"project": project, "status": "Published", "visibility": ["in", visibilities]},
		fields=REPORT_FIELDS,
		order_by="published_at desc",
	)
	return {"items": _serialize(rows)}


@frappe.whitelist()
@api_endpoint
def list_user_reports():
	profile = _current_profile_optional()
	if not profile:
		return {"items": []}
	if is_privileged():
		rows = frappe.get_all("Project Report", fields=REPORT_FIELDS, order_by="published_at desc")
		return {"items": _serialize(rows)}

	projects = _owned_projects(profile)
	if not projects:
		return {"items": []}
	rows = frappe.get_all(
		"Project Report",
		filters={"project": ["in", projects], "status": "Published", "visibility": ["in", ["Public", "Investors Only"]]},
		fields=REPORT_FIELDS,
		order_by="published_at desc",
	)
	return {"items": _serialize(rows)}
