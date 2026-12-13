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
    result = repo.ensure_worksheets()
    print(json.dumps({"mode": settings.sheets_mode, "worksheets": result}, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
