# Copyright (c) 2026, ملک متری and contributors
# See license.txt

"""Pure-logic unit tests for OTP security helpers.

These intentionally avoid any Frappe/DB dependency so the security-critical
normalisation, generation and hashing logic can be exercised in isolation
(and on a plain Python interpreter).
"""

import unittest

from melkmetri_core.services import otp_security as sec


class TestNormalizePhone(unittest.TestCase):
	def test_local_format_is_canonical(self):
		self.assertEqual(sec.normalize_phone("09123456789"), "09123456789")

	def test_plus_country_code(self):
		self.assertEqual(sec.normalize_phone("+989123456789"), "09123456789")

	def test_country_code_without_plus(self):
		self.assertEqual(sec.normalize_phone("989123456789"), "09123456789")

	def test_bare_ten_digits(self):
		self.assertEqual(sec.normalize_phone("9123456789"), "09123456789")

	def test_double_zero_country_code(self):
		self.assertEqual(sec.normalize_phone("00989123456789"), "09123456789")

	def test_plus_country_code_with_trunk_zero(self):
		self.assertEqual(sec.normalize_phone("+98 0912 345 6789"), "09123456789")

	def test_strips_spaces_and_dashes(self):
		self.assertEqual(sec.normalize_phone("0912-345 6789"), "09123456789")

	def test_persian_digits(self):
		self.assertEqual(sec.normalize_phone("۰۹۱۲۳۴۵۶۷۸۹"), "09123456789")

	def test_arabic_digits(self):
		self.assertEqual(sec.normalize_phone("٠٩١٢٣٤٥٦٧٨٩"), "09123456789")

	def test_rejects_non_mobile_landline(self):
		self.assertIsNone(sec.normalize_phone("02112345678"))

	def test_rejects_wrong_prefix(self):
		self.assertIsNone(sec.normalize_phone("08123456789"))

	def test_rejects_too_short(self):
		self.assertIsNone(sec.normalize_phone("0912345678"))

	def test_rejects_too_long(self):
		self.assertIsNone(sec.normalize_phone("091234567890"))

	def test_rejects_letters(self):
		self.assertIsNone(sec.normalize_phone("0912abc4567"))

	def test_rejects_empty_and_none(self):
		self.assertIsNone(sec.normalize_phone(""))
		self.assertIsNone(sec.normalize_phone(None))


class TestIsValidIranMobile(unittest.TestCase):
	def test_valid(self):
		self.assertTrue(sec.is_valid_iran_mobile("+989123456789"))
		self.assertTrue(sec.is_valid_iran_mobile("09123456789"))

	def test_invalid(self):
		self.assertFalse(sec.is_valid_iran_mobile("12345"))
		self.assertFalse(sec.is_valid_iran_mobile("02112345678"))


class TestGenerateOtpCode(unittest.TestCase):
	def test_default_is_six_digits(self):
		for _ in range(200):
			code = sec.generate_otp_code()
			self.assertEqual(len(code), 6)
			self.assertTrue(code.isdigit())

	def test_can_start_with_zero(self):
		# zero-padding must be possible (uniform 000000..999999)
		seen_leading_zero = any(sec.generate_otp_code().startswith("0") for _ in range(500))
		self.assertTrue(seen_leading_zero)

	def test_custom_length(self):
		self.assertEqual(len(sec.generate_otp_code(4)), 4)


class TestHashOtp(unittest.TestCase):
	SECRET = "test-pepper-please-change"

	def test_is_deterministic(self):
		a = sec.hash_otp("123456", "09123456789", self.SECRET)
		b = sec.hash_otp("123456", "09123456789", self.SECRET)
		self.assertEqual(a, b)

	def test_does_not_contain_raw_code(self):
		h = sec.hash_otp("123456", "09123456789", self.SECRET)
		self.assertNotIn("123456", h)
		self.assertEqual(len(h), 64)  # sha256 hexdigest

	def test_bound_to_phone(self):
		# Same code, different phone → different hash (prevents cross-phone reuse).
		a = sec.hash_otp("123456", "09123456789", self.SECRET)
		b = sec.hash_otp("123456", "09120000000", self.SECRET)
		self.assertNotEqual(a, b)

	def test_bound_to_secret(self):
		a = sec.hash_otp("123456", "09123456789", "secret-a")
		b = sec.hash_otp("123456", "09123456789", "secret-b")
		self.assertNotEqual(a, b)

	def test_verify_accepts_correct_code(self):
		h = sec.hash_otp("123456", "09123456789", self.SECRET)
		self.assertTrue(sec.verify_otp_hash("123456", "09123456789", self.SECRET, h))

	def test_verify_rejects_wrong_code(self):
		h = sec.hash_otp("123456", "09123456789", self.SECRET)
		self.assertFalse(sec.verify_otp_hash("654321", "09123456789", self.SECRET, h))

	def test_verify_rejects_empty_hash(self):
		self.assertFalse(sec.verify_otp_hash("123456", "09123456789", self.SECRET, ""))
		self.assertFalse(sec.verify_otp_hash("123456", "09123456789", self.SECRET, None))


class TestMaskPhone(unittest.TestCase):
	def test_masks_middle(self):
		masked = sec.mask_phone("09123456789")
		self.assertNotEqual(masked, "09123456789")
		self.assertTrue(masked.startswith("0912"))
		self.assertTrue(masked.endswith("89"))
		self.assertIn("*", masked)

	def test_handles_short_or_empty(self):
		self.assertEqual(sec.mask_phone(""), "")
		self.assertEqual(sec.mask_phone(None), "")


if __name__ == "__main__":
	unittest.main()
