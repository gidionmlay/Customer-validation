from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

import pytest

from app.core.config import Settings
from app.core.errors import SheetsConfigurationError
from app.integrations.google_sheets.client import GoogleSheetsRepository
from app.integrations.google_sheets.mapping import (
    build_answer_rows,
    build_followup_row,
    build_summary_row,
)
from app.integrations.google_sheets.schemas import (
    ANSWERS_HEADERS,
    AUDIT_HEADERS,
    FOLLOWUP_HEADERS,
    RESPONSES_HEADERS,
    SHEET_ANSWERS,
    SHEET_AUDIT,
    SHEET_FOLLOWUP,
    SHEET_RESPONSES,
)
from app.schemas.survey import FollowUpSubmissionRequest, SurveySubmissionRequest
from app.services.validation import validate_followup_submission, validate_survey_submission
from tests.conftest import make_valid_submission


class _MockExec:
    def __init__(self, payload: Any) -> None:
        self._payload = payload

    def execute(self) -> Any:
        return self._payload


class _MockValuesAPI:
    def __init__(self, store: dict[str, list[list[Any]]]) -> None:
        self.store = store
        self.append_calls: list[dict[str, Any]] = []
        self.update_calls: list[dict[str, Any]] = []

    def _sheet_from_range(self, range_a1: str) -> str:
        raw = range_a1.split("!", 1)[0]
        return raw.strip("'")

    def get(self, *, spreadsheetId: str, range: str) -> _MockExec:
        sheet = self._sheet_from_range(range)
        rows = self.store.get(sheet, [])
        if "!A1:" in range:
            return _MockExec({"values": [rows[0]] if rows else []})
        return _MockExec({"values": rows[1:] if len(rows) > 1 else []})

    def update(
        self, *, spreadsheetId: str, range: str, valueInputOption: str, body: dict[str, Any]
    ) -> _MockExec:
        self.update_calls.append(
            {"range": range, "valueInputOption": valueInputOption, "body": body}
        )
        sheet = self._sheet_from_range(range)
        vals = body["values"]
        if "!A1:" in range:
            if not self.store.get(sheet):
                self.store[sheet] = [vals[0]]
            else:
                self.store[sheet][0] = vals[0]
        elif "!S" in range:
            row_idx = int(range.split("!S", 1)[1]) - 1
            self.store[sheet][row_idx][18] = vals[0][0]
        return _MockExec({})

    def append(
        self,
        *,
        spreadsheetId: str,
        range: str,
        valueInputOption: str,
        insertDataOption: str,
        body: dict[str, Any],
    ) -> _MockExec:
        self.append_calls.append(
            {
                "range": range,
                "valueInputOption": valueInputOption,
                "insertDataOption": insertDataOption,
                "body": body,
            }
        )
        sheet = self._sheet_from_range(range)
        start_row = len(self.store[sheet]) + 1
        self.store[sheet].extend(body["values"])
        end_row = len(self.store[sheet])
        return _MockExec({"updates": {"updatedRange": f"'{sheet}'!A{start_row}:S{end_row}"}})


class _MockSpreadsheetsAPI:
    def __init__(self, initial_sheets: dict[str, list[list[Any]]]) -> None:
        self.store = initial_sheets
        self.values_api = _MockValuesAPI(self.store)
        self.batch_updates: list[dict[str, Any]] = []

    def get(self, *, spreadsheetId: str, fields: str) -> _MockExec:
        return _MockExec(
            {
                "spreadsheetId": spreadsheetId,
                "sheets": [{"properties": {"title": title}} for title in self.store],
            }
        )

    def batchUpdate(self, *, spreadsheetId: str, body: dict[str, Any]) -> _MockExec:
        self.batch_updates.append(body)
        for req in body.get("requests", []):
            title = req["addSheet"]["properties"]["title"]
            self.store[title] = []
        return _MockExec({})

    def values(self) -> _MockValuesAPI:
        return self.values_api


class _MockGoogleService:
    def __init__(self, initial_sheets: dict[str, list[list[Any]]]) -> None:
        self.api = _MockSpreadsheetsAPI(initial_sheets)

    def spreadsheets(self) -> _MockSpreadsheetsAPI:
        return self.api


def test_google_sheets_adapter_mapping_headers_and_idempotency() -> None:
    # Start with historical sheet present; ensure it is never touched
    mock_service = _MockGoogleService({"Responses": [["old_col_1", "old_col_2"]]})
    settings = Settings(
        app_env="test",
        sheets_mode="google",
        google_sheets_spreadsheet_id="test-sheet-id",
    )
    repo = GoogleSheetsRepository(settings, service=mock_service)

    # First ensure_worksheets creates all 4 V2 worksheets
    created = repo.ensure_worksheets()
    assert created == {
        SHEET_RESPONSES: "created",
        SHEET_ANSWERS: "created",
        SHEET_FOLLOWUP: "created",
        SHEET_AUDIT: "created",
    }
    # Historical sheet untouched
    assert mock_service.api.store["Responses"] == [["old_col_1", "old_col_2"]]

    # Running ensure_worksheets again is idempotent
    verified = repo.ensure_worksheets()
    assert verified == {
        SHEET_RESPONSES: "verified",
        SHEET_ANSWERS: "verified",
        SHEET_FOLLOWUP: "verified",
        SHEET_AUDIT: "verified",
    }
    repo.verify_headers()
    assert mock_service.api.store[SHEET_RESPONSES][0] == list(RESPONSES_HEADERS)
    assert mock_service.api.store[SHEET_ANSWERS][0] == list(ANSWERS_HEADERS)
    assert mock_service.api.store[SHEET_FOLLOWUP][0] == list(FOLLOWUP_HEADERS)
    assert mock_service.api.store[SHEET_AUDIT][0] == list(AUDIT_HEADERS)

    # Validate & map a submission with multi-select and formula-like text
    raw = make_valid_submission(
        answer_overrides={
            "profile_location": '=HYPERLINK("http://bad")',
            "needs_desired_improvements": [
                "save_consistently",
                "understand_spending",
                "control_spending",
                "less_stress",
            ],
            "needs_primary_priority": "save_consistently",
        }
    )
    validated = validate_survey_submission(SurveySubmissionRequest(**raw), settings)
    now = datetime.now(UTC)

    summary_row = build_summary_row(validated, received_at=now, submission_status="processing")
    answer_rows = build_answer_rows(validated, created_at=now)
    row_num = repo.append_response_summary(summary_row)
    repo.append_answer_rows(answer_rows)
    repo.update_response_status(row_num, "complete")

    # Verify RAW input option was used for every append
    assert all(
        call["valueInputOption"] == "RAW" for call in mock_service.api.values_api.append_calls
    )

    # Verify summary row values and formula escaping
    stored_summary = mock_service.api.store[SHEET_RESPONSES][1]
    assert stored_summary[0] == validated.response_id
    assert stored_summary[9] == "TRUE"  # preferred_name_present
    assert stored_summary[12] == '\'=HYPERLINK("http://bad")'
    assert stored_summary[16] == "save_consistently"
    assert stored_summary[18] == "complete"

    # Verify multi-select expanded into 4 rows with answer_index 1..4
    imp_rows = [
        r for r in mock_service.api.store[SHEET_ANSWERS][1:] if r[2] == "needs_desired_improvements"
    ]
    assert [(r[4], r[5]) for r in imp_rows] == [
        ("save_consistently", 1),
        ("understand_spending", 2),
        ("control_spending", 3),
        ("less_stress", 4),
    ]

    # Verify duplicate detection & follow-up separation
    found = repo.find_response_summary(validated.response_id)
    assert found is not None
    assert found.submission_status == "complete"
    assert repo.has_answer_rows(validated.response_id) is True

    followup_val = validate_followup_submission(
        FollowUpSubmissionRequest(
            responseId=validated.response_id,
            consent=True,
            contact="amina@example.com",
        )
    )
    repo.append_followup_contact(build_followup_row(followup_val, created_at=now))
    assert repo.has_followup_contact(validated.response_id) is True
    assert mock_service.api.store[SHEET_FOLLOWUP][1][1] == "amina@example.com"
    assert mock_service.api.store[SHEET_FOLLOWUP][1][2] == "email"

    # Reconcile report should show zero anomalies
    report = repo.reconcile_report()
    assert report["summary_count"] == 1
    assert report["summary_without_answers"] == []
    assert report["answers_without_summary"] == []
    assert report["duplicate_response_ids"] == []
    assert report["incomplete_submissions"] == []


def test_verify_headers_raises_on_mismatch() -> None:
    mock_service = _MockGoogleService(
        {
            SHEET_RESPONSES: [["wrong_header"]],
            SHEET_ANSWERS: [list(ANSWERS_HEADERS)],
            SHEET_FOLLOWUP: [list(FOLLOWUP_HEADERS)],
            SHEET_AUDIT: [list(AUDIT_HEADERS)],
        }
    )
    settings = Settings(
        app_env="test",
        sheets_mode="google",
        google_sheets_spreadsheet_id="test-sheet-id",
    )
    repo = GoogleSheetsRepository(settings, service=mock_service)
    with pytest.raises(SheetsConfigurationError):
        repo.verify_headers()
