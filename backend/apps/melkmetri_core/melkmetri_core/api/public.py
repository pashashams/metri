# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Public (guest-allowed) APIs: homepage, project browsing, project detail."""

import frappe
from frappe.utils import flt

from melkmetri_core.services import secondary_market_service
from melkmetri_core.utils.api import ApiError, api_endpoint, paginate, to_float
from melkmetri_core.utils.formatters import (
	serialize_document,
	serialize_project,
	serialize_project_card,
	serialize_report,
)
from melkmetri_core.utils.permissions import PUBLIC_PROJECT_STATUSES, public_project_filters

VALUE_PROPS = [
	{"title": "سرمایه‌گذاری متری", "description": "خرید ملک به‌صورت متری و با سرمایه کم."},
	{"title": "شفافیت کامل", "description": "گزارش‌ها و اسناد پروژه به‌صورت شفاف در دسترس است."},
	{"title": "نقدشوندگی", "description": "امکان فروش متراژ خود در بازار ثانویه."},
	{"title": "درآمد اجاره", "description": "دریافت سهم اجاره به‌نسبت مالکیت."},
]

FAQ_PREVIEW = [
	{"question": "سرمایه‌گذاری متری چیست؟", "answer": "خرید بخشی از یک ملک به‌صورت مترمربع."},
	{"question": "حداقل مبلغ سرمایه‌گذاری چقدر است؟", "answer": "بسته به هر پروژه متفاوت است."},
	{"question": "چگونه درآمد کسب می‌کنم؟", "answer": "از طریق اجاره و رشد ارزش ملک."},
]


@frappe.whitelist(allow_guest=True)
@api_endpoint
def get_homepage_data():
	public_projects = frappe.get_all(
		"Property Project",
		filters=public_project_filters(),
		fields=[
			"name", "project_name", "slug", "city", "neighborhood", "project_type",
			"project_status", "price_per_meter", "minimum_investment_amount",
			"expected_annual_return_percent", "funding_progress_percent", "funded_amount",
			"cover_image", "is_featured", "risk_level",
		],
		order_by="is_featured desc, modified desc",
	)
	featured = [p for p in public_projects if p.is_featured] or public_projects

	stats = {
		"activeInvestorCount": frappe.db.count("Investor Profile", {"is_active": 1}),
		"publicProjectCount": len(public_projects),
		"totalFundedAmount": flt(sum(flt(p.funded_amount) for p in public_projects), 2),
		"averageExpectedAnnualReturn": flt(
			sum(flt(p.expected_annual_return_percent) for p in public_projects) / len(public_projects), 2
		)
		if public_projects
		else 0.0,
	}

	market_summary = {}
	try:
		market_summary = secondary_market_service.get_market_overview()
	except Exception:
		market_summary = {"open_buy_orders": 0, "open_sell_orders": 0, "total_buy_meters": 0, "total_sell_meters": 0}

	return {
		"featuredProjects": [serialize_project_card(p) for p in featured[:6]],
		"stats": stats,
		"valueProps": VALUE_PROPS,
		"homepageFeaturedProject": serialize_project_card(featured[0]) if featured else None,
		"faqPreview": FAQ_PREVIEW,
		"marketSummary": market_summary,
	}


@frappe.whitelist(allow_guest=True)
@api_endpoint
def list_public_projects(
	city=None, neighborhood=None, project_type=None,
	min_price_per_meter=None, max_price_per_meter=None, min_expected_return=None,
	status=None, search=None, sort=None, page=1, page_size=12,
):
	filters = public_project_filters()
	if city:
		filters["city"] = city
	if neighborhood:
		filters["neighborhood"] = neighborhood
	if project_type:
		filters["project_type"] = project_type
	# Status filter must stay within the public set.
	if status and status in PUBLIC_PROJECT_STATUSES:
		filters["project_status"] = status
	if min_price_per_meter:
		filters["price_per_meter"] = [">=", to_float(min_price_per_meter)]
	if max_price_per_meter:
		# combine min/max if both provided
		if "price_per_meter" in filters:
			filters["price_per_meter"] = ["between", [to_float(min_price_per_meter), to_float(max_price_per_meter)]]
		else:
			filters["price_per_meter"] = ["<=", to_float(max_price_per_meter)]
	if min_expected_return:
		filters["expected_annual_return_percent"] = [">=", to_float(min_expected_return)]

	or_filters = None
	if search:
		or_filters = [
			["project_name", "like", f"%{search}%"],
			["city", "like", f"%{search}%"],
			["neighborhood", "like", f"%{search}%"],
		]

	sort_map = {
		"newest": "modified desc",
		"price_asc": "price_per_meter asc",
		"price_desc": "price_per_meter desc",
		"return_desc": "expected_annual_return_percent desc",
		"progress_desc": "funding_progress_percent desc",
	}
	order_by = sort_map.get(sort or "newest", "modified desc")

	page, page_size, start = paginate(page, page_size)
	total = frappe.db.count("Property Project", filters)
	fields = [
		"name", "project_name", "slug", "city", "neighborhood", "project_type",
		"project_status", "price_per_meter", "minimum_investment_amount",
		"expected_annual_return_percent", "funding_progress_percent", "cover_image",
		"is_featured", "risk_level",
	]
	rows = frappe.get_all(
		"Property Project", filters=filters, or_filters=or_filters, fields=fields,
		order_by=order_by, start=start, page_length=page_size,
	)
	return {
		"items": [serialize_project_card(r) for r in rows],
		"pagination": {
			"page": page, "pageSize": page_size, "total": total,
			"totalPages": (total + page_size - 1) // page_size if page_size else 1,
		},
	}


def _resolve_public_project(slug_or_name: str):
	name = frappe.db.get_value("Property Project", {"slug": slug_or_name}, "name")
	if not name and frappe.db.exists("Property Project", slug_or_name):
		name = slug_or_name
	if not name:
		raise ApiError("NOT_FOUND", "پروژه موردنظر یافت نشد.", 404)
	project = frappe.get_doc("Property Project", name)
	if not (project.is_public and project.project_status in PUBLIC_PROJECT_STATUSES):
		raise ApiError("NOT_FOUND", "پروژه موردنظر یافت نشد.", 404)
	return project


@frappe.whitelist(allow_guest=True)
@api_endpoint
def get_public_project_detail(slug=None, project=None):
	identifier = slug or project
	if not identifier:
		raise ApiError("BAD_REQUEST", "شناسه پروژه ارسال نشده است.", 400)
	doc = _resolve_public_project(identifier)

	documents = frappe.get_all(
		"Project Document",
		filters={"project": doc.name, "visibility": "Public"},
		fields=["name", "document_title", "document_type", "project", "visibility", "file", "uploaded_at", "is_verified"],
		order_by="creation desc",
	)
	reports = frappe.get_all(
		"Project Report",
		filters={"project": doc.name, "visibility": "Public", "status": "Published"},
		fields=["name", "report_title", "report_type", "report_period", "project", "summary", "file", "published_at"],
		order_by="published_at desc",
	)
	similar = frappe.get_all(
		"Property Project",
		filters=public_project_filters({"city": doc.city, "name": ["!=", doc.name]}),
		fields=[
			"name", "project_name", "slug", "city", "neighborhood", "project_type",
			"project_status", "price_per_meter", "minimum_investment_amount",
			"expected_annual_return_percent", "funding_progress_percent", "cover_image",
			"is_featured", "risk_level",
		],
		order_by="modified desc", page_length=4,
	)

	return {
		"project": serialize_project(doc),
		"documents": [serialize_document(d, file_url=d.get("file")) for d in documents],
		"reports": [serialize_report(r, file_url=r.get("file")) for r in reports],
		"similarProjects": [serialize_project_card(s) for s in similar],
	}
