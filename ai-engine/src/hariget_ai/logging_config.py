"""Structured (JSON) logging with built-in PII/secret redaction.

Every log record is emitted as a single JSON line containing a fixed set of
fields plus a `request_id` (when available) for correlation. Any `extra=`
fields with sensitive-looking keys (email, phone, token, password, lat/lon,
address, etc.) are redacted before serialization, so engineers can pass rich
context into `logger.info(..., extra={...})` without manually scrubbing PII
at every call site.
"""

from __future__ import annotations

import json
import logging
import sys
from datetime import UTC, datetime
from typing import Any

_REDACTED = "***REDACTED***"

_SENSITIVE_KEY_FRAGMENTS = (
    "email",
    "phone",
    "password",
    "secret",
    "token",
    "authorization",
    "credential",
    "ssn",
    "national_id",
    "lat",
    "lon",
    "latitude",
    "longitude",
    "address",
    "card_number",
    "cvv",
)

_RESERVED_LOG_RECORD_ATTRS = set(logging.LogRecord("", 0, "", 0, "", None, None).__dict__) | {
    "message",
    "asctime",
}


def _is_sensitive_key(key: str) -> bool:
    lowered = key.lower()
    return any(fragment in lowered for fragment in _SENSITIVE_KEY_FRAGMENTS)


def _redact(value: Any) -> Any:
    if isinstance(value, dict):
        return {
            key: (_REDACTED if _is_sensitive_key(key) else _redact(val))
            for key, val in value.items()
        }
    if isinstance(value, (list, tuple)):
        return [_redact(item) for item in value]
    return value


class PIIRedactionFilter(logging.Filter):
    """Scrubs sensitive keys out of a LogRecord's custom `extra` fields in place."""

    def filter(self, record: logging.LogRecord) -> bool:
        for key in list(record.__dict__.keys()):
            if key in _RESERVED_LOG_RECORD_ATTRS:
                continue
            value = record.__dict__[key]
            record.__dict__[key] = (
                _REDACTED if _is_sensitive_key(key) else _redact(value)
            )
        return True


class JSONFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "timestamp": datetime.fromtimestamp(record.created, tz=UTC).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }

        request_id = getattr(record, "request_id", None)
        if request_id:
            payload["request_id"] = request_id

        for key, value in record.__dict__.items():
            if key in _RESERVED_LOG_RECORD_ATTRS or key == "request_id":
                continue
            payload[key] = value

        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)

        return json.dumps(payload, default=str)


def configure_logging(level: str = "INFO") -> None:
    """Configure the root logger for structured JSON output.

    Idempotent: safe to call multiple times (e.g. once from `main.py`, once
    from test fixtures) without duplicating handlers.
    """

    root = logging.getLogger()
    root.setLevel(level)
    root.handlers.clear()

    handler = logging.StreamHandler(stream=sys.stdout)
    handler.setFormatter(JSONFormatter())
    handler.addFilter(PIIRedactionFilter())
    root.addHandler(handler)


def get_logger(name: str) -> logging.Logger:
    return logging.getLogger(name)
