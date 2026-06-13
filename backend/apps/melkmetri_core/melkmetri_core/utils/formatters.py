# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Frontend-friendly serializers (camelCase) for API payloads.

These never expose raw internal/audit fields beyond what each view needs.
"""

import frappe
from frappe.utils import flt

from melkmetri_core.utils.api import safe_parse_json


def _to_data(doc) -> dict:
	"""Return a plain dict for either a Frappe Document or a get_all row.

	NOTE: ``frappe._dict`` is a dict subclass whose ``__getattr__`` returns None
	for missing keys, so ``hasattr(row, "as_dict")`` is misleadingly True. Check
	``isinstance(..., dict)`` instead.
	"""
	if isinstance(doc, dict):
		return doc
	return doc.as_dict()


def serialize_money(value) -> float:
	return flt(value, 2)


def serialize_percent(value) -> float:
	return flt(value, 2)


def serialize_doc(doc, fields: list[str]) -> dict:
	"""Generic snake_case projection of selected fields (used sparingly)."""
	data = _to_data(doc)
	return {field: data.get(field) for field in fields}


def serialize_project(doc) -> dict:
	data = _to_data(doc)
	get = data.get
	return {
		"name": get("name"),
		"projectName": get("project_name"),
		"slug": get("slug"),
		"city": get("city"),
		"neighborhood": get("neighborhood"),
		"locationTitle": get("location_title"),
		"projectType": get("project_type"),
		"projectStatus": get("project_status"),
		"description": get("description"),
		"developerName": get("developer_name"),
		"totalAreaM2": flt(get("total_area_m2")),
		"investableAreaM2": flt(get("investable_area_m2")),
		"pricePerMeter": serialize_money(get("price_per_meter")),
		"minimumInvestmentAmount": serialize_money(get("minimum_investment_amount")),
		"expectedAnnualReturnPercent": serialize_percent(get("expected_annual_return_percent")),
		"fundingTargetAmount": serialize_money(get("funding_target_amount")),
		"fundedAmount": serialize_money(get("funded_amount")),
		"fundingProgressPercent": serialize_percent(get("funding_progress_percent")),
		"constructionProgressPercent": serialize_percent(get("construction_progress_percent")),
		"startDate": get("start_date"),
		"estimatedCompletionDate": get("estimated_completion_date"),
		"coverImage": get("cover_image"),
		"gallery": safe_parse_json(get("gallery_json"), default=[]),
		"isFeatured": bool(get("is_featured")),
		"isPublic": bool(get("is_public")),
		"riskLevel": get("risk_level"),
	}


def serialize_project_card(doc) -> dict:
	"""Lighter projection for list/grid views."""
	data = _to_data(doc)
	get = data.get
	return {
		"name": get("name"),
		"projectName": get("project_name"),
		"slug": get("slug"),
		"city": get("city"),
		"neighborhood": get("neighborhood"),
		"projectType": get("project_type"),
		"projectStatus": get("project_status"),
		"pricePerMeter": serialize_money(get("price_per_meter")),
		"minimumInvestmentAmount": serialize_money(get("minimum_investment_amount")),
		"expectedAnnualReturnPercent": serialize_percent(get("expected_annual_return_percent")),
		"fundingProgressPercent": serialize_percent(get("funding_progress_percent")),
		"coverImage": get("cover_image"),
		"isFeatured": bool(get("is_featured")),
		"riskLevel": get("risk_level"),
	}


def serialize_wallet_entry(entry) -> dict:
	get = entry.get
	return {
		"name": get("name"),
		"entryType": get("entry_type"),
		"sourceType": get("source_type"),
		"amount": serialize_money(get("amount")),
		"balanceEffect": serialize_money(get("balance_effect")),
		"description": get("description"),
		"postingDate": get("posting_date"),
	}


def serialize_investment_order(doc) -> dict:
	data = _to_data(doc)
	get = data.get
	return {
		"name": get("name"),
		"project": get("project"),
		"projectName": get("project_name"),
		"orderStatus": get("order_status"),
		"requestedMeters": flt(get("requested_meters")),
		"pricePerMeter": serialize_money(get("price_per_meter")),
		"grossAmount": serialize_money(get("gross_amount")),
		"platformFee": serialize_money(get("platform_fee")),
		"payableAmount": serialize_money(get("payable_amount")),
		"createdAt": get("created_at"),
		"confirmedAt": get("confirmed_at"),
		"cancelledAt": get("cancelled_at"),
	}


def serialize_payment(doc) -> dict:
	data = _to_data(doc)
	get = data.get
	return {
		"name": get("name"),
		"transactionType": get("transaction_type"),
		"investmentOrder": get("investment_order"),
		"amount": serialize_money(get("amount")),
		"status": get("status"),
		"paymentMethod": get("payment_method"),
		"walletLedgerEntry": get("wallet_ledger_entry"),
		"ownershipLot": get("ownership_lot"),
		"ownershipLedgerEntry": get("ownership_ledger_entry"),
		"confirmedAt": get("confirmed_at"),
	}


def serialize_ownership_lot(doc) -> dict:
	data = _to_data(doc)
	get = data.get
	return {
		"name": get("name"),
		"project": get("project"),
		"projectName": get("project_name"),
		"ownedMeters": flt(get("owned_meters")),
		"lockedMeters": flt(get("locked_meters")),
		"availableMeters": flt(get("available_meters")),
		"acquisitionPricePerMeter": serialize_money(get("acquisition_price_per_meter")),
		"totalAcquisitionAmount": serialize_money(get("total_acquisition_amount")),
		"status": get("status"),
		"acquiredAt": get("acquired_at"),
	}


def serialize_document(doc, file_url=None) -> dict:
	get = doc.get
	return {
		"name": get("name"),
		"title": get("document_title"),
		"type": get("document_type"),
		"project": get("project"),
		"visibility": get("visibility"),
		"file": file_url,
		"uploadedAt": get("uploaded_at"),
		"isVerified": bool(get("is_verified")),
	}


def serialize_report(doc, file_url=None) -> dict:
	get = doc.get
	return {
		"name": get("name"),
		"reportTitle": get("report_title"),
		"reportType": get("report_type"),
		"reportPeriod": get("report_period"),
		"project": get("project"),
		"summary": get("summary"),
		"file": file_url,
		"publishedAt": get("published_at"),
	}


def serialize_market_order(doc) -> dict:
	data = _to_data(doc)
	get = data.get
	return {
		"name": get("name"),
		"project": get("project"),
		"projectName": get("project_name"),
		"orderType": get("order_type"),
		"status": get("status"),
		"meters": flt(get("meters")),
		"remainingMeters": flt(get("remaining_meters")),
		"limitPricePerMeter": serialize_money(get("limit_price_per_meter")),
		"totalOrderAmount": serialize_money(get("total_order_amount")),
		"ownershipLot": get("ownership_lot"),
		"createdAt": get("created_at"),
	}


def serialize_trade(doc) -> dict:
	data = _to_data(doc)
	get = data.get
	return {
		"name": get("name"),
		"project": get("project"),
		"projectName": get("project_name"),
		"buyOrder": get("buy_order"),
		"sellOrder": get("sell_order"),
		"meters": flt(get("meters")),
		"pricePerMeter": serialize_money(get("price_per_meter")),
		"totalAmount": serialize_money(get("total_amount")),
		"status": get("status"),
		"executedAt": get("executed_at"),
	}


def serialize_profile(doc) -> dict:
	data = _to_data(doc)
	get = data.get
	return {
		"name": get("name"),
		"user": get("user"),
		"fullName": get("full_name"),
		"mobile": get("mobile"),
		"email": get("email"),
		"nationalId": get("national_id"),
		"birthDate": get("birth_date"),
		"investorType": get("investor_type"),
		"kycStatus": get("kyc_status"),
		"riskAcceptance": bool(get("risk_acceptance")),
		"isActive": bool(get("is_active")),
		"bankAccountNumber": get("bank_account_number"),
		"iban": get("iban"),
	}
