# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import flt, now_datetime

# Roles that may see/manage every wallet ledger entry (row-level bypass).
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Finance Manager")

_EPSILON = 1e-9


class WalletLedger(Document):
	def before_insert(self):
		# Always populate a unique idempotency key (honour unique constraint +
		# avoid the MariaDB "Duplicate entry ''" pitfall for keyless entries).
		if not self.idempotency_key:
			self.idempotency_key = frappe.generate_hash(length=24)

	def validate(self):
		self.copy_investor_snapshot()
		self.validate_amount()
		self.set_balance_effect()
		self.check_balance_guard()
		if not self.posting_date:
			self.posting_date = now_datetime()

	def on_update(self):
		# Immutable: any save after the initial insert is rejected.
		if self.get_doc_before_save() is not None:
			frappe.throw(
				_("Wallet Ledger entries are immutable and cannot be edited."),
				title=_("Immutable Ledger"),
			)

	def on_trash(self):
		frappe.throw(
			_("Wallet Ledger entries are immutable and cannot be deleted."),
			title=_("Immutable Ledger"),
		)

	# --- helpers -------------------------------------------------------

	def copy_investor_snapshot(self):
		if not self.investor_profile:
			frappe.throw(_("An investor profile is required."))
		profile = frappe.db.get_value(
			"Investor Profile", self.investor_profile, ["user", "full_name"], as_dict=True
		)
		if profile:
			self.user = profile.user
			self.investor_full_name = profile.full_name

	def validate_amount(self):
		if flt(self.amount) <= 0:
			frappe.throw(_("Amount must be greater than 0."))

	def set_balance_effect(self):
		# Credit increases balance; Debit decreases it.
		self.balance_effect = flt(self.amount) if self.entry_type == "Credit" else -flt(self.amount)

	def check_balance_guard(self):
		"""A Debit may not drive the wallet negative, unless a privileged
		reversal/adjustment service explicitly allows it via a flag."""
		if self.entry_type != "Debit" or self.flags.get("ignore_balance_check"):
			return
		from melkmetri_core.services import wallet_service

		balance = wallet_service.get_wallet_balance(self.investor_profile)
		if flt(self.amount) > balance + _EPSILON:
			frappe.throw(
				_("Insufficient wallet balance for this debit (balance: {0}).").format(balance),
				title=_("Insufficient Balance"),
			)


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def get_permission_query_conditions(user: str | None = None) -> str:
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	return "(`tabWallet Ledger`.`user` = {user})".format(user=frappe.db.escape(user))


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	if _is_privileged(user):
		return True
	return doc.user == user
