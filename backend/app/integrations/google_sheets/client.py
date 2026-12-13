from __future__ import annotations

import json
from collections import Counter
from typing import Any, Literal

from google.oauth2.service_account import Credentials
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

from app.core.config import Settings
from app.core.errors import SheetsConfigurationError, SheetsUnavailableError
from app.integrations.google_sheets.schemas import (
    PROTECTED_HISTORICAL_SHEETS,
    SHEET_ANSWERS,
    SHEET_AUDIT,
    SHEET_FOLLOWUP,
    SHEET_RESPONSES,
    WORKSHEET_SCHEMAS,
    ExistingSummaryRecord,
)

SHEETS_SCOPES = ["https://www.googleapis.com/auth/spreadsheets"]


def _col_letter(col_index_1_based: int) -> str:
    """Convert 1-based column index to A1 column letter."""
    result = ""
    n = col_index_1_based
    while n > 0:
        n, rem = divmod(n - 1, 26)
        result = chr(65 + rem) + result
    return result


class GoogleSheetsRepository:
    """Production Google Sheets API v4 adapter using server-side service account credentials."""

    def __init__(self, settings: Settings, service: Any | None = None) -> None:
        self._spreadsheet_id = settings.google_sheets_spreadsheet_id
        self._service = service or self._build_service(settings)

    @staticmethod
    def _build_service(settings: Settings) -> Any:
        if settings.google_service_account_json.strip():
            info = json.loads(settings.google_service_account_json)
            creds = Credentials.from_service_account_info(info, scopes=SHEETS_SCOPES)  # type: ignore[no-untyped-call]
        elif settings.google_service_account_file.strip():
            creds = Credentials.from_service_account_file(  # type: ignore[no-untyped-call]
                settings.google_service_account_file,
                scopes=SHEETS_SCOPES,
            )
        else:
            raise SheetsConfigurationError("Missing Google service account credentials.")
        return build("sheets", "v4", credentials=creds, cache_discovery=False)

    def _sheets_api(self) -> Any:
        return self._service.spreadsheets()

    def health_status(self) -> Literal["available", "unavailable", "fake"]:
        try:
            (
                self._sheets_api()
                .get(spreadsheetId=self._spreadsheet_id, fields="spreadsheetId")
                .execute()
            )
            return "available"
        except Exception:
            return "unavailable"

    def _get_existing_sheet_titles(self) -> set[str]:
        try:
            meta = (
                self._sheets_api()
                .get(spreadsheetId=self._spreadsheet_id, fields="sheets.properties.title")
                .execute()
            )
        except (HttpError, OSError, Exception) as exc:
            raise SheetsUnavailableError() from exc
        return {
            sheet["properties"]["title"]
            for sheet in meta.get("sheets", [])
            if "properties" in sheet and "title" in sheet["properties"]
        }

    def verify_headers(self) -> None:
        titles = self._get_existing_sheet_titles()
        for sheet_name, expected in WORKSHEET_SCHEMAS.items():
            if sheet_name not in titles:
                raise SheetsConfigurationError(f"Required worksheet '{sheet_name}' is missing.")
            end_col = _col_letter(len(expected))
            try:
                res = (
                    self._sheets_api()
                    .values()
                    .get(
                        spreadsheetId=self._spreadsheet_id,
                        range=f"'{sheet_name}'!A1:{end_col}1",
                    )
                    .execute()
                )
            except (HttpError, OSError, Exception) as exc:
                raise SheetsUnavailableError() from exc
            values = res.get("values", [[]])
            actual = values[0] if values else []
            if actual != list(expected):
                raise SheetsConfigurationError(
                    f"Worksheet '{sheet_name}' headers do not match expected schema."
                )

    def ensure_worksheets(self) -> dict[str, str]:
        """Idempotently create missing V2 worksheets and headers.

        Never touches historical research sheets.
        """
        existing_titles = self._get_existing_sheet_titles()
        actions: dict[str, str] = {}

        missing_sheets = [
            name
            for name in WORKSHEET_SCHEMAS
            if name not in existing_titles and name not in PROTECTED_HISTORICAL_SHEETS
        ]
        if missing_sheets:
            requests = [{"addSheet": {"properties": {"title": name}}} for name in missing_sheets]
            try:
                (
                    self._sheets_api()
                    .batchUpdate(
                        spreadsheetId=self._spreadsheet_id,
                        body={"requests": requests},
                    )
                    .execute()
                )
            except (HttpError, OSError, Exception) as exc:
                raise SheetsUnavailableError() from exc

        for sheet_name, expected in WORKSHEET_SCHEMAS.items():
            end_col = _col_letter(len(expected))
            range_a1 = f"'{sheet_name}'!A1:{end_col}1"
            if sheet_name in missing_sheets:
                try:
                    (
                        self._sheets_api()
                        .values()
                        .update(
                            spreadsheetId=self._spreadsheet_id,
                            range=range_a1,
                            valueInputOption="RAW",
                            body={"values": [list(expected)]},
                        )
                        .execute()
                    )
                except (HttpError, OSError, Exception) as exc:
                    raise SheetsUnavailableError() from exc
                actions[sheet_name] = "created"
            else:
                try:
                    res = (
                        self._sheets_api()
                        .values()
                        .get(spreadsheetId=self._spreadsheet_id, range=range_a1)
                        .execute()
                    )
                except (HttpError, OSError, Exception) as exc:
                    raise SheetsUnavailableError() from exc
                values = res.get("values", [])
                if not values or not values[0]:
                    (
                        self._sheets_api()
                        .values()
                        .update(
                            spreadsheetId=self._spreadsheet_id,
                            range=range_a1,
                            valueInputOption="RAW",
                            body={"values": [list(expected)]},
                        )
                        .execute()
                    )
                    actions[sheet_name] = "headers_initialized"
                elif values[0] != list(expected):
                    raise SheetsConfigurationError(
                        f"Worksheet '{sheet_name}' has unexpected headers: {values[0]}"
                    )
                else:
                    actions[sheet_name] = "verified"
        return actions

    def _get_values(self, range_a1: str) -> list[list[Any]]:
        try:
            res = (
                self._sheets_api()
                .values()
                .get(spreadsheetId=self._spreadsheet_id, range=range_a1)
                .execute()
            )
            return list(res.get("values", []))
        except (HttpError, OSError, Exception) as exc:
            raise SheetsUnavailableError() from exc

    def _append_values(self, sheet_name: str, rows: list[list[Any]]) -> str:
        try:
            res = (
                self._sheets_api()
                .values()
                .append(
                    spreadsheetId=self._spreadsheet_id,
                    range=f"'{sheet_name}'!A:A",
                    valueInputOption="RAW",
                    insertDataOption="INSERT_ROWS",
                    body={"values": rows},
                )
                .execute()
            )
            return str(res.get("updates", {}).get("updatedRange", ""))
        except (HttpError, OSError, Exception) as exc:
            raise SheetsUnavailableError() from exc

    def find_response_summary(self, response_id: str) -> ExistingSummaryRecord | None:
        rows = self._get_values(f"'{SHEET_RESPONSES}'!A2:S")
        for idx, row in enumerate(rows, start=2):
            if row and str(row[0]) == response_id:
                return ExistingSummaryRecord(
                    response_id=str(row[0]),
                    row_number=idx,
                    received_at=str(row[6]) if len(row) > 6 else "",
                    followup_interest=str(row[17]) if len(row) > 17 else "",
                    submission_status=str(row[18]) if len(row) > 18 else "",
                )
        return None

    def append_response_summary(self, row: list[Any]) -> int:
        updated_range = self._append_values(SHEET_RESPONSES, [row])
        # updatedRange format: "'01 Survey Responses'!A5:S5"
        if "!" in updated_range:
            cell_part = updated_range.split("!", 1)[1].split(":", 1)[0]
            digits = "".join(ch for ch in cell_part if ch.isdigit())
            if digits:
                return int(digits)
        found = self.find_response_summary(str(row[0]))
        return found.row_number if found else 2

    def update_response_status(self, row_number: int, status: str) -> None:
        try:
            (
                self._sheets_api()
                .values()
                .update(
                    spreadsheetId=self._spreadsheet_id,
                    range=f"'{SHEET_RESPONSES}'!S{row_number}",
                    valueInputOption="RAW",
                    body={"values": [[status]]},
                )
                .execute()
            )
        except (HttpError, OSError, Exception) as exc:
            raise SheetsUnavailableError() from exc

    def has_answer_rows(self, response_id: str) -> bool:
        rows = self._get_values(f"'{SHEET_ANSWERS}'!A2:A")
        return any(row and str(row[0]) == response_id for row in rows)

    def append_answer_rows(self, rows: list[list[Any]]) -> None:
        if not rows:
            return
        self._append_values(SHEET_ANSWERS, rows)

    def has_followup_contact(self, response_id: str) -> bool:
        rows = self._get_values(f"'{SHEET_FOLLOWUP}'!A2:A")
        return any(row and str(row[0]) == response_id for row in rows)

    def append_followup_contact(self, row: list[Any]) -> None:
        self._append_values(SHEET_FOLLOWUP, [row])

    def append_audit_event(self, row: list[Any]) -> None:
        try:
            self._append_values(SHEET_AUDIT, [row])
        except SheetsUnavailableError:
            # Never fail a participant submission purely because audit sheet append failed.
            return

    def reconcile_report(self) -> dict[str, Any]:
        summary_rows = self._get_values(f"'{SHEET_RESPONSES}'!A2:S")
        answer_rows = self._get_values(f"'{SHEET_ANSWERS}'!A2:A")
        followup_rows = self._get_values(f"'{SHEET_FOLLOWUP}'!A2:A")

        summary_ids = [str(r[0]) for r in summary_rows if r]
        answer_ids = {str(r[0]) for r in answer_rows if r}
        summary_set = set(summary_ids)
        counts = Counter(summary_ids)
        incomplete = [str(r[0]) for r in summary_rows if len(r) > 18 and str(r[18]) != "complete"]
        return {
            "summary_count": len(summary_ids),
            "answer_row_count": len(answer_rows),
            "followup_count": len(followup_rows),
            "summary_without_answers": sorted(summary_set - answer_ids),
            "answers_without_summary": sorted(answer_ids - summary_set),
            "duplicate_response_ids": sorted(k for k, v in counts.items() if v > 1),
            "incomplete_submissions": sorted(incomplete),
        }

    def debug_snapshot(self) -> dict[str, Any]:
        report = self.reconcile_report()
        return {
            "mode": "google",
            "counts": {
                SHEET_RESPONSES: report["summary_count"],
                SHEET_ANSWERS: report["answer_row_count"],
                SHEET_FOLLOWUP: report["followup_count"],
            },
        }
