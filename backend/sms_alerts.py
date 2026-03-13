"""
SMS alert helpers for Dengue AI.

Currently supports Fast2SMS using an API key stored in environment
variable FAST2SMS_API_KEY. Falls back to mock mode if no key is set.
"""

from __future__ import annotations

import os
from typing import Optional

import requests


FAST2SMS_ENDPOINT = "https://www.fast2sms.com/dev/bulkV2"


def _get_api_key() -> Optional[str]:
  return os.getenv("FAST2SMS_API_KEY")


def send_alert_sms(phone: str, message: str) -> dict:
  """
  Send an SMS alert. Returns a small dict with status.
  If FAST2SMS_API_KEY is not set, this runs in mock mode.
  """
  phone = phone.strip()
  if not phone:
    return {"ok": False, "error": "Missing phone number"}

  api_key = _get_api_key()
  if not api_key:
    # Mock mode – useful for demos without real SMS
    return {
      "ok": True,
      "mock": True,
      "message": f"(mock) Would send to {phone}: {message[:140]}",
    }

  headers = {
    "authorization": api_key,
    "Content-Type": "application/json",
  }
  payload = {
    "route": "q",
    "message": message,
    "language": "english",
    "numbers": phone,
  }

  try:
    resp = requests.post(FAST2SMS_ENDPOINT, json=payload, headers=headers, timeout=10)
    data = resp.json() if resp.headers.get("Content-Type", "").startswith("application/json") else {}
    if resp.ok and data.get("return") is True:
      return {"ok": True, "provider": "fast2sms", "data": data}
    return {"ok": False, "error": data.get("message") or f"HTTP {resp.status_code}"}
  except Exception as exc:  # noqa: BLE001
    return {"ok": False, "error": str(exc)}

