# Copyright (c) 2026, ملک متری and contributors
# See license.txt

"""Frappe-free unit tests for OTP config parsing and the SMS provider layer.

The MeliPayamak request building/response parsing is pure so the external API
contract can be verified without making real network calls.
"""

import unittest

from melkmetri_core.services import melipayamak_provider as mp_mod
from melkmetri_core.services import otp_config as cfg_mod
from melkmetri_core.services import sms_provider as prov_mod


class TestReadConfig(unittest.TestCase):
	def test_defaults_when_empty(self):
		cfg = cfg_mod.read_config({})
		self.assertEqual(cfg.ttl_seconds, 120)
		self.assertEqual(cfg.resend_cooldown_seconds, 60)
		self.assertEqual(cfg.max_sends_per_hour, 5)
		self.assertEqual(cfg.max_verify_attempts, 5)
		self.assertEqual(cfg.code_length, 6)
		self.assertFalse(cfg.dev_mode)
		self.assertEqual(cfg.hash_secret, "")
		self.assertFalse(cfg.melipayamak.enabled)
		self.assertEqual(cfg.melipayamak.otp_var_name, "code")

	def test_parses_values_and_coerces_types(self):
		cfg = cfg_mod.read_config(
			{
				"otp_ttl_seconds": "90",
				"otp_dev_mode": "1",
				"otp_max_verify_attempts": 3,
				"otp_hash_secret": "pepper",
				"melipayamak_enabled": "1",
				"melipayamak_api_token": "tok-123",
				"melipayamak_pattern_code": "55555",
			}
		)
		self.assertEqual(cfg.ttl_seconds, 90)
		self.assertTrue(cfg.dev_mode)
		self.assertEqual(cfg.max_verify_attempts, 3)
		self.assertEqual(cfg.hash_secret, "pepper")
		self.assertTrue(cfg.melipayamak.enabled)
		self.assertTrue(cfg.melipayamak.has_token)
		self.assertFalse(cfg.melipayamak.has_userpass)


class TestValidateProductionConfig(unittest.TestCase):
	def test_dev_mode_requires_nothing(self):
		cfg = cfg_mod.read_config({"otp_dev_mode": "1"})
		self.assertEqual(cfg_mod.validate_production_config(cfg), [])

	def test_production_flags_missing_secret_and_provider(self):
		cfg = cfg_mod.read_config({"otp_dev_mode": "0"})
		problems = cfg_mod.validate_production_config(cfg)
		self.assertTrue(any("hash_secret" in p for p in problems))
		self.assertTrue(any("enabled" in p for p in problems))

	def test_production_flags_missing_pattern_and_creds(self):
		cfg = cfg_mod.read_config(
			{"otp_dev_mode": "0", "otp_hash_secret": "p", "melipayamak_enabled": "1"}
		)
		problems = cfg_mod.validate_production_config(cfg)
		self.assertTrue(any("credential" in p.lower() for p in problems))
		self.assertTrue(any("pattern" in p.lower() for p in problems))

	def test_production_ok_with_token_and_pattern(self):
		cfg = cfg_mod.read_config(
			{
				"otp_dev_mode": "0",
				"otp_hash_secret": "p",
				"melipayamak_enabled": "1",
				"melipayamak_api_token": "tok",
				"melipayamak_pattern_code": "999",
			}
		)
		self.assertEqual(cfg_mod.validate_production_config(cfg), [])


class TestGetProvider(unittest.TestCase):
	def test_dev_mode_returns_null_provider(self):
		cfg = cfg_mod.read_config({"otp_dev_mode": "1"})
		provider = prov_mod.get_provider(cfg)
		self.assertIsInstance(provider, prov_mod.NullSmsProvider)
		result = provider.send_otp("09123456789", "123456")
		self.assertTrue(result.success)
		self.assertEqual(result.message_id, "dev-mode")

	def test_disabled_without_dev_mode_raises(self):
		cfg = cfg_mod.read_config({"otp_dev_mode": "0"})
		with self.assertRaises(prov_mod.SmsConfigError):
			prov_mod.get_provider(cfg)

	def test_enabled_returns_melipayamak(self):
		cfg = cfg_mod.read_config(
			{
				"otp_dev_mode": "0",
				"melipayamak_enabled": "1",
				"melipayamak_api_token": "tok",
				"melipayamak_pattern_code": "999",
			}
		)
		provider = prov_mod.get_provider(cfg)
		self.assertIsInstance(provider, mp_mod.MelipayamakProvider)


class TestBuildSendRequest(unittest.TestCase):
	def _mp(self, **over):
		base = {
			"otp_dev_mode": "0",
			"melipayamak_enabled": "1",
			"melipayamak_pattern_code": "12345",
		}
		base.update(over)
		return cfg_mod.read_config(base).melipayamak

	def test_token_mode_builds_shared_json(self):
		req = mp_mod.build_send_request(self._mp(melipayamak_api_token="tok-9"), "09123456789", "445566")
		self.assertEqual(req.mode, "token")
		self.assertIn("console.melipayamak.com/api/send/shared/tok-9", req.url)
		self.assertEqual(req.json, {"bodyId": 12345, "to": "09123456789", "args": ["445566"]})
		self.assertIsNone(req.data)

	def test_userpass_mode_builds_baseservicenumber_form(self):
		req = mp_mod.build_send_request(
			self._mp(melipayamak_username="u", melipayamak_password="p"),
			"09123456789",
			"445566",
		)
		self.assertEqual(req.mode, "userpass")
		self.assertIn("rest.payamak-panel.com/api/SendSMS/BaseServiceNumber", req.url)
		self.assertEqual(req.data["username"], "u")
		self.assertEqual(req.data["password"], "p")
		self.assertEqual(req.data["text"], "445566")
		self.assertEqual(req.data["to"], "09123456789")
		self.assertEqual(req.data["bodyId"], "12345")

	def test_token_preferred_when_both_present(self):
		req = mp_mod.build_send_request(
			self._mp(melipayamak_api_token="tok", melipayamak_username="u", melipayamak_password="p"),
			"09123456789",
			"445566",
		)
		self.assertEqual(req.mode, "token")

	def test_raises_when_no_credentials(self):
		with self.assertRaises(prov_mod.SmsConfigError):
			mp_mod.build_send_request(self._mp(), "09123456789", "445566")


class TestParseResponse(unittest.TestCase):
	def test_token_success(self):
		res = mp_mod.parse_response("token", 200, {"recId": 123456789, "status": "ارسال موفق بود"})
		self.assertTrue(res.success)
		self.assertEqual(res.message_id, "123456789")

	def test_token_failure(self):
		res = mp_mod.parse_response("token", 200, {"recId": 0, "status": "اعتبار کافی نیست"})
		self.assertFalse(res.success)

	def test_userpass_success(self):
		res = mp_mod.parse_response("userpass", 200, {"Value": "987654", "RetStatus": 1, "StrRetStatus": "Ok"})
		self.assertTrue(res.success)
		self.assertEqual(res.message_id, "987654")

	def test_userpass_failure(self):
		res = mp_mod.parse_response("userpass", 200, {"Value": "0", "RetStatus": 2, "StrRetStatus": "Failed"})
		self.assertFalse(res.success)

	def test_handles_missing_body(self):
		self.assertFalse(mp_mod.parse_response("token", 500, None).success)
		self.assertFalse(mp_mod.parse_response("userpass", 500, None).success)


if __name__ == "__main__":
	unittest.main()
