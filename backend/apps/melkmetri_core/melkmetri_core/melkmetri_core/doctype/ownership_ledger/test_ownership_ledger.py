# Copyright (c) 2026, ملک متری and contributors
# See license.txt

import frappe
from frappe.tests.utils import FrappeTestCase

from melkmetri_core.melkmetri_core.doctype.ownership_lot.test_ownership_lot import (
	PRICE_PER_METER,
	make_confirmed_order,
	make_investor,
	make_open_project,
)
from melkmetri_core.services import ownership_service


class TestOwnershipLedger(FrappeTestCase):
	# 3
	def test_create_buy_entry(self):
		profile = make_investor("led_a", "8200000001")
		project = make_open_project("led_a")
		entry = ownership_service.create_ownership_ledger_entry(
			profile.name, project.name, "Buy", 20, price_per_meter=PRICE_PER_METER
		)
		self.assertTrue(frappe.db.exists("Ownership Ledger", entry.name))
		# amount derived from price * |meters_delta|
		self.assertEqual(entry.amount, 20 * PRICE_PER_METER)

	# 4
	def test_entry_cannot_be_edited(self):
		profile = make_investor("led_b", "8200000002")
		project = make_open_project("led_b")
		entry = ownership_service.create_ownership_ledger_entry(
			profile.name, project.name, "Buy", 20, price_per_meter=PRICE_PER_METER
		)
		entry.meters_delta = 99
		with self.assertRaises(frappe.exceptions.ValidationError):
			entry.save(ignore_permissions=True)

	# 5
	def test_entry_cannot_be_deleted(self):
		profile = make_investor("led_c", "8200000003")
		project = make_open_project("led_c")
		entry = ownership_service.create_ownership_ledger_entry(
			profile.name, project.name, "Buy", 20, price_per_meter=PRICE_PER_METER
		)
		with self.assertRaises(frappe.exceptions.ValidationError):
			frappe.delete_doc("Ownership Ledger", entry.name)

	# 6
	def test_ownership_from_order_requires_confirmed(self):
		profile = make_investor("led_d", "8200000004")
		project = make_open_project("led_d")
		draft = frappe.get_doc(
			{
				"doctype": "Investment Order",
				"investor_profile": profile.name,
				"project": project.name,
				"requested_meters": 20,
				"order_status": "Draft",
			}
		).insert(ignore_permissions=True)
		with self.assertRaises(frappe.exceptions.ValidationError):
			ownership_service.create_ownership_from_investment_order(draft.name)

	# 7
	def test_ownership_from_order_creates_lot_and_ledger(self):
		_profile, _project, order = make_confirmed_order("led_e", "8200000005", meters=20)
		lot = ownership_service.create_ownership_from_investment_order(order.name)
		self.assertEqual(lot.owned_meters, 20)
		self.assertEqual(lot.source_investment_order, order.name)
		lots = frappe.get_all("Ownership Lot", filters={"source_investment_order": order.name})
		self.assertEqual(len(lots), 1)
		buys = frappe.get_all(
			"Ownership Ledger",
			filters={"source_name": order.name, "movement_type": "Buy"},
		)
		self.assertEqual(len(buys), 1)

	# 8
	def test_ownership_from_order_idempotent(self):
		_profile, _project, order = make_confirmed_order("led_f", "8200000006", meters=20)
		first = ownership_service.create_ownership_from_investment_order(order.name)
		second = ownership_service.create_ownership_from_investment_order(order.name)
		self.assertEqual(first.name, second.name)
		lots = frappe.get_all("Ownership Lot", filters={"source_investment_order": order.name})
		self.assertEqual(len(lots), 1)
		buys = frappe.get_all(
			"Ownership Ledger",
			filters={"source_name": order.name, "movement_type": "Buy"},
		)
		self.assertEqual(len(buys), 1)
