# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Visibility helpers for the API layer (documents/reports/projects)."""

import frappe

from melkmetri_core.utils.api import is_privileged

PUBLIC_PROJECT_STATUSES = ("Open for Investment", "Funded", "Active", "Completed")
LIVE_LOT_STATUSES = ("Active", "Locked", "Listed For Sale")


def public_project_filters(extra: dict | None = None) -> dict:
	filters = {"is_public": 1, "project_status": ["in", list(PUBLIC_PROJECT_STATUSES)]}
	if extra:
		filters.update(extra)
	return filters


def user_owns_meters_in_project(investor_profile: str | None, project: str) -> bool:
	if not investor_profile:
		return False
	return bool(
		frappe.db.exists(
			"Ownership Lot",
			{
				"investor_profile": investor_profile,
				"project": project,
				"status": ["in", list(LIVE_LOT_STATUSES)],
				"owned_meters": [">", 0],
			},
		)
	)


def visible_document_visibilities(investor_profile: str | None, project: str, user: str | None = None) -> list[str]:
	"""Document visibilities the user may see for a project (never 'Admin Only')."""
	if is_privileged(user):
		return ["Public", "Investors Only", "Admin Only"]
	allowed = ["Public"]
	if user_owns_meters_in_project(investor_profile, project):
		allowed.append("Investors Only")
	return allowed


def can_access_document(doc, investor_profile: str | None, user: str | None = None) -> bool:
	if is_privileged(user):
		return True
	if doc.get("visibility") == "Public":
		return True
	if doc.get("visibility") == "Investors Only":
		return user_owns_meters_in_project(investor_profile, doc.get("project"))
	return False  # Admin Only -> never for non-privileged


def can_access_report(doc, investor_profile: str | None, user: str | None = None) -> bool:
	if is_privileged(user):
		return True
	if doc.get("status") != "Published":
		return False  # Draft never shown to non-privileged
	if doc.get("visibility") == "Public":
		return True
	if doc.get("visibility") == "Investors Only":
		return user_owns_meters_in_project(investor_profile, doc.get("project"))
	return False
