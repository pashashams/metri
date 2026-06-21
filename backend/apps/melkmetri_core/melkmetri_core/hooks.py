app_name = "melkmetri_core"
app_title = "ملک متری Core"
app_publisher = "ملک متری"
app_description = "هسته بک‌اند پلتفرم سرمایه‌گذاری متری در املاک «ملک متری»"
app_email = "info@melkmetri.com"
app_license = "mit"

# Apps
# ------------------
# required_apps = []

# Each item in the list will be shown as an app in the apps page
# add_to_apps_screen = []

# Includes in <head>
# ------------------
# app_include_css = "/assets/melkmetri_core/css/melkmetri_core.css"
# app_include_js = "/assets/melkmetri_core/js/melkmetri_core.js"

# include js, css files in header of web template
# web_include_css = "/assets/melkmetri_core/css/melkmetri_core.css"
# web_include_js = "/assets/melkmetri_core/js/melkmetri_core.js"

# Installation
# ------------
# before_install = "melkmetri_core.install.before_install"
# after_install = "melkmetri_core.install.after_install"

# Migration
# ---------
# Ensure the Batch 1 custom roles exist *before* DocType permissions that
# reference them are synced during `bench migrate`.
before_migrate = "melkmetri_core.melkmetri_core.setup.before_migrate"

# Uninstallation
# ------------
# before_uninstall = "melkmetri_core.uninstall.before_uninstall"
# after_uninstall = "melkmetri_core.uninstall.after_uninstall"

# Document Events
# ---------------
# Hook on document methods and events. Wired up alongside the ledger DocTypes
# in the next backend phase (e.g. immutability guards on Wallet/Ownership Ledger).
# doc_events = {
#     "*": {
#         "on_update": "method",
#         "on_cancel": "method",
#         "on_trash": "method",
#     }
# }

# Scheduled Tasks
# ---------------
# Close out long-stale OTP challenges (Verified/Failed rows are kept for audit).
scheduler_events = {
	"daily": [
		"melkmetri_core.services.otp_service.cleanup_expired",
	],
}

# Testing
# -------
# before_tests = "melkmetri_core.install.before_tests"

# Overriding Methods
# ------------------------------
# override_whitelisted_methods = {}

# Fixtures
# --------
# Roles, Workflows and Workflow States are exported as fixtures in a later phase.
# fixtures = []

# Permissions
# -----------
# Row-level scoping: an Investor may only see their own Investor Profile and
# KYC Verification records; privileged roles (System Manager / Platform Admin /
# Compliance Officer) see everything.
permission_query_conditions = {
	"Investor Profile": "melkmetri_core.melkmetri_core.doctype.investor_profile.investor_profile.get_permission_query_conditions",
	"KYC Verification": "melkmetri_core.melkmetri_core.doctype.kyc_verification.kyc_verification.get_permission_query_conditions",
	"Property Project": "melkmetri_core.melkmetri_core.doctype.property_project.property_project.get_permission_query_conditions",
	"Project Document": "melkmetri_core.melkmetri_core.doctype.project_document.project_document.get_permission_query_conditions",
	"Project Report": "melkmetri_core.melkmetri_core.doctype.project_report.project_report.get_permission_query_conditions",
	"Investment Order": "melkmetri_core.melkmetri_core.doctype.investment_order.investment_order.get_permission_query_conditions",
	"Wallet Ledger": "melkmetri_core.melkmetri_core.doctype.wallet_ledger.wallet_ledger.get_permission_query_conditions",
	"Ownership Lot": "melkmetri_core.melkmetri_core.doctype.ownership_lot.ownership_lot.get_permission_query_conditions",
	"Ownership Ledger": "melkmetri_core.melkmetri_core.doctype.ownership_ledger.ownership_ledger.get_permission_query_conditions",
	"Payment Transaction": "melkmetri_core.melkmetri_core.doctype.payment_transaction.payment_transaction.get_permission_query_conditions",
	"Rent Distribution Line": "melkmetri_core.melkmetri_core.doctype.rent_distribution_line.rent_distribution_line.get_permission_query_conditions",
	"Secondary Market Order": "melkmetri_core.melkmetri_core.doctype.secondary_market_order.secondary_market_order.get_permission_query_conditions",
	"Secondary Market Trade": "melkmetri_core.melkmetri_core.doctype.secondary_market_trade.secondary_market_trade.get_permission_query_conditions",
	"OTP Challenge": "melkmetri_core.melkmetri_core.doctype.otp_challenge.otp_challenge.get_permission_query_conditions",
}

has_permission = {
	"Investor Profile": "melkmetri_core.melkmetri_core.doctype.investor_profile.investor_profile.has_permission",
	"KYC Verification": "melkmetri_core.melkmetri_core.doctype.kyc_verification.kyc_verification.has_permission",
	"Property Project": "melkmetri_core.melkmetri_core.doctype.property_project.property_project.has_permission",
	"Project Document": "melkmetri_core.melkmetri_core.doctype.project_document.project_document.has_permission",
	"Project Report": "melkmetri_core.melkmetri_core.doctype.project_report.project_report.has_permission",
	"Investment Order": "melkmetri_core.melkmetri_core.doctype.investment_order.investment_order.has_permission",
	"Wallet Ledger": "melkmetri_core.melkmetri_core.doctype.wallet_ledger.wallet_ledger.has_permission",
	"Ownership Lot": "melkmetri_core.melkmetri_core.doctype.ownership_lot.ownership_lot.has_permission",
	"Ownership Ledger": "melkmetri_core.melkmetri_core.doctype.ownership_ledger.ownership_ledger.has_permission",
	"Payment Transaction": "melkmetri_core.melkmetri_core.doctype.payment_transaction.payment_transaction.has_permission",
	"Rent Distribution Line": "melkmetri_core.melkmetri_core.doctype.rent_distribution_line.rent_distribution_line.has_permission",
	"Secondary Market Order": "melkmetri_core.melkmetri_core.doctype.secondary_market_order.secondary_market_order.has_permission",
	"Secondary Market Trade": "melkmetri_core.melkmetri_core.doctype.secondary_market_trade.secondary_market_trade.has_permission",
	"OTP Challenge": "melkmetri_core.melkmetri_core.doctype.otp_challenge.otp_challenge.has_permission",
}
