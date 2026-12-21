"""Stateless HMAC-signed Bearer token authentication for Mark Device Admin."""

import base64
import hashlib
import hmac
import json
import time
from typing import Optional

from .config import get_settings

TOKEN_TTL_SECONDS = 60 * 60 * 24  # 24 hours


def _signing_key() -> bytes:
    settings = get_settings()
    secret = settings.ADMIN_API_KEY or settings.ADMIN_PASSWORD or "markdevice-fallback-key"
    return hashlib.sha256(f"md-admin-v1:{secret}".encode("utf-8")).digest()


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64url_decode(encoded: str) -> bytes:
    pad = "=" * (-len(encoded) % 4)
    return base64.urlsafe_b64decode(encoded + pad)


def verify_admin_credentials(email: str, password: str) -> bool:
    settings = get_settings()
    if not settings.ADMIN_EMAIL.strip() or not settings.ADMIN_PASSWORD:
        return False

    expected_email = settings.ADMIN_EMAIL.strip().lower().encode("utf-8")
    given_email = email.strip().lower().encode("utf-8")

    expected_pw_hash = hashlib.sha256(settings.ADMIN_PASSWORD.encode("utf-8")).digest()
    given_pw_hash = hashlib.sha256(password.encode("utf-8")).digest()

    email_ok = hmac.compare_digest(expected_email, given_email)
    pw_ok = hmac.compare_digest(expected_pw_hash, given_pw_hash)
    return email_ok and pw_ok


def create_admin_token(email: str) -> tuple[str, int]:
    exp = int(time.time()) + TOKEN_TTL_SECONDS
    payload = {"sub": email.strip().lower(), "role": "admin", "exp": exp}
    body = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    sig = _b64url_encode(hmac.new(_signing_key(), body.encode("ascii"), hashlib.sha256).digest())
    return f"{body}.{sig}", exp


def verify_admin_token(token: str) -> Optional[dict]:
    try:
        parts = token.split(".")
        if len(parts) != 2:
            return None
        body, sig = parts
        expected_sig = _b64url_encode(hmac.new(_signing_key(), body.encode("ascii"), hashlib.sha256).digest())
        if not hmac.compare_digest(sig, expected_sig):
            return None
        data = json.loads(_b64url_decode(body).decode("utf-8"))
        if data.get("role") != "admin":
            return None
        if int(data.get("exp", 0)) < int(time.time()):
            return None
        return data
    except Exception:
        return None
