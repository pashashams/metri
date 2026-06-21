# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""Pure (Frappe-free) OTP security primitives.

This module deliberately depends only on the Python standard library so the
security-critical logic — Iranian mobile normalisation, CSPRNG code generation
and keyed (HMAC) hashing — can be reasoned about and unit-tested in isolation.
No raw OTP code is ever persisted: only the HMAC-SHA256 digest produced here is
stored, and verification is constant-time.
"""

import hashlib
import hmac
import re
import secrets

# Persian (۰-۹) and Arabic-Indic (٠-٩) digit code points → ASCII "0"-"9".
_DIGIT_MAP = {ord("۰") + i: str(i) for i in range(10)}
_DIGIT_MAP.update({ord("٠") + i: str(i) for i in range(10)})

_SEPARATORS = re.compile(r"[\s\-().]")
_IRAN_MOBILE = re.compile(r"^09\d{9}$")


def _to_ascii_digits(value: str) -> str:
	"""Fold Persian/Arabic digits to ASCII so downstream regexes are simple."""
	return value.translate(_DIGIT_MAP)


def normalize_phone(raw) -> str | None:
	"""Normalise an Iranian mobile number to the canonical ``09xxxxxxxxx`` form.

	Accepts ``09xxxxxxxxx``, ``+989xxxxxxxxx``, ``989xxxxxxxxx``, ``9xxxxxxxxx``,
	``00989xxxxxxxxx`` (with/without spaces, dashes, parentheses and
	Persian/Arabic digits). Returns ``None`` for anything that is not a valid
	Iranian mobile number.
	"""
	if raw is None:
		return None

	s = _to_ascii_digits(str(raw)).strip()
	s = _SEPARATORS.sub("", s)
	if not s:
		return None

	if s.startswith("+"):
		s = s[1:]
	if s.startswith("00"):
		s = s[2:]
	if s.startswith("98"):
		rest = s[2:]
		if rest.startswith("0"):  # +98 0912... (country code + trunk zero)
			rest = rest[1:]
		s = rest
	if len(s) == 10 and s.startswith("9"):
		s = "0" + s

	return s if _IRAN_MOBILE.match(s) else None


def is_valid_iran_mobile(raw) -> bool:
	"""True when ``raw`` normalises to a valid Iranian mobile number."""
	return normalize_phone(raw) is not None


def generate_otp_code(num_digits: int = 6) -> str:
	"""Return a cryptographically-secure, zero-padded numeric OTP.

	Uses ``secrets.randbelow`` (CSPRNG). The full ``0..10**n - 1`` range is used
	and left-padded, so codes may legitimately start with ``0``.
	"""
	if num_digits < 1:
		raise ValueError("num_digits must be >= 1")
	return str(secrets.randbelow(10**num_digits)).zfill(num_digits)


def hash_otp(code: str, phone: str, secret: str) -> str:
	"""HMAC-SHA256 of the OTP, keyed by the server pepper and bound to the phone.

	Binding the normalised phone into the message means a captured hash cannot be
	replayed against a different number. Returns a 64-char hex digest.
	"""
	if not secret:
		raise ValueError("OTP hash secret is not configured")
	canonical_phone = normalize_phone(phone) or str(phone)
	message = f"{canonical_phone}:{code}".encode("utf-8")
	return hmac.new(secret.encode("utf-8"), message, hashlib.sha256).hexdigest()


def verify_otp_hash(code: str, phone: str, secret: str, expected_hash: str | None) -> bool:
	"""Constant-time check of a candidate code against a stored hash."""
	if not expected_hash:
		return False
	candidate = hash_otp(code, phone, secret)
	return hmac.compare_digest(candidate, expected_hash)


def mask_phone(phone) -> str:
	"""Mask a phone number for safe logging, e.g. ``0912***6789``."""
	if not phone:
		return ""
	s = str(phone)
	if len(s) <= 6:
		return s[0] + "*" * (len(s) - 1) if s else ""
	return f"{s[:4]}***{s[-4:]}"
