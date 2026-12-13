from __future__ import annotations

import json
import logging
from datetime import UTC, datetime
from typing import Any

logger = logging.getLogger("my_steward_survey_api")

if not logger.handlers:
    handler = logging.StreamHandler()
    handler.setFormatter(logging.Formatter("%(message)s"))
    logger.addHandler(handler)
    logger.setLevel(logging.INFO)
    logger.propagate = False


def log_event(
    *,
    event: str,
    request_id: str,
    status: str,
    response_id: str | None = None,
    endpoint: str | None = None,
    duration_ms: float | None = None,
    error_code: str | None = None,
) -> None:
    """Emit a privacy-minimized structured JSON log line.

    Never logs participant answers, preferred names, contacts, or credentials.
    """
    payload: dict[str, Any] = {
        "timestamp": datetime.now(UTC).isoformat(),
        "event": event,
        "request_id": request_id,
        "status": status,
    }
    if response_id is not None:
        payload["response_id"] = response_id
    if endpoint is not None:
        payload["endpoint"] = endpoint
    if duration_ms is not None:
        payload["duration_ms"] = round(duration_ms, 2)
    if error_code is not None:
        payload["error_code"] = error_code

    logger.info(json.dumps(payload, separators=(",", ":")))
