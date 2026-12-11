from __future__ import annotations

import json
import logging

from hariget_ai.logging_config import JSONFormatter, PIIRedactionFilter


def _emit_and_format(extra: dict) -> dict:
    logger = logging.getLogger("test-pii-logger")
    logger.setLevel(logging.INFO)
    logger.handlers.clear()
    logger.propagate = False

    records: list[logging.LogRecord] = []

    class _CaptureHandler(logging.Handler):
        def emit(self, record: logging.LogRecord) -> None:
            records.append(record)

    handler = _CaptureHandler()
    handler.addFilter(PIIRedactionFilter())
    logger.addHandler(handler)

    logger.info("test message", extra=extra)

    formatted = JSONFormatter().format(records[0])
    return json.loads(formatted)


def test_redacts_email_and_phone_fields():
    payload = _emit_and_format({"email": "rider@example.com", "phone": "+250700000000"})
    assert payload["email"] == "***REDACTED***"
    assert payload["phone"] == "***REDACTED***"


def test_redacts_nested_sensitive_fields():
    payload = _emit_and_format({"rider": {"email": "rider@example.com", "name": "ok"}})
    assert payload["rider"]["email"] == "***REDACTED***"
    assert payload["rider"]["name"] == "ok"


def test_leaves_non_sensitive_fields_untouched():
    payload = _emit_and_format({"zone_id": "zone-1", "status": "ok"})
    assert payload["zone_id"] == "zone-1"
    assert payload["status"] == "ok"
