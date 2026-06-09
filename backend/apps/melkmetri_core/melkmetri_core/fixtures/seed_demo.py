# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""DEVELOPMENT-ONLY demo seed.

Builds a realistic investor journey (users, projects, documents/reports, wallet,
investments, rent, secondary market) entirely through the existing service layer
so the same invariants apply as in production. It is **idempotent** — re-running
creates no duplicates — and refuses to run unless demo mode is enabled:

    bench --site melkmetri.localhost set-config melkmetri_demo 1

NEVER enable this on production. Passwords here are weak dev-only defaults.
"""

import frappe
from frappe.utils import now_datetime

from melkmetri_core.melkmetri_core.setup import ensure_roles
from melkmetri_core.services import (
	investment_service,
	ownership_service,
	payment_service,
	rent_service,
	secondary_market_service,
	wallet_service,
)

DEV_PASSWORD = "admin"
INVESTOR_EMAIL = "investor@melkmetri.localhost"
BUYER_EMAIL = "buyer@melkmetri.localhost"

PROJECTS = [
	{
		"slug": "ava-zaferanieh", "project_name": "پروژه آوا زعفرانیه", "city": "تهران",
		"neighborhood": "زعفرانیه", "project_status": "Open for Investment", "is_public": 1,
		"is_featured": 1, "project_type": "Residential", "developer_name": "گروه ساختمانی آوا",
		"price_per_meter": 72_500_000, "minimum_investment_amount": 50_000_000,
		"expected_annual_return_percent": 33, "total_area_m2": 1850, "investable_area_m2": 1200,
		"funding_target_amount": 87_000_000_000, "funded_amount": 55_680_000_000,
		"construction_progress_percent": 42,
		"description": "پروژه آوا زعفرانیه در یکی از بهترین مناطق شمال تهران با طراحی معماری مدرن و چشم‌انداز رو به کوه.",
	},
	{
		"slug": "aseman-pasdaran", "project_name": "پروژه آسمان پاسداران", "city": "تهران",
		"neighborhood": "پاسداران", "project_status": "Open for Investment", "is_public": 1,
		"is_featured": 1, "project_type": "Residential", "developer_name": "گروه عمران آسمان",
		"price_per_meter": 35_400_000, "minimum_investment_amount": 40_000_000,
		"expected_annual_return_percent": 31, "total_area_m2": 2400, "investable_area_m2": 1800,
		"funding_target_amount": 63_720_000_000, "funded_amount": 45_240_000_000,
		"construction_progress_percent": 68,
		"description": "پروژه آسمان پاسداران با موقعیت ممتاز و دسترسی مناسب به مراکز خرید و خدمات شهری.",
	},
	{
		"slug": "niyayesh-elahiyeh", "project_name": "پروژه نیایش الهیه", "city": "تهران",
		"neighborhood": "الهیه", "project_status": "Funded", "is_public": 1, "is_featured": 1,
		"project_type": "Residential", "developer_name": "هلدینگ نیایش",
		"price_per_meter": 32_100_000, "minimum_investment_amount": 45_000_000,
		"expected_annual_return_percent": 29, "total_area_m2": 2100, "investable_area_m2": 1500,
		"funding_target_amount": 48_150_000_000, "funded_amount": 48_150_000_000,
		"construction_progress_percent": 38,
		"description": "پروژه نیایش الهیه در قلب محله الهیه با طراحی داخلی لوکس و امکانات رفاهی کامل.",
	},
	{
		"slug": "bagh-argentin", "project_name": "پروژه باغ آرژانتین", "city": "تهران",
		"neighborhood": "آرژانتین", "project_status": "Active", "is_public": 1, "is_featured": 0,
		"project_type": "Mixed Use", "developer_name": "گروه باغ شهر",
		"price_per_meter": 29_800_000, "minimum_investment_amount": 35_000_000,
		"expected_annual_return_percent": 27, "total_area_m2": 3200, "investable_area_m2": 2200,
		"funding_target_amount": 65_560_000_000, "funded_amount": 65_560_000_000,
		"construction_progress_percent": 72,
		"description": "پروژه باغ آرژانتین با کاربری ترکیبی اداری و مسکونی در یکی از مناطق تجاری مهم تهران.",
	},
	{
		"slug": "lavasan-villas", "project_name": "پروژه ویلاهای لواسان", "city": "لواسان",
		"neighborhood": "لواسان", "project_status": "Completed", "is_public": 1, "is_featured": 0,
		"project_type": "Residential", "developer_name": "گروه طبیعت لواسان",
		"price_per_meter": 24_600_000, "minimum_investment_amount": 30_000_000,
		"expected_annual_return_percent": 26, "total_area_m2": 1500, "investable_area_m2": 1000,
		"funding_target_amount": 24_600_000_000, "funded_amount": 24_600_000_000,
		"construction_progress_percent": 100,
		"description": "مجموعه ویلایی لواسان با طبیعت بکر و آب‌وهوای مطلوب؛ پروژه‌ای تکمیل‌شده با درآمد اجاره پایدار.",
	},
	{
		"slug": "residence-farmanieh", "project_name": "پروژه رزیدنس فرمانیه", "city": "تهران",
		"neighborhood": "فرمانیه", "project_status": "Open for Investment", "is_public": 1,
		"is_featured": 1, "project_type": "Residential", "developer_name": "هلدینگ فرمانیه",
		"price_per_meter": 38_500_000, "minimum_investment_amount": 50_000_000,
		"expected_annual_return_percent": 34, "total_area_m2": 2600, "investable_area_m2": 1900,
		"funding_target_amount": 73_150_000_000, "funded_amount": 13_167_000_000,
		"construction_progress_percent": 18,
		"description": "رزیدنس فرمانیه جدیدترین پروژه ملک متری با بالاترین بازده پیش‌بینی‌شده.",
	},
	{
		"slug": "private-test", "project_name": "پروژه تست خصوصی", "city": "تهران",
		"neighborhood": "ولنجک", "project_status": "Draft", "is_public": 0, "is_featured": 0,
		"project_type": "Residential", "developer_name": "داخلی",
		"price_per_meter": 30_000_000, "minimum_investment_amount": 30_000_000,
		"expected_annual_return_percent": 20, "total_area_m2": 1000, "investable_area_m2": 600,
		"funding_target_amount": 18_000_000_000, "funded_amount": 0, "construction_progress_percent": 0,
		"description": "پروژه آزمایشی خصوصی — نباید به‌صورت عمومی نمایش داده شود.",
	},
]


# --------------------------------------------------------------------------- #
#  Guard
# --------------------------------------------------------------------------- #

def _ensure_demo_enabled() -> None:
	flag = frappe.conf.get("melkmetri_demo")
	if str(flag) not in ("1", "True", "true"):
		frappe.throw(
			"Demo seed is disabled. Enable it with:\n"
			"  bench --site <site> set-config melkmetri_demo 1"
		)


# --------------------------------------------------------------------------- #
#  Users / investor profiles
# --------------------------------------------------------------------------- #

def _ensure_user(email: str, full_name: str, roles: list[str]) -> str:
	from frappe.utils.password import update_password

	if not frappe.db.exists("User", email):
		user = frappe.get_doc(
			{
				"doctype": "User",
				"email": email,
				"first_name": full_name,
				"send_welcome_email": 0,
				"enabled": 1,
				"roles": [{"role": r} for r in roles],
			}
		)
		user.flags.ignore_password_policy = True
		user.insert(ignore_permissions=True)
	else:
		user = frappe.get_doc("User", email)
		changed = False
		for r in roles:
			if not any(row.role == r for row in user.roles):
				user.append("roles", {"role": r})
				changed = True
		if changed:
			user.flags.ignore_password_policy = True
			user.save(ignore_permissions=True)
	# Always (re)set the dev password so the demo login is predictable.
	update_password(email, DEV_PASSWORD)
	return email


def _ensure_investor(email: str, full_name: str, national_id: str, mobile: str) -> str:
	profile = frappe.db.get_value("Investor Profile", {"user": email}, "name")
	if not profile:
		doc = frappe.get_doc(
			{
				"doctype": "Investor Profile",
				"user": email,
				"full_name": full_name,
				"mobile": mobile,
				"national_id": national_id,
				"email": email,
				"investor_type": "Individual",
				"kyc_status": "Approved",
				"risk_acceptance": 1,
				"is_active": 1,
				"bank_account_number": "1234567890",
				"iban": "IR120000000000000000000000",
			}
		).insert(ignore_permissions=True)
		profile = doc.name
	# Ensure a KYC Verification record exists (Approved).
	if not frappe.db.exists("KYC Verification", {"investor_profile": profile}):
		kyc = frappe.get_doc(
			{"doctype": "KYC Verification", "investor_profile": profile, "status": "Approved"}
		)
		kyc.insert(ignore_permissions=True)
	# Keep profile KYC approved (in case it drifted).
	frappe.db.set_value("Investor Profile", profile, "kyc_status", "Approved")
	return profile


# --------------------------------------------------------------------------- #
#  Projects / documents / reports
# --------------------------------------------------------------------------- #

def _ensure_projects() -> dict:
	slug_to_name = {}
	for data in PROJECTS:
		existing = frappe.db.get_value("Property Project", {"slug": data["slug"]}, "name")
		if existing:
			slug_to_name[data["slug"]] = existing
			continue
		doc = frappe.get_doc({"doctype": "Property Project", **data}).insert(ignore_permissions=True)
		slug_to_name[data["slug"]] = doc.name
	return slug_to_name


def _ensure_document(project: str, title: str, dtype: str, visibility: str) -> None:
	if frappe.db.exists("Project Document", {"project": project, "document_title": title}):
		return
	frappe.get_doc(
		{
			"doctype": "Project Document",
			"project": project,
			"document_title": title,
			"document_type": dtype,
			"file": "/files/demo-document.pdf",
			"visibility": visibility,
			"is_verified": 1,
		}
	).insert(ignore_permissions=True)


def _ensure_report(project: str, title: str, rtype: str, visibility: str, status: str) -> None:
	if frappe.db.exists("Project Report", {"project": project, "report_title": title}):
		return
	frappe.get_doc(
		{
			"doctype": "Project Report",
			"project": project,
			"report_title": title,
			"report_type": rtype,
			"report_period": "1403-02",
			"summary": "خلاصه گزارش نمونه برای محیط توسعه.",
			"visibility": visibility,
			"status": status,
		}
	).insert(ignore_permissions=True)


def _ensure_docs_and_reports(slug_to_name: dict) -> None:
	for slug in ("ava-zaferanieh", "aseman-pasdaran", "niyayesh-elahiyeh"):
		project = slug_to_name[slug]
		_ensure_document(project, "مجوز ساخت", "Permit", "Public")
		_ensure_document(project, "گزارش مالی اولیه", "Financial", "Investors Only")
		_ensure_document(project, "قرارداد مشارکت", "Contract", "Investors Only")
		_ensure_document(project, "سند مالکیت", "Ownership", "Admin Only")
		_ensure_document(project, "گزارش پیشرفت", "Progress", "Public")

		_ensure_report(project, "گزارش پیشرفت ماهانه", "Monthly Progress", "Public", "Published")
		_ensure_report(project, "گزارش مالی پروژه", "Financial", "Investors Only", "Published")
		_ensure_report(project, "گزارش ساخت", "Construction", "Public", "Draft")
		_ensure_report(project, "گزارش اجاره", "Rent", "Admin Only", "Published")


# --------------------------------------------------------------------------- #
#  Wallet / investments / rent / market
# --------------------------------------------------------------------------- #

def _seed_investment(user: str, project: str, slug: str, meters: float):
	order = investment_service.create_investment_order(
		user, project, meters, idempotency_key=f"seed-investment::{slug}"
	)
	if order.order_status == "Confirmed":
		return order  # already fully seeded
	if order.order_status == "Draft":
		order.order_status = "Pending Payment"
		order.save(ignore_permissions=True)
	payment = payment_service.create_investment_payment_transaction(
		user, order.name, idempotency_key=f"seed-payment::{slug}"
	)
	if payment.status != "Confirmed":
		payment_service.confirm_payment_transaction(payment.name)
	return frappe.get_doc("Investment Order", order.name)


def _seed_rent(project: str):
	dist = rent_service.create_rent_distribution(
		project, "1403-02", 100_000_000, distribution_type="Rent",
		idempotency_key=f"seed-rent::{project}::1403-02",
	)
	if dist.status == "Draft":
		rent_service.approve_rent_distribution(dist.name)
	if dist.status != "Posted":
		rent_service.post_rent_distribution(dist.name)
	return frappe.get_doc("Rent Distribution", dist.name)


def _seed_secondary_market(seller_profile: str, buyer_user: str, project: str, meters: float, price: float):
	lot = frappe.db.get_value(
		"Ownership Lot",
		{"investor_profile": seller_profile, "project": project, "status": ["in", ["Active", "Listed For Sale"]]},
		"name",
	)
	if not lot:
		return None

	seller_user = frappe.db.get_value("Investor Profile", seller_profile, "user")
	sell_order = secondary_market_service.create_market_order(
		seller_user, project, "Sell", meters, price,
		ownership_lot=lot, idempotency_key=f"seed-sell::{project}",
	)
	buy_order = secondary_market_service.create_market_order(
		buyer_user, project, "Buy", meters, price, idempotency_key=f"seed-buy::{project}",
	)
	trade = secondary_market_service.execute_trade(
		buy_order.name, sell_order.name, idempotency_key=f"seed-trade::{project}",
	)
	return trade


# --------------------------------------------------------------------------- #
#  Entry point
# --------------------------------------------------------------------------- #

def seed() -> dict:
	"""Idempotently build the demo dataset. Returns a summary dict."""
	_ensure_demo_enabled()
	ensure_roles()

	# 1) Investor + buyer
	_ensure_user(INVESTOR_EMAIL, "علی محمدی", ["Investor"])
	investor_profile = _ensure_investor(INVESTOR_EMAIL, "علی محمدی", "1234567891", "09120000001")
	_ensure_user(BUYER_EMAIL, "سارا رضایی", ["Investor"])
	buyer_profile = _ensure_investor(BUYER_EMAIL, "سارا رضایی", "1234567892", "09120000002")

	# Optional operational users
	_ensure_user("project.manager@melkmetri.localhost", "مدیر پروژه", ["Project Manager"])
	_ensure_user("finance@melkmetri.localhost", "مدیر مالی", ["Finance Manager"])

	# 2) Projects + docs/reports
	slugs = _ensure_projects()
	_ensure_docs_and_reports(slugs)

	# 3) Wallets
	wallet_service.credit_wallet(
		investor_profile, 5_000_000_000, source_type="Topup",
		source_doctype="Demo Seed", source_name="seed-demo-wallet",
		idempotency_key="seed-wallet-topup::investor",
	)
	wallet_service.credit_wallet(
		buyer_profile, 2_000_000_000, source_type="Topup",
		source_doctype="Demo Seed", source_name="seed-demo-wallet-buyer",
		idempotency_key="seed-wallet-topup::buyer",
	)

	# 4) Investments (only into Open-for-Investment projects, per business rules)
	_seed_investment(INVESTOR_EMAIL, slugs["aseman-pasdaran"], "aseman-pasdaran", 50)
	_seed_investment(INVESTOR_EMAIL, slugs["residence-farmanieh"], "residence-farmanieh", 30)

	# 5) Rent on an owned project
	_seed_rent(slugs["aseman-pasdaran"])

	# 6) Secondary market: investor sells 5m of aseman to the buyer
	_seed_secondary_market(investor_profile, BUYER_EMAIL, slugs["aseman-pasdaran"], 5, 37_900_000)

	frappe.db.commit()

	return {
		"investor": INVESTOR_EMAIL,
		"buyer": BUYER_EMAIL,
		"investor_profile": investor_profile,
		"projects": list(slugs.values()),
		"wallet_balance": wallet_service.get_wallet_balance(investor_profile),
		"owned_meters": ownership_service.get_user_ownership_summary(investor_profile)["total_owned_meters"],
	}
