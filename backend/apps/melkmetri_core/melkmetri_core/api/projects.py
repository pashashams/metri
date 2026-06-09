# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Project APIs (auth-aware). Public users get public-safe data; privileged
roles also get operational projects."""

import frappe

from melkmetri_core.utils.api import ApiError, api_endpoint, is_privileged, paginate
from melkmetri_core.utils.formatters import serialize_project, serialize_project_card
from melkmetri_core.utils.permissions import PUBLIC_PROJECT_STATUSES, public_project_filters

CARD_FIELDS = [
	"name", "project_name", "slug", "city", "neighborhood", "project_type",
	"project_status", "price_per_meter", "minimum_investment_amount",
	"expected_annual_return_percent", "funding_progress_percent", "cover_image",
	"is_featured", "risk_level",
]


@frappe.whitelist(allow_guest=True)
@api_endpoint
def list_projects(city=None, project_type=None, status=None, page=1, page_size=12):
	# Non-privileged callers only ever see public projects.
	if is_privileged():
		filters: dict = {}
		if status:
			filters["project_status"] = status
	else:
		filters = public_project_filters()
		if status and status in PUBLIC_PROJECT_STATUSES:
			filters["project_status"] = status
	if city:
		filters["city"] = city
	if project_type:
		filters["project_type"] = project_type

	page, page_size, start = paginate(page, page_size)
	total = frappe.db.count("Property Project", filters)
	rows = frappe.get_all(
		"Property Project", filters=filters, fields=CARD_FIELDS,
		order_by="modified desc", start=start, page_length=page_size,
	)
	return {
		"items": [serialize_project_card(r) for r in rows],
		"pagination": {
			"page": page, "pageSize": page_size, "total": total,
			"totalPages": (total + page_size - 1) // page_size if page_size else 1,
		},
	}


@frappe.whitelist(allow_guest=True)
@api_endpoint
def get_project_detail(project=None, slug=None):
	identifier = project or slug
	if not identifier:
		raise ApiError("BAD_REQUEST", "شناسه پروژه ارسال نشده است.", 400)
	name = frappe.db.get_value("Property Project", {"slug": identifier}, "name")
	if not name and frappe.db.exists("Property Project", identifier):
		name = identifier
	if not name:
		raise ApiError("NOT_FOUND", "پروژه موردنظر یافت نشد.", 404)

	doc = frappe.get_doc("Property Project", name)
	if not is_privileged() and not (doc.is_public and doc.project_status in PUBLIC_PROJECT_STATUSES):
		raise ApiError("NOT_FOUND", "پروژه موردنظر یافت نشد.", 404)
	return {"project": serialize_project(doc)}
