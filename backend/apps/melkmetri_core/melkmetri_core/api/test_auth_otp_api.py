# Copyright (c) 2026, ملک متری and contributors
# See license.txt

"""Integration tests for the phone-OTP auth endpoints.

The OTP code generator and config reader are patched so no real SMS is sent and
the (otherwise unknowable) code is deterministic. Dev mode keeps the SMS
provider as the NullSmsProvider, so nothing leaves the process.
"""

from unittest.mock import patch

import frappe
from frappe.tests.utils import FrappeTestCase
from frappe.utils import add_to_date, now_datetime

from melkmetri_core.api import auth_otp
from melkmetri_core.melkmetri_core.doctype.investor_profile.test_investor_profile import make_user
from melkmetri_core.services import otp_config, otp_security
from melkmetri_core.services.otp_config import MelipayamakConfig, OtpConfig

CODE = "123456"


def _cfg(**over) -> OtpConfig:
	base = dict(
		ttl_seconds=120,
		resend_cooldown_seconds=0,
		max_sends_per_hour=100,
		max_verify_attempts=3,
		dev_mode=True,
		code_length=6,
		hash_secret="test-pepper",
		melipayamak=MelipayamakConfig(False, "", "", "", "", "", "code"),
	)
	base.update(over)
	return OtpConfig(**base)


def _make_profile(key: str, mobile: str):
	user = make_user(f"otp_{key}@melkmetri.test")
	return frappe.get_doc(
		{
			"doctype": "Investor Profile",
			"user": user,
			"full_name": f"otp {key}",
			"mobile": mobile,
		}
	).insert(ignore_permissions=True)


class TestAuthOtpApi(FrappeTestCase):
	def setUp(self):
		cfg_patcher = patch.object(otp_config, "get_config")
		self.get_config = cfg_patcher.start()
		self.get_config.return_value = _cfg()
		self.addCleanup(cfg_patcher.stop)

		code_patcher = patch.object(otp_security, "generate_otp_code", return_value=CODE)
		code_patcher.start()
		self.addCleanup(code_patcher.stop)

		self.addCleanup(lambda: frappe.set_user("Administrator"))

	def _challenges(self, phone):
		return frappe.get_all(
			"OTP Challenge",
			filters={"normalized_phone": phone},
			fields=["name", "status", "otp_hash", "attempt_count", "provider"],
			order_by="creation desc",
		)

	# --- request -------------------------------------------------------

	def test_request_sends_and_stores_hashed_code(self):
		phone = "09120009001"
		res = auth_otp.request_otp(phone=phone)
		self.assertTrue(res["ok"], res)
		self.assertTrue(res["data"]["sent"])

		rows = self._challenges(phone)
		self.assertEqual(len(rows), 1)
		self.assertEqual(rows[0].status, "Sent")
		self.assertEqual(rows[0].provider, "dev-null")  # no real SMS in dev mode
		self.assertNotEqual(rows[0].otp_hash, CODE)  # raw code never stored
		self.assertEqual(len(rows[0].otp_hash), 64)

	def test_request_rejects_invalid_phone(self):
		res = auth_otp.request_otp(phone="12345")
		self.assertFalse(res["ok"])
		self.assertEqual(res["error"]["code"], "INVALID_PHONE")

	def test_request_normalizes_phone(self):
		res = auth_otp.request_otp(phone="+98 0912 000 9099")
		self.assertTrue(res["ok"])
		self.assertEqual(len(self._challenges("09120009099")), 1)

	# --- verify: registration + login ---------------------------------

	def test_verify_new_user_registers_once(self):
		phone = "09120009002"
		auth_otp.request_otp(phone=phone)
		res = auth_otp.verify_otp(phone=phone, code=CODE)
		frappe.set_user("Administrator")

		self.assertTrue(res["ok"], res)
		self.assertTrue(res["data"]["isAuthenticated"])
		self.assertTrue(res["data"]["isNewUser"])
		email = "09120009002@otp.metri.local"
		self.assertEqual(res["data"]["user"], email)
		self.assertTrue(frappe.db.exists("User", email))
		profiles = frappe.get_all("Investor Profile", filters={"mobile": phone}, pluck="name")
		self.assertEqual(len(profiles), 1)
		self.assertIn("Investor", frappe.get_roles(email))

	def test_verify_existing_user_logs_in_without_duplicate(self):
		phone = "09120009003"
		profile = _make_profile("exist", phone)
		auth_otp.request_otp(phone=phone)
		res = auth_otp.verify_otp(phone=phone, code=CODE)
		frappe.set_user("Administrator")

		self.assertTrue(res["ok"], res)
		self.assertFalse(res["data"]["isNewUser"])
		self.assertEqual(res["data"]["user"], profile.user)
		profiles = frappe.get_all("Investor Profile", filters={"mobile": phone}, pluck="name")
		self.assertEqual(len(profiles), 1)

	def test_verify_accepts_normalized_variant(self):
		phone = "09120009004"
		auth_otp.request_otp(phone=phone)
		res = auth_otp.verify_otp(phone="+98912 000 9004", code=CODE)
		frappe.set_user("Administrator")
		self.assertTrue(res["ok"], res)

	def test_relogin_does_not_create_duplicate_user(self):
		phone = "09120009005"
		auth_otp.request_otp(phone=phone)
		auth_otp.verify_otp(phone=phone, code=CODE)
		frappe.set_user("Administrator")

		auth_otp.request_otp(phone=phone)
		res = auth_otp.verify_otp(phone=phone, code=CODE)
		frappe.set_user("Administrator")

		self.assertFalse(res["data"]["isNewUser"])
		self.assertEqual(len(frappe.get_all("Investor Profile", filters={"mobile": phone})), 1)
		self.assertEqual(
			len(frappe.get_all("User", filters={"name": "09120009005@otp.metri.local"})), 1
		)

	# --- verify: negative paths ---------------------------------------

	def test_verify_wrong_code_is_generic_and_counts_attempt(self):
		phone = "09120009006"
		auth_otp.request_otp(phone=phone)
		res = auth_otp.verify_otp(phone=phone, code="000000")
		self.assertFalse(res["ok"])
		self.assertEqual(res["error"]["code"], "OTP_INVALID")
		self.assertEqual(self._challenges(phone)[0].attempt_count, 1)

	def test_verify_expired_rejected(self):
		phone = "09120009007"
		auth_otp.request_otp(phone=phone)
		name = self._challenges(phone)[0].name
		frappe.db.set_value(
			"OTP Challenge", name, "expires_at", add_to_date(now_datetime(), seconds=-1)
		)
		res = auth_otp.verify_otp(phone=phone, code=CODE)
		self.assertFalse(res["ok"])
		self.assertEqual(res["error"]["code"], "OTP_INVALID")
		self.assertEqual(frappe.db.get_value("OTP Challenge", name, "status"), "Expired")

	def test_max_verify_attempts_locks_challenge(self):
		self.get_config.return_value = _cfg(max_verify_attempts=2)
		phone = "09120009008"
		auth_otp.request_otp(phone=phone)
		self.assertFalse(auth_otp.verify_otp(phone=phone, code="000000")["ok"])
		self.assertFalse(auth_otp.verify_otp(phone=phone, code="000000")["ok"])
		# Challenge is now Failed; even the correct code is rejected.
		res = auth_otp.verify_otp(phone=phone, code=CODE)
		self.assertFalse(res["ok"])
		self.assertEqual(frappe.db.get_value("OTP Challenge", self._challenges(phone)[0].name, "status"), "Failed")

	def test_resend_cooldown_blocks_immediate_resend(self):
		self.get_config.return_value = _cfg(resend_cooldown_seconds=60)
		phone = "09120009009"
		self.assertTrue(auth_otp.request_otp(phone=phone)["ok"])
		res = auth_otp.request_otp(phone=phone)
		self.assertFalse(res["ok"])
		self.assertEqual(res["error"]["code"], "OTP_COOLDOWN")

	def test_hourly_cap_rate_limits(self):
		self.get_config.return_value = _cfg(max_sends_per_hour=2, resend_cooldown_seconds=0)
		phone = "09120009011"
		self.assertTrue(auth_otp.request_otp(phone=phone)["ok"])
		self.assertTrue(auth_otp.request_otp(phone=phone)["ok"])
		res = auth_otp.request_otp(phone=phone)
		self.assertFalse(res["ok"])
		self.assertEqual(res["error"]["code"], "OTP_RATE_LIMITED")
