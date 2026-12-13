from __future__ import annotations

import contextlib
import time
from datetime import UTC, datetime

from app.core.config import Settings
from app.core.errors import ConflictDomainError, SheetsUnavailableError
from app.core.logging import log_event
from app.integrations.google_sheets.mapping import (
    build_answer_rows,
    build_audit_row,
    build_followup_row,
    build_summary_row,
)
from app.integrations.google_sheets.repository import SurveySheetsRepository
from app.schemas.survey import (
    FollowUpSubmissionRequest,
    FollowUpSubmissionResponse,
    SurveySubmissionRequest,
    SurveySubmissionResponse,
)
from app.services.validation import validate_followup_submission, validate_survey_submission


class SurveySubmissionService:
    """Authoritative server-side ingestion service for research and follow-up submissions."""

    def __init__(self, settings: Settings, repository: SurveySheetsRepository) -> None:
        self._settings = settings
        self._repo = repository

    def submit_response(
        self,
        payload: SurveySubmissionRequest,
        *,
        request_id: str,
        endpoint: str,
    ) -> tuple[SurveySubmissionResponse, bool]:
        """Validate and persist a survey response.

        Returns (response_body, is_created).
        """
        start = time.perf_counter()
        received_at = datetime.now(UTC)

        validated = validate_survey_submission(payload, self._settings)
        log_event(
            event="survey_validated",
            request_id=request_id,
            response_id=validated.response_id,
            endpoint=endpoint,
            status="ok",
        )

        existing = self._repo.find_response_summary(validated.response_id)
        if existing is not None:
            if existing.submission_status == "complete":
                elapsed = (time.perf_counter() - start) * 1000
                self._record_audit(
                    request_id=request_id,
                    response_id=validated.response_id,
                    endpoint=endpoint,
                    event="survey_duplicate",
                    status="already_received",
                    received_at=received_at,
                    processing_ms=elapsed,
                )
                return (
                    SurveySubmissionResponse(
                        status="already_received",
                        responseId=validated.response_id,
                        receivedAt=existing.received_at or received_at.isoformat(),
                    ),
                    False,
                )

            # Partial-write recovery: repair missing answer rows without duplicating summary row.
            if not self._repo.has_answer_rows(validated.response_id):
                answer_rows = build_answer_rows(validated, created_at=received_at)
                self._repo.append_answer_rows(answer_rows)
            self._repo.update_response_status(existing.row_number, "complete")

            elapsed = (time.perf_counter() - start) * 1000
            self._record_audit(
                request_id=request_id,
                response_id=validated.response_id,
                endpoint=endpoint,
                event="survey_repaired",
                status="already_received",
                received_at=received_at,
                processing_ms=elapsed,
            )
            return (
                SurveySubmissionResponse(
                    status="already_received",
                    responseId=validated.response_id,
                    receivedAt=existing.received_at or received_at.isoformat(),
                ),
                False,
            )

        summary_row = build_summary_row(
            validated,
            received_at=received_at,
            submission_status="processing",
        )
        answer_rows = build_answer_rows(validated, created_at=received_at)

        row_number = self._repo.append_response_summary(summary_row)
        try:
            self._repo.append_answer_rows(answer_rows)
            self._repo.update_response_status(row_number, "complete")
        except SheetsUnavailableError:
            with contextlib.suppress(SheetsUnavailableError):
                self._repo.update_response_status(row_number, "partial")
            elapsed = (time.perf_counter() - start) * 1000
            log_event(
                event="sheets_failure",
                request_id=request_id,
                response_id=validated.response_id,
                endpoint=endpoint,
                status="partial",
                duration_ms=elapsed,
                error_code="SHEETS_UNAVAILABLE",
            )
            raise

        elapsed = (time.perf_counter() - start) * 1000
        self._record_audit(
            request_id=request_id,
            response_id=validated.response_id,
            endpoint=endpoint,
            event="survey_written",
            status="received",
            received_at=received_at,
            processing_ms=elapsed,
        )
        return (
            SurveySubmissionResponse(
                status="received",
                responseId=validated.response_id,
                receivedAt=received_at.isoformat(),
            ),
            True,
        )

    def submit_followup(
        self,
        payload: FollowUpSubmissionRequest,
        *,
        request_id: str,
        endpoint: str,
    ) -> tuple[FollowUpSubmissionResponse, bool]:
        """Validate and store separated follow-up contact information."""
        start = time.perf_counter()
        received_at = datetime.now(UTC)

        validated = validate_followup_submission(payload)

        existing_summary = self._repo.find_response_summary(validated.response_id)
        if existing_summary is None:
            raise ConflictDomainError(
                "A matching survey response must be submitted before follow-up contact.",
                code="SURVEY_RESPONSE_NOT_FOUND",
            )

        if existing_summary.followup_interest == "no":
            raise ConflictDomainError(
                "Follow-up contact cannot be accepted when follow-up interest was declined.",
                code="FOLLOWUP_NOT_ELIGIBLE",
            )

        if self._repo.has_followup_contact(validated.response_id):
            elapsed = (time.perf_counter() - start) * 1000
            self._record_audit(
                request_id=request_id,
                response_id=validated.response_id,
                endpoint=endpoint,
                event="followup_duplicate",
                status="already_received",
                received_at=received_at,
                processing_ms=elapsed,
            )
            return (
                FollowUpSubmissionResponse(
                    status="already_received",
                    responseId=validated.response_id,
                    receivedAt=received_at.isoformat(),
                ),
                False,
            )

        row = build_followup_row(validated, created_at=received_at)
        self._repo.append_followup_contact(row)

        elapsed = (time.perf_counter() - start) * 1000
        self._record_audit(
            request_id=request_id,
            response_id=validated.response_id,
            endpoint=endpoint,
            event="followup_written",
            status="received",
            received_at=received_at,
            processing_ms=elapsed,
        )
        return (
            FollowUpSubmissionResponse(
                status="received",
                responseId=validated.response_id,
                receivedAt=received_at.isoformat(),
            ),
            True,
        )

    def _record_audit(
        self,
        *,
        request_id: str,
        response_id: str | None,
        endpoint: str,
        event: str,
        status: str,
        received_at: datetime,
        processing_ms: float,
        error_code: str | None = None,
    ) -> None:
        log_event(
            event=event,
            request_id=request_id,
            response_id=response_id,
            endpoint=endpoint,
            status=status,
            duration_ms=processing_ms,
            error_code=error_code,
        )
        self._repo.append_audit_event(
            build_audit_row(
                request_id=request_id,
                response_id=response_id,
                endpoint=endpoint,
                event=event,
                status=status,
                received_at=received_at,
                processing_ms=processing_ms,
                error_code=error_code,
            )
        )
