# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Auth/session info. Does NOT replace Frappe's login system."""

import frappe

from melkmetri_core.utils.api import api_endpoint


@frappe.whitelist(allow_guest=True)
@api_endpoint
def me():
	user = frappe.session.user
	if user == "Guest":
		return {"isAuthenticated": False, "user": None, "roles": [], "investorProfile": None, "kycStatus": None}

	profile = frappe.db.get_value(
		"Investor Profile", {"user": user}, ["name", "full_name", "kyc_status"], as_dict=True
	)
	full_name = frappe.db.get_value("User", user, "full_name")
	return {
		"isAuthenticated": True,
		"user": user,
		"fullName": full_name,
		"roles": frappe.get_roles(user),
		"investorProfile": profile.name if profile else None,
		"kycStatus": profile.kyc_status if profile else None,
	}
