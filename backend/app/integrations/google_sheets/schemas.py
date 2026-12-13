from __future__ import annotations

from dataclasses import dataclass

SHEET_RESPONSES = "01 Survey Responses"
SHEET_ANSWERS = "02 Survey Answers"
SHEET_FOLLOWUP = "03 Follow-up Contacts"
SHEET_AUDIT = "04 API Audit"

WORKBOOK_EXPECTED_TITLE = "My Steward — Customer Validation Survey"

RESPONSES_HEADERS: tuple[str, ...] = (
    "response_id",
    "survey_id",
    "survey_version",
    "language",
    "started_at",
    "completed_at",
    "received_at",
    "duration_seconds",
    "research_consent",
    "preferred_name_present",
    "age_group",
    "current_activity",
    "location",
    "income_predictability",
    "primary_challenge",
    "challenge_severity",
    "primary_priority",
    "followup_interest",
    "submission_status",
)

ANSWERS_HEADERS: tuple[str, ...] = (
    "response_id",
    "survey_version",
    "question_id",
    "answer_type",
    "answer_value",
    "answer_index",
    "source",
    "created_at",
)

FOLLOWUP_HEADERS: tuple[str, ...] = (
    "response_id",
    "contact",
    "contact_type",
    "contact_consent",
    "consented_at",
    "created_at",
    "contact_status",
)

AUDIT_HEADERS: tuple[str, ...] = (
    "request_id",
    "response_id",
    "endpoint",
    "event",
    "status",
    "received_at",
    "processing_ms",
    "error_code",
)

WORKSHEET_SCHEMAS: dict[str, tuple[str, ...]] = {
    SHEET_RESPONSES: RESPONSES_HEADERS,
    SHEET_ANSWERS: ANSWERS_HEADERS,
    SHEET_FOLLOWUP: FOLLOWUP_HEADERS,
    SHEET_AUDIT: AUDIT_HEADERS,
}

# Historical and analysis/output worksheets that must never be modified or overwritten.
PROTECTED_HISTORICAL_SHEETS: frozenset[str] = frozenset(
    {
        "Responses",
        "Research Dashboard",
        "Normalized Responses",
        "Problem Analysis",
        "Customer Needs",
        "Segments",
        "Data Quality",
        "Question Map",
        "05 Research Dashboard",
        "06 Segment Analysis",
        "07 Problem Analysis",
        "08 Customer Needs",
        "09 Data Quality",
        "10 Question Map",
    }
)


@dataclass(frozen=True)
class ExistingSummaryRecord:
    response_id: str
    row_number: int
    received_at: str
    followup_interest: str
    submission_status: str
