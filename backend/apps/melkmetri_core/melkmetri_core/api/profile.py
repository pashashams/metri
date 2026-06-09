# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Investor profile APIs."""

import frappe

from melkmetri_core.utils.api import api_endpoint, get_current_investor_profile, safe_parse_json
from melkmetri_core.utils.formatters import serialize_profile

# Fields an investor may self-edit. Everything else (kyc_status, national_id,
# user) is immutable through this endpoint.
EDITABLE_FIELDS = ("mobile", "email", "bank_account_number", "iban", "risk_acceptance")


@frappe.whitelist()
@api_endpoint
def get_current_profile():
	profile = frappe.get_doc("Investor Profile", get_current_investor_profile())
	return serialize_profile(profile)


@frappe.whitelist(methods=["POST", "PUT"])
@api_endpoint
def update_current_profile(**kwargs):
	profile = frappe.get_doc("Investor Profile", get_current_investor_profile())
	payload = safe_parse_json(kwargs.get("data"), default=None) or kwargs

	updated = []
	for field in EDITABLE_FIELDS:
		if field in payload and payload.get(field) is not None:
			value = payload.get(field)
			if field == "risk_acceptance":
				value = 1 if value in (1, "1", True, "true", "True") else 0
			profile.set(field, value)
			updated.append(field)

	# national_id can only change before KYC approval (defensive — not in EDITABLE_FIELDS).
	profile.save(ignore_permissions=True)
	return {"profile": serialize_profile(profile), "updatedFields": updated}


@frappe.whitelist()
@api_endpoint
def get_kyc_status():
	profile = frappe.get_doc("Investor Profile", get_current_investor_profile())
	latest = frappe.get_all(
		"KYC Verification",
		filters={"investor_profile": profile.name},
		fields=["name", "status", "submitted_at", "reviewed_at", "rejection_reason"],
		order_by="creation desc",
		limit=1,
	)
	return {
		"kycStatus": profile.kyc_status,
		"latestVerification": latest[0] if latest else None,
	}
