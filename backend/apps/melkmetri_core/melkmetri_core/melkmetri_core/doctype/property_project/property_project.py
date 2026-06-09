# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

import re

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import flt, now_datetime

# Roles that may see/manage every project (not just public ones).
PRIVILEGED_ROLES = ("System Manager", "Platform Admin", "Project Manager")
# Project statuses an Investor is allowed to see (only when also public).
INVESTOR_VISIBLE_STATUSES = (
	"Open for Investment",
	"Funded",
	"Active",
	"Completed",
)


def make_slug(text: str) -> str:
	"""Build a URL-safe slug. Keeps unicode word chars (incl. Persian) and hyphens."""
	text = (text or "").strip().lower()
	text = re.sub(r"[\s_]+", "-", text)
	text = re.sub(r"[^\w\-]+", "", text, flags=re.UNICODE)
	text = re.sub(r"-{2,}", "-", text).strip("-")
	return text


class PropertyProject(Document):
	def validate(self):
		self.set_slug()
		self.validate_areas()
		self.validate_financials()
		self.compute_funding_progress()
		self.validate_progress_bounds()
		self.validate_open_for_investment()
		self.set_created_at()

	def after_insert(self):
		# project_code mirrors the generated name (PRJ-#####) once it exists.
		if not self.project_code:
			self.db_set("project_code", self.name)

	# --- helpers -------------------------------------------------------

	def set_slug(self):
		if not self.slug:
			self.slug = make_slug(self.project_name)
		else:
			self.slug = make_slug(self.slug)

		if not self.slug:
			frappe.throw(
				_("Could not derive a URL-safe slug; please provide one explicitly."),
				title=_("Invalid Slug"),
			)
		if not re.fullmatch(r"[\w\-]+", self.slug, flags=re.UNICODE):
			frappe.throw(_("Slug must be URL-safe (letters, digits and hyphens only)."))

	def validate_areas(self):
		if flt(self.total_area_m2) <= 0:
			frappe.throw(_("Total area (متراژ کل) must be greater than 0."))
		if flt(self.investable_area_m2) <= 0:
			frappe.throw(_("Investable area (متراژ قابل سرمایه‌گذاری) must be greater than 0."))
		if flt(self.investable_area_m2) > flt(self.total_area_m2):
			frappe.throw(_("Investable area cannot exceed the total area."))

	def validate_financials(self):
		if flt(self.price_per_meter) <= 0:
			frappe.throw(_("Price per meter (قیمت هر متر) must be greater than 0."))
		if flt(self.minimum_investment_amount) <= 0:
			frappe.throw(_("Minimum investment amount must be greater than 0."))
		if flt(self.funding_target_amount) <= 0:
			frappe.throw(_("Funding target amount must be greater than 0."))

	def compute_funding_progress(self):
		"""Derived display value — never trusted as a financial source of truth."""
		target = flt(self.funding_target_amount)
		funded = flt(self.funded_amount)
		percent = (funded / target * 100.0) if target > 0 else 0.0
		# Clamp into the valid 0..100 range.
		self.funding_progress_percent = max(0.0, min(100.0, flt(percent, 2)))

	def validate_progress_bounds(self):
		if not (0 <= flt(self.construction_progress_percent) <= 100):
			frappe.throw(_("Construction progress percent must be between 0 and 100."))
		if not (0 <= flt(self.funding_progress_percent) <= 100):
			frappe.throw(_("Funding progress percent must be between 0 and 100."))

	def validate_open_for_investment(self):
		if self.project_status != "Open for Investment":
			return
		missing = []
		if not self.is_public:
			missing.append(_("is public"))
		if flt(self.price_per_meter) <= 0:
			missing.append(_("price per meter"))
		if flt(self.funding_target_amount) <= 0:
			missing.append(_("funding target amount"))
		if flt(self.investable_area_m2) <= 0:
			missing.append(_("investable area"))
		if missing:
			frappe.throw(
				_("A project cannot be 'Open for Investment' until it has: {0}.").format(
					", ".join(missing)
				),
				title=_("Project Not Ready"),
			)

	def set_created_at(self):
		if not self.created_at:
			self.created_at = now_datetime()


def _is_privileged(user: str) -> bool:
	return any(role in PRIVILEGED_ROLES for role in frappe.get_roles(user))


def get_permission_query_conditions(user: str | None = None) -> str:
	"""Investors (and other non-privileged users) only see public, listable projects."""
	user = user or frappe.session.user
	if _is_privileged(user):
		return ""
	statuses = ", ".join(frappe.db.escape(s) for s in INVESTOR_VISIBLE_STATUSES)
	return (
		"(`tabProperty Project`.`is_public` = 1 "
		"and `tabProperty Project`.`project_status` in ({statuses}))"
	).format(statuses=statuses)


def has_permission(doc, ptype: str | None = None, user: str | None = None) -> bool:
	user = user or frappe.session.user
	if _is_privileged(user):
		return True
	return bool(doc.is_public) and doc.project_status in INVESTOR_VISIBLE_STATUSES
