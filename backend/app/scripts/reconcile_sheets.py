from __future__ import annotations

import json
import sys

from app.core.config import get_settings
from app.integrations.google_sheets.client import GoogleSheetsRepository
from app.integrations.google_sheets.repository import FakeSheetsRepository, SurveySheetsRepository


def main() -> int:
    settings = get_settings()
    settings.validate_runtime_requirements()
    repo: SurveySheetsRepository = (
        GoogleSheetsRepository(settings)
        if settings.sheets_mode == "google"
        else FakeSheetsRepository()
    )
    report = repo.reconcile_report()
    print(json.dumps({"mode": settings.sheets_mode, "reconciliation": report}, indent=2))
    has_anomalies = bool(
        report["summary_without_answers"]
        or report["answers_without_summary"]
        or report["duplicate_response_ids"]
        or report["incomplete_submissions"]
    )
    return 1 if has_anomalies else 0


if __name__ == "__main__":
    sys.exit(main())
