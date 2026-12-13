from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, datetime
from typing import Any

from app.core.config import Settings
from app.core.errors import ValidationDomainError
from app.models.survey_catalog import (
    CONTACT_ONLY_QUESTION_IDS,
    SURVEY_QUESTION_CATALOG,
    QuestionKind,
    QuestionSpec,
)
from app.schemas.survey import FollowUpSubmissionRequest, SurveySubmissionRequest
from app.utils.sanitization import classify_contact, is_valid_contact, normalize_plain_text

MAX_OTHER_TEXT_LENGTH = 200
MAX_SURVEY_DURATION_SECONDS = 30 * 24 * 60 * 60  # 30 days


@dataclass(frozen=True)
class NormalizedAnswer:
    question_id: str
    answer_type: QuestionKind
    values: list[str]
    other_texts: dict[str, str] = field(default_factory=dict)
    derived: bool = False


@dataclass(frozen=True)
class ValidatedSurveySubmission:
    response_id: str
    survey_id: str
    survey_version: str
    language: str
    research_consent: bool
    consented_at: datetime | None
    preferred_name_present: bool
    started_at: datetime
    completed_at: datetime
    duration_seconds: int
    answers: dict[str, NormalizedAnswer]


@dataclass(frozen=True)
class ValidatedFollowUpSubmission:
    response_id: str
    contact: str
    contact_type: str
    consent: bool
    consented_at: datetime | None


def _ensure_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=UTC)
    return dt.astimezone(UTC)


def _validate_single_answer(spec: QuestionSpec, raw: Any) -> NormalizedAnswer:
    if spec.kind == "single-choice":
        selected: str | None = None
        other_texts: dict[str, str] = {}
        if isinstance(raw, str):
            selected = raw
        elif isinstance(raw, dict):
            allowed_keys = {"selected", "otherText"}
            if not set(raw.keys()).issubset(allowed_keys):
                raise ValidationDomainError(f"Unexpected fields in answer for {spec.id}.")
            raw_sel = raw.get("selected")
            if not isinstance(raw_sel, str):
                raise ValidationDomainError(f"Invalid selected option for {spec.id}.")
            selected = raw_sel
            raw_other = raw.get("otherText")
            if raw_other is not None:
                if not isinstance(raw_other, str):
                    raise ValidationDomainError(f"Invalid otherText for {spec.id}.")
                if selected not in spec.other_options:
                    raise ValidationDomainError(
                        f"Other text is not allowed for option '{selected}' in {spec.id}."
                    )
                try:
                    cleaned = normalize_plain_text(raw_other, max_length=MAX_OTHER_TEXT_LENGTH)
                except ValueError as exc:
                    raise ValidationDomainError(str(exc)) from exc
                if cleaned:
                    other_texts[selected] = cleaned
        else:
            raise ValidationDomainError(f"Invalid answer format for {spec.id}.")

        if selected not in spec.options:
            raise ValidationDomainError(f"Invalid option '{selected}' for {spec.id}.")
        return NormalizedAnswer(
            question_id=spec.id,
            answer_type=spec.kind,
            values=[selected],
            other_texts=other_texts,
        )

    if spec.kind == "multiple-choice":
        raw_selected: Any
        raw_other_map: dict[str, Any] = {}
        if isinstance(raw, list):
            raw_selected = raw
        elif isinstance(raw, dict):
            allowed_keys = {"selected", "other"}
            if not set(raw.keys()).issubset(allowed_keys):
                raise ValidationDomainError(f"Unexpected fields in answer for {spec.id}.")
            raw_selected = raw.get("selected")
            if raw.get("other") is not None:
                if not isinstance(raw["other"], dict):
                    raise ValidationDomainError(f"Invalid other map for {spec.id}.")
                raw_other_map = raw["other"]
        else:
            raise ValidationDomainError(f"Invalid multiple-choice format for {spec.id}.")

        if not isinstance(raw_selected, list) or not all(
            isinstance(item, str) for item in raw_selected
        ):
            raise ValidationDomainError(
                f"Multiple-choice selections for {spec.id} must be strings."
            )

        deduped: list[str] = []
        seen: set[str] = set()
        for opt_id in raw_selected:
            if opt_id not in spec.options:
                raise ValidationDomainError(f"Invalid option '{opt_id}' for {spec.id}.")
            if opt_id not in seen:
                seen.add(opt_id)
                deduped.append(opt_id)

        if not deduped:
            raise ValidationDomainError(f"At least one option must be selected for {spec.id}.")

        if len(deduped) > 1 and any(opt in spec.exclusive_options for opt in deduped):
            raise ValidationDomainError(
                f"Exclusive option cannot be combined with other selections in {spec.id}."
            )

        other_texts = {}
        for opt_id, raw_text in raw_other_map.items():
            if opt_id not in seen or opt_id not in spec.other_options:
                raise ValidationDomainError(
                    f"Other text is not allowed for option '{opt_id}' in {spec.id}."
                )
            if not isinstance(raw_text, str):
                raise ValidationDomainError(f"Invalid other text value for {spec.id}.")
            try:
                cleaned = normalize_plain_text(raw_text, max_length=MAX_OTHER_TEXT_LENGTH)
            except ValueError as exc:
                raise ValidationDomainError(str(exc)) from exc
            if cleaned:
                other_texts[opt_id] = cleaned

        return NormalizedAnswer(
            question_id=spec.id,
            answer_type=spec.kind,
            values=deduped,
            other_texts=other_texts,
        )

    if spec.kind in {"short-text", "long-text"}:
        if not isinstance(raw, str):
            raise ValidationDomainError(f"Text answer expected for {spec.id}.")
        try:
            cleaned = normalize_plain_text(raw, max_length=spec.max_length)
        except ValueError as exc:
            raise ValidationDomainError(str(exc)) from exc
        return NormalizedAnswer(
            question_id=spec.id,
            answer_type=spec.kind,
            values=[cleaned] if cleaned else [],
        )

    if spec.kind in {"frequency", "income-range"}:
        if not isinstance(raw, str) or raw not in spec.options:
            raise ValidationDomainError(f"Invalid option for {spec.id}.")
        return NormalizedAnswer(
            question_id=spec.id,
            answer_type=spec.kind,
            values=[raw],
        )

    if spec.kind == "rating":
        if isinstance(raw, bool) or not isinstance(raw, int):
            raise ValidationDomainError(f"Integer rating expected for {spec.id}.")
        min_v = spec.min_value if spec.min_value is not None else 1
        max_v = spec.max_value if spec.max_value is not None else 5
        if raw < min_v or raw > max_v:
            raise ValidationDomainError(
                f"Rating for {spec.id} must be between {min_v} and {max_v}."
            )
        return NormalizedAnswer(
            question_id=spec.id,
            answer_type=spec.kind,
            values=[str(raw)],
        )

    if spec.kind == "dynamic-choice":
        val: str | None = None
        derived = False
        if isinstance(raw, str):
            val = raw
        elif isinstance(raw, dict):
            allowed_keys = {"value", "derived"}
            if not set(raw.keys()).issubset(allowed_keys):
                raise ValidationDomainError(f"Unexpected fields in answer for {spec.id}.")
            raw_val = raw.get("value")
            raw_derived = raw.get("derived", False)
            if not isinstance(raw_val, str) or not isinstance(raw_derived, bool):
                raise ValidationDomainError(f"Invalid dynamic-choice payload for {spec.id}.")
            val = raw_val
            derived = raw_derived
        else:
            raise ValidationDomainError(f"Invalid dynamic-choice answer for {spec.id}.")

        return NormalizedAnswer(
            question_id=spec.id,
            answer_type=spec.kind,
            values=[val],
            derived=derived,
        )

    raise ValidationDomainError(f"Unsupported question type for {spec.id}.")


def validate_survey_submission(
    payload: SurveySubmissionRequest,
    settings: Settings,
) -> ValidatedSurveySubmission:
    """Validate and normalize a complete survey submission against server-side rules."""
    if payload.surveyId != settings.survey_id:
        raise ValidationDomainError("Unknown survey identifier.", code="INVALID_SURVEY_ID")

    if payload.surveyVersion != settings.survey_version:
        raise ValidationDomainError(
            "Unsupported survey version.", code="UNSUPPORTED_SURVEY_VERSION"
        )

    if payload.language not in settings.accepted_languages:
        raise ValidationDomainError("Unsupported survey language.", code="INVALID_LANGUAGE")

    if not payload.researchConsent:
        raise ValidationDomainError(
            "Research consent is required before submitting.", code="CONSENT_REQUIRED"
        )

    started_at = _ensure_utc(payload.startedAt)
    completed_at = _ensure_utc(payload.completedAt)
    if completed_at < started_at:
        raise ValidationDomainError(
            "Completion timestamp cannot precede start timestamp.", code="INVALID_TIMESTAMPS"
        )

    duration_seconds = int((completed_at - started_at).total_seconds())
    if duration_seconds > MAX_SURVEY_DURATION_SECONDS:
        raise ValidationDomainError(
            "Survey duration is outside the acceptable range.", code="INVALID_TIMESTAMPS"
        )

    normalized: dict[str, NormalizedAnswer] = {}
    for q_id, raw_answer in payload.answers.items():
        if q_id in CONTACT_ONLY_QUESTION_IDS:
            raise ValidationDomainError(
                "Contact details must be submitted through the dedicated follow-up endpoint.",
                code="CONTACT_DATA_NOT_ALLOWED",
            )
        spec = SURVEY_QUESTION_CATALOG.get(q_id)
        if spec is None:
            raise ValidationDomainError(
                f"Unknown question identifier: {q_id}.", code="UNKNOWN_QUESTION_ID"
            )
        ans = _validate_single_answer(spec, raw_answer)
        if ans.values:
            normalized[q_id] = ans

    # Required questions check
    for q_id, spec in SURVEY_QUESTION_CATALOG.items():
        if spec.required and q_id not in normalized:
            raise ValidationDomainError(
                f"Missing required answer for {q_id}.", code="MISSING_REQUIRED_ANSWER"
            )

    # Conditional consistency: primary challenge severity
    primary_challenge = normalized["experience_primary_challenge"].values[0]
    has_severity = "experience_primary_challenge_severity" in normalized
    if primary_challenge == "no_major_challenge" and has_severity:
        raise ValidationDomainError(
            "Challenge severity must not be provided when no major challenge is selected.",
            code="CONDITIONAL_INCONSISTENCY",
        )
    if primary_challenge != "no_major_challenge" and not has_severity:
        raise ValidationDomainError(
            "Challenge severity is required when a primary challenge is selected.",
            code="MISSING_REQUIRED_ANSWER",
        )

    # Dynamic priority validation & single-selection derivation
    desired = normalized["needs_desired_improvements"].values
    priority_ans = normalized.get("needs_primary_priority")
    if len(desired) == 1:
        if priority_ans is not None:
            if priority_ans.values[0] != desired[0]:
                raise ValidationDomainError(
                    "Primary priority must match the single selected improvement.",
                    code="CONDITIONAL_INCONSISTENCY",
                )
        else:
            normalized["needs_primary_priority"] = NormalizedAnswer(
                question_id="needs_primary_priority",
                answer_type="dynamic-choice",
                values=[desired[0]],
                derived=True,
            )
    elif len(desired) >= 2:
        if priority_ans is None:
            raise ValidationDomainError(
                "Primary priority is required when multiple improvements are selected.",
                code="MISSING_REQUIRED_ANSWER",
            )
        if priority_ans.values[0] not in desired:
            raise ValidationDomainError(
                "Primary priority must be one of the selected improvements.",
                code="INVALID_DYNAMIC_OPTION",
            )

    return ValidatedSurveySubmission(
        response_id=str(payload.responseId),
        survey_id=payload.surveyId,
        survey_version=payload.surveyVersion,
        language=payload.language,
        research_consent=True,
        consented_at=_ensure_utc(payload.consentedAt) if payload.consentedAt else None,
        preferred_name_present=payload.preferredNamePresent,
        started_at=started_at,
        completed_at=completed_at,
        duration_seconds=duration_seconds,
        answers=normalized,
    )


def validate_followup_submission(
    payload: FollowUpSubmissionRequest,
) -> ValidatedFollowUpSubmission:
    """Validate separated follow-up contact request."""
    if not payload.consent:
        raise ValidationDomainError(
            "Explicit follow-up consent is required to store contact details.",
            code="FOLLOWUP_CONSENT_REQUIRED",
        )

    try:
        cleaned_contact = normalize_plain_text(payload.contact, max_length=120)
    except ValueError as exc:
        raise ValidationDomainError(str(exc), code="INVALID_CONTACT") from exc

    if not is_valid_contact(cleaned_contact):
        raise ValidationDomainError(
            "Please provide a valid email address or phone number.",
            code="INVALID_CONTACT",
        )

    return ValidatedFollowUpSubmission(
        response_id=str(payload.responseId),
        contact=cleaned_contact,
        contact_type=classify_contact(cleaned_contact),
        consent=True,
        consented_at=_ensure_utc(payload.consentedAt) if payload.consentedAt else None,
    )
