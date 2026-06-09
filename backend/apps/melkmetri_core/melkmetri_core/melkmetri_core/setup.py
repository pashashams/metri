# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Idempotent backend setup helpers for the melkmetri_core app.

This ensures the custom Roles required by the backend batches exist. It is
wired to the ``before_migrate`` hook so the roles are guaranteed to exist
*before* the DocType permission rows that reference them are synced.
"""

import frappe

# Custom roles introduced across the backend batches.
# "System Manager" is a Frappe built-in and is intentionally not listed here.
#   Batch 1 (Investor Profile / KYC Verification): Investor, Compliance Officer, Platform Admin
#   Batch 2 (Property Project / Project Document / Project Report): Project Manager
#   Batch 4 (Wallet Ledger / Ownership Lot / Ownership Ledger): Finance Manager
CUSTOM_ROLES = (
	"Investor",
	"Compliance Officer",
	"Platform Admin",
	"Project Manager",
	"Finance Manager",
)


def ensure_roles() -> None:
	"""Create the custom roles if they do not already exist."""
	for role_name in CUSTOM_ROLES:
		if not frappe.db.exists("Role", role_name):
			frappe.get_doc(
				{
					"doctype": "Role",
					"role_name": role_name,
					"desk_access": 1,
				}
			).insert(ignore_permissions=True)
	frappe.db.commit()


def before_migrate() -> None:
	"""``before_migrate`` hook entry point."""
	ensure_roles()
