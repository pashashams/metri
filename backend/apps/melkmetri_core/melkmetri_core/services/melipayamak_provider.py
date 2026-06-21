# Copyright (c) 2026, ملک متری and contributors
# For license information, please see license.txt

"""MeliPayamak (ملی‌پیامک) SMS provider — pattern/template (OTP) sending.

Two transport modes are supported behind one provider, selected by the
configured credentials:

* **token mode** (preferred) — the shared/pattern REST endpoint
  ``POST https://console.melipayamak.com/api/send/shared/{token}`` with JSON
  ``{"bodyId": <pattern>, "to": <phone>, "args": [<code>]}``.
* **username/password mode** — the legacy REST endpoint
  ``POST https://rest.payamak-panel.com/api/SendSMS/BaseServiceNumber`` with
  form fields ``username, password, text=<code>, to=<phone>, bodyId=<pattern>``.

Request building and response parsing are pure functions so the external API
contract is unit-testable without network access. ``requests`` is imported
lazily inside :meth:`MelipayamakProvider.send_otp`.
"""

import logging

from melkmetri_core.services.otp_security import mask_phone
from melkmetri_core.services.sms_provider import SmsConfigError, SmsProvider, SmsResult

logger = logging.getLogger("melkmetri_core.otp")

TOKEN_URL = "https://console.melipayamak.com/api/send/shared/{token}"
USERPASS_URL = "https://rest.payamak-panel.com/api/SendSMS/BaseServiceNumber"
HTTP_TIMEOUT_SECONDS = 15


def _to_int(value, default: int = 0) -> int:
	try:
		return int(value)
	except (TypeError, ValueError):
		return default


class SendRequest:
	def __init__(self, mode: str, url: str, json: dict | None = None, data: dict | None = None):
		self.mode = mode
		self.url = url
		self.json = json
		self.data = data


def build_send_request(mp, phone: str, code: str) -> SendRequest:
	"""Build the HTTP request for the configured MeliPayamak mode (pure)."""
	if mp.has_token:
		return SendRequest(
			"token",
			TOKEN_URL.format(token=mp.api_token),
			json={"bodyId": _to_int(mp.pattern_code), "to": phone, "args": [code]},
		)
	if mp.has_userpass:
		return SendRequest(
			"userpass",
			USERPASS_URL,
			data={
				"username": mp.username,
				"password": mp.password,
				"text": code,
				"to": phone,
				"bodyId": mp.pattern_code,
			},
		)
	raise SmsConfigError("MeliPayamak credentials missing (need api_token or username+password)")


def parse_response(mode: str, status_code: int, body) -> SmsResult:
	"""Interpret a MeliPayamak response into an :class:`SmsResult` (pure)."""
	body = body or {}
	if mode == "token":
		rec_id = body.get("recId")
		if rec_id:
			return SmsResult(True, "melipayamak", message_id=str(rec_id))
		return SmsResult(False, "melipayamak", error=str(body.get("status") or status_code))

	# username/password (BaseServiceNumber): RetStatus == 1 means accepted.
	ret_status = str(body.get("RetStatus"))
	value = body.get("Value")
	if ret_status == "1":
		return SmsResult(True, "melipayamak", message_id=str(value))
	return SmsResult(False, "melipayamak", error=str(body.get("StrRetStatus") or value or status_code))


class MelipayamakProvider(SmsProvider):
	name = "melipayamak"

	def __init__(self, mp_config):
		self.mp = mp_config

	def send_otp(self, phone: str, code: str) -> SmsResult:
		import requests

		req = build_send_request(self.mp, phone, code)
		try:
			if req.json is not None:
				resp = requests.post(req.url, json=req.json, timeout=HTTP_TIMEOUT_SECONDS)
			else:
				resp = requests.post(req.url, data=req.data, timeout=HTTP_TIMEOUT_SECONDS)
		except Exception as exc:  # network/timeout — never surface internals
			logger.error("MeliPayamak send failed for %s: %s", mask_phone(phone), exc)
			return SmsResult(False, self.name, error="network_error")

		try:
			body = resp.json()
		except Exception:
			body = None

		result = parse_response(req.mode, resp.status_code, body)
		if not result.success:
			logger.error("MeliPayamak rejected send for %s: %s", mask_phone(phone), result.error)
		return result
