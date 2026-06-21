# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""SMS provider interface and factory.

A single :class:`SmsProvider` abstraction sits in front of MeliPayamak so the
OTP service never knows about transport details or credentials. In dev mode the
:class:`NullSmsProvider` logs a masked line (and, for local debugging, the code)
and never contacts an external service.
"""

import logging

from melkmetri_core.services.otp_security import mask_phone

logger = logging.getLogger("melkmetri_core.otp")


class SmsConfigError(Exception):
	"""Raised when the SMS provider cannot be used due to misconfiguration."""


class SmsResult:
	"""Outcome of a send attempt — safe to persist (no credentials inside)."""

	def __init__(self, success: bool, provider: str, message_id: str | None = None, error: str | None = None):
		self.success = success
		self.provider = provider
		self.message_id = message_id
		self.error = error

	def as_dict(self) -> dict:
		return {
			"success": self.success,
			"provider": self.provider,
			"message_id": self.message_id,
			"error": self.error,
		}


class SmsProvider:
	name = "base"

	def send_otp(self, phone: str, code: str) -> SmsResult:  # pragma: no cover - interface
		raise NotImplementedError


class NullSmsProvider(SmsProvider):
	"""Dev-mode provider: never sends. Logs the code only when explicitly asked."""

	name = "dev-null"

	def __init__(self, log_code: bool = False):
		self.log_code = log_code

	def send_otp(self, phone: str, code: str) -> SmsResult:
		if self.log_code:
			logger.warning("[OTP dev-mode] %s code=%s (SMS NOT sent)", mask_phone(phone), code)
		else:
			logger.info("[OTP dev-mode] %s (SMS NOT sent)", mask_phone(phone))
		return SmsResult(True, self.name, message_id="dev-mode")


def get_provider(cfg) -> SmsProvider:
	"""Select a provider from an :class:`~melkmetri_core.services.otp_config.OtpConfig`."""
	if cfg.dev_mode:
		return NullSmsProvider(log_code=True)
	if not cfg.melipayamak.enabled:
		raise SmsConfigError("MeliPayamak is disabled while OTP dev mode is off")

	from melkmetri_core.services.melipayamak_provider import MelipayamakProvider

	return MelipayamakProvider(cfg.melipayamak)
