# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""OTP / MeliPayamak configuration.

All values live in the Frappe **site config** (``frappe.conf``) so secrets never
touch the frontend bundle. In production they are wired from environment
variables by the deploy entrypoint (e.g. ``MELIPAYAMAK_API_TOKEN`` →
``melipayamak_api_token``). Parsing is kept Frappe-free so it can be unit-tested
in isolation; only :func:`get_config` reaches into ``frappe.conf``.
"""

from dataclasses import dataclass


def _to_int(value, default: int) -> int:
	try:
		return int(value)
	except (TypeError, ValueError):
		return default


def _to_bool(value, default: bool = False) -> bool:
	if value is None:
		return default
	if isinstance(value, bool):
		return value
	return str(value).strip().lower() in ("1", "true", "yes", "on")


@dataclass(frozen=True)
class MelipayamakConfig:
	enabled: bool
	api_token: str
	username: str
	password: str
	from_number: str
	pattern_code: str
	otp_var_name: str

	@property
	def has_token(self) -> bool:
		return bool(self.api_token)

	@property
	def has_userpass(self) -> bool:
		return bool(self.username and self.password)

	@property
	def has_credentials(self) -> bool:
		return self.has_token or self.has_userpass


@dataclass(frozen=True)
class OtpConfig:
	ttl_seconds: int
	resend_cooldown_seconds: int
	max_sends_per_hour: int
	max_verify_attempts: int
	dev_mode: bool
	code_length: int
	hash_secret: str
	melipayamak: MelipayamakConfig


def read_config(conf) -> OtpConfig:
	"""Build an :class:`OtpConfig` from a mapping (``frappe.conf`` or a dict)."""
	get = conf.get
	melipayamak = MelipayamakConfig(
		enabled=_to_bool(get("melipayamak_enabled"), False),
		api_token=(get("melipayamak_api_token") or "").strip(),
		username=(get("melipayamak_username") or "").strip(),
		password=(get("melipayamak_password") or ""),
		from_number=(get("melipayamak_from") or "").strip(),
		pattern_code=str(get("melipayamak_pattern_code") or "").strip(),
		otp_var_name=(get("melipayamak_otp_var_name") or "code").strip(),
	)
	return OtpConfig(
		ttl_seconds=_to_int(get("otp_ttl_seconds"), 120),
		resend_cooldown_seconds=_to_int(get("otp_resend_cooldown_seconds"), 60),
		max_sends_per_hour=_to_int(get("otp_max_sends_per_phone_per_hour"), 5),
		max_verify_attempts=_to_int(get("otp_max_verify_attempts"), 5),
		dev_mode=_to_bool(get("otp_dev_mode"), False),
		code_length=_to_int(get("otp_code_length"), 6),
		hash_secret=(get("otp_hash_secret") or ""),
		melipayamak=melipayamak,
	)


def validate_production_config(cfg: OtpConfig) -> list[str]:
	"""Return a list of human-readable misconfigurations for production.

	In dev mode nothing is required (no SMS is sent). Outside dev mode an
	``OTP_HASH_SECRET`` and a working MeliPayamak pattern setup are mandatory.
	"""
	problems: list[str] = []
	if cfg.dev_mode:
		return problems

	if not cfg.hash_secret:
		problems.append("otp_hash_secret is not set")

	if not cfg.melipayamak.enabled:
		problems.append("melipayamak_enabled is off while otp_dev_mode is off")
	else:
		if not cfg.melipayamak.has_credentials:
			problems.append(
				"MeliPayamak credentials missing (need api_token or username+password)"
			)
		if not cfg.melipayamak.pattern_code:
			problems.append("melipayamak_pattern_code is not set")
	return problems


def get_config() -> OtpConfig:
	"""Read the live configuration from ``frappe.conf`` (site config)."""
	import frappe

	return read_config(frappe.conf)
