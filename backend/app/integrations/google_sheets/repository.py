from __future__ import annotations

from collections import Counter
from threading import Lock
from typing import Any, Literal, Protocol

from app.core.errors import SheetsConfigurationError, SheetsUnavailableError
from app.integrations.google_sheets.schemas import (
    SHEET_ANSWERS,
    SHEET_AUDIT,
    SHEET_FOLLOWUP,
    SHEET_RESPONSES,
    WORKSHEET_SCHEMAS,
    ExistingSummaryRecord,
)


class SurveySheetsRepository(Protocol):
    """Repository boundary abstracting Google Sheets storage from API routes."""

    def health_status(self) -> Literal["available", "unavailable", "fake"]: ...

    def verify_headers(self) -> None: ...

    def ensure_worksheets(self) -> dict[str, str]: ...

    def find_response_summary(self, response_id: str) -> ExistingSummaryRecord | None: ...

    def append_response_summary(self, row: list[Any]) -> int: ...

    def update_response_status(self, row_number: int, status: str) -> None: ...

    def has_answer_rows(self, response_id: str) -> bool: ...

    def append_answer_rows(self, rows: list[list[Any]]) -> None: ...

    def has_followup_contact(self, response_id: str) -> bool: ...

    def append_followup_contact(self, row: list[Any]) -> None: ...

    def append_audit_event(self, row: list[Any]) -> None: ...

    def reconcile_report(self) -> dict[str, Any]: ...

    def debug_snapshot(self) -> dict[str, Any]: ...


class FakeSheetsRepository:
    """Thread-safe in-memory repository for local development and deterministic tests."""

    def __init__(self) -> None:
        self._lock = Lock()
        self.unavailable: bool = False
        self.fail_on_answer_write: bool = False
        self.headers: dict[str, list[str]] = {
            name: list(cols) for name, cols in WORKSHEET_SCHEMAS.items()
        }
        self.rows: dict[str, list[list[Any]]] = {name: [] for name in WORKSHEET_SCHEMAS}

    def reset(self) -> None:
        with self._lock:
            self.unavailable = False
            self.fail_on_answer_write = False
            self.headers = {name: list(cols) for name, cols in WORKSHEET_SCHEMAS.items()}
            self.rows = {name: [] for name in WORKSHEET_SCHEMAS}

    def _check_available(self) -> None:
        if self.unavailable:
            raise SheetsUnavailableError()

    def health_status(self) -> Literal["available", "unavailable", "fake"]:
        return "unavailable" if self.unavailable else "fake"

    def verify_headers(self) -> None:
        self._check_available()
        with self._lock:
            for sheet_name, expected in WORKSHEET_SCHEMAS.items():
                actual = self.headers.get(sheet_name)
                if actual != list(expected):
                    raise SheetsConfigurationError(
                        f"Worksheet '{sheet_name}' headers do not match expected schema."
                    )

    def ensure_worksheets(self) -> dict[str, str]:
        self._check_available()
        result: dict[str, str] = {}
        with self._lock:
            for sheet_name, expected in WORKSHEET_SCHEMAS.items():
                if sheet_name not in self.headers:
                    self.headers[sheet_name] = list(expected)
                    self.rows[sheet_name] = []
                    result[sheet_name] = "created"
                else:
                    result[sheet_name] = "verified"
        return result

    def find_response_summary(self, response_id: str) -> ExistingSummaryRecord | None:
        self._check_available()
        with self._lock:
            for idx, row in enumerate(self.rows[SHEET_RESPONSES], start=2):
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
        self._check_available()
        with self._lock:
            self.rows[SHEET_RESPONSES].append(list(row))
            return len(self.rows[SHEET_RESPONSES]) + 1

    def update_response_status(self, row_number: int, status: str) -> None:
        self._check_available()
        with self._lock:
            idx = row_number - 2
            if 0 <= idx < len(self.rows[SHEET_RESPONSES]):
                self.rows[SHEET_RESPONSES][idx][18] = status

    def has_answer_rows(self, response_id: str) -> bool:
        self._check_available()
        with self._lock:
            return any(row and str(row[0]) == response_id for row in self.rows[SHEET_ANSWERS])

    def append_answer_rows(self, rows: list[list[Any]]) -> None:
        self._check_available()
        if self.fail_on_answer_write:
            raise SheetsUnavailableError()
        with self._lock:
            for row in rows:
                self.rows[SHEET_ANSWERS].append(list(row))

    def has_followup_contact(self, response_id: str) -> bool:
        self._check_available()
        with self._lock:
            return any(row and str(row[0]) == response_id for row in self.rows[SHEET_FOLLOWUP])

    def append_followup_contact(self, row: list[Any]) -> None:
        self._check_available()
        with self._lock:
            self.rows[SHEET_FOLLOWUP].append(list(row))

    def append_audit_event(self, row: list[Any]) -> None:
        if self.unavailable:
            return
        with self._lock:
            self.rows[SHEET_AUDIT].append(list(row))

    def reconcile_report(self) -> dict[str, Any]:
        self._check_available()
        with self._lock:
            summary_ids = [str(r[0]) for r in self.rows[SHEET_RESPONSES] if r]
            answer_ids = {str(r[0]) for r in self.rows[SHEET_ANSWERS] if r}
            summary_set = set(summary_ids)
            counts = Counter(summary_ids)
            incomplete = [
                str(r[0])
                for r in self.rows[SHEET_RESPONSES]
                if len(r) > 18 and str(r[18]) != "complete"
            ]
            return {
                "summary_count": len(summary_ids),
                "answer_row_count": len(self.rows[SHEET_ANSWERS]),
                "followup_count": len(self.rows[SHEET_FOLLOWUP]),
                "summary_without_answers": sorted(summary_set - answer_ids),
                "answers_without_summary": sorted(answer_ids - summary_set),
                "duplicate_response_ids": sorted(k for k, v in counts.items() if v > 1),
                "incomplete_submissions": sorted(incomplete),
            }

    def debug_snapshot(self) -> dict[str, Any]:
        with self._lock:
            return {
                "mode": "fake",
                "counts": {name: len(data) for name, data in self.rows.items()},
                "headers": self.headers,
            }
