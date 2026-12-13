from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from app.services.validation import ValidatedFollowUpSubmission, ValidatedSurveySubmission
from app.utils.sanitization import escape_spreadsheet_formula

QUESTION_TO_SUMMARY_COLUMN: dict[str, str] = {
    "profile_current_activity": "current_activity",
    "profile_age_group": "age_group",
    "profile_location": "location",
    "profile_income_predictability": "income_predictability",
    "experience_primary_challenge": "primary_challenge",
    "experience_primary_challenge_severity": "challenge_severity",
    "needs_primary_priority": "primary_priority",
    "followup_interest": "followup_interest",
}


def _first_value(submission: ValidatedSurveySubmission, question_id: str) -> str:
    ans = submission.answers.get(question_id)
    if ans is None or not ans.values:
        return ""
    return ans.values[0]


def build_summary_row(
    submission: ValidatedSurveySubmission,
    *,
    received_at: datetime,
    submission_status: str = "processing",
) -> list[Any]:
    """Map a validated survey submission to a single 01 Survey Responses row."""
    location_raw = _first_value(submission, "profile_location")
    location_safe = escape_spreadsheet_formula(location_raw) if location_raw else ""

    return [
        submission.response_id,
        submission.survey_id,
        submission.survey_version,
        submission.language,
        submission.started_at.astimezone(UTC).isoformat(),
        submission.completed_at.astimezone(UTC).isoformat(),
        received_at.astimezone(UTC).isoformat(),
        submission.duration_seconds,
        "TRUE" if submission.research_consent else "FALSE",
        "TRUE" if submission.preferred_name_present else "FALSE",
        _first_value(submission, "profile_age_group"),
        _first_value(submission, "profile_current_activity"),
        location_safe,
        _first_value(submission, "profile_income_predictability"),
        _first_value(submission, "experience_primary_challenge"),
        _first_value(submission, "experience_primary_challenge_severity"),
        _first_value(submission, "needs_primary_priority"),
        _first_value(submission, "followup_interest"),
        submission_status,
    ]


def build_answer_rows(
    submission: ValidatedSurveySubmission,
    *,
    created_at: datetime,
) -> list[list[Any]]:
    """Expand a validated submission into long-format 02 Survey Answers rows.

    Multiple-choice selections expand to one row per option (1-based answer_index).
    User-entered text values and 'other' text entries are protected against
    spreadsheet formula injection.
    """
    created_iso = created_at.astimezone(UTC).isoformat()
    rows: list[list[Any]] = []

    for q_id, ans in submission.answers.items():
        source = "derived" if ans.derived else "respondent"
        is_free_text = ans.answer_type in {"short-text", "long-text"}

        for idx, raw_val in enumerate(ans.values, start=1):
            cell_val = escape_spreadsheet_formula(raw_val) if is_free_text else raw_val
            rows.append(
                [
                    submission.response_id,
                    submission.survey_version,
                    q_id,
                    ans.answer_type,
                    cell_val,
                    idx,
                    source,
                    created_iso,
                ]
            )

        for opt_id, other_text in ans.other_texts.items():
            rows.append(
                [
                    submission.response_id,
                    submission.survey_version,
                    f"{q_id}__other:{opt_id}",
                    "other-text",
                    escape_spreadsheet_formula(other_text),
                    1,
                    "respondent",
                    created_iso,
                ]
            )

    return rows


def build_followup_row(
    submission: ValidatedFollowUpSubmission,
    *,
    created_at: datetime,
) -> list[Any]:
    """Map a validated follow-up contact request to a 03 Follow-up Contacts row."""
    created_iso = created_at.astimezone(UTC).isoformat()
    consented_iso = (
        submission.consented_at.astimezone(UTC).isoformat()
        if submission.consented_at
        else created_iso
    )
    return [
        submission.response_id,
        escape_spreadsheet_formula(submission.contact),
        submission.contact_type,
        "TRUE" if submission.consent else "FALSE",
        consented_iso,
        created_iso,
        "pending_outreach",
    ]


def build_audit_row(
    *,
    request_id: str,
    response_id: str | None,
    endpoint: str,
    event: str,
    status: str,
    received_at: datetime,
    processing_ms: float,
    error_code: str | None = None,
) -> list[Any]:
    """Build a privacy-minimized 04 API Audit row."""
    return [
        request_id,
        response_id or "",
        endpoint,
        event,
        status,
        received_at.astimezone(UTC).isoformat(),
        round(processing_ms, 2),
        error_code or "",
    ]
