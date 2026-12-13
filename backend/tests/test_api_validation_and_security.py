from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.integrations.google_sheets.repository import FakeSheetsRepository
from app.integrations.google_sheets.schemas import (
    SHEET_ANSWERS,
    SHEET_AUDIT,
    SHEET_FOLLOWUP,
    SHEET_RESPONSES,
)
from app.main import create_app
from tests.conftest import make_valid_submission


def test_health_and_config_endpoints(client: TestClient) -> None:
    health = client.get("/api/v1/health")
    assert health.status_code == 200
    body = health.json()
    assert body["status"] == "ok"
    assert body["service"] == "my-steward-survey-api"
    assert body["dependencies"]["googleSheets"] == "fake"
    assert health.headers["x-content-type-options"] == "nosniff"
    assert "x-request-id" in health.headers

    cfg = client.get("/api/v1/survey/config")
    assert cfg.status_code == 200
    assert cfg.json() == {
        "surveyId": "my-steward-financial-discovery",
        "surveyVersion": "2.0.0",
        "acceptedLanguages": ["en", "sw"],
    }


def test_valid_submission_and_idempotent_duplicate(
    client: TestClient, fake_repo: FakeSheetsRepository
) -> None:
    payload = make_valid_submission()

    res1 = client.post("/api/v1/survey/responses", json=payload)
    assert res1.status_code == 201
    assert res1.json()["status"] == "received"
    assert res1.json()["responseId"] == payload["responseId"]
    assert len(fake_repo.rows[SHEET_RESPONSES]) == 1
    assert fake_repo.rows[SHEET_RESPONSES][0][18] == "complete"
    assert len(fake_repo.rows[SHEET_ANSWERS]) > 20
    assert len(fake_repo.rows[SHEET_AUDIT]) == 1

    # Submitting the exact same responseId again must be idempotent (HTTP 200, no duplicate row)
    res2 = client.post("/api/v1/survey/responses", json=payload)
    assert res2.status_code == 200
    assert res2.json()["status"] == "already_received"
    assert len(fake_repo.rows[SHEET_RESPONSES]) == 1


@pytest.mark.parametrize(
    ("overrides", "expected_code"),
    [
        ({"surveyId": "wrong-survey"}, "INVALID_SURVEY_ID"),
        ({"surveyVersion": "1.0.0"}, "UNSUPPORTED_SURVEY_VERSION"),
        ({"language": "fr"}, "INVALID_SURVEY_RESPONSE"),
        ({"researchConsent": False}, "CONSENT_REQUIRED"),
        ({"responseId": "not-a-uuid"}, "INVALID_SURVEY_RESPONSE"),
        ({"extraUnexpectedField": "bad"}, "INVALID_SURVEY_RESPONSE"),
    ],
)
def test_invalid_envelope_fields_rejected(
    client: TestClient, overrides: dict[str, object], expected_code: str
) -> None:
    payload = make_valid_submission(overrides=overrides)
    res = client.post("/api/v1/survey/responses", json=payload)
    assert res.status_code == 422
    assert res.json()["error"]["code"] == expected_code


def test_timestamp_ordering_rejected(client: TestClient) -> None:
    now = datetime.now(UTC)
    payload = make_valid_submission(
        overrides={
            "startedAt": now.isoformat(),
            "completedAt": (now - timedelta(minutes=2)).isoformat(),
        }
    )
    res = client.post("/api/v1/survey/responses", json=payload)
    assert res.status_code == 422
    assert res.json()["error"]["code"] == "INVALID_TIMESTAMPS"


def test_unknown_question_invalid_option_and_malformed_answers(client: TestClient) -> None:
    # Unknown question
    res_unknown = client.post(
        "/api/v1/survey/responses",
        json=make_valid_submission(answer_overrides={"invented_question": "foo"}),
    )
    assert res_unknown.status_code == 422
    assert res_unknown.json()["error"]["code"] == "UNKNOWN_QUESTION_ID"

    # Contact data inside research payload rejected
    res_contact = client.post(
        "/api/v1/survey/responses",
        json=make_valid_submission(answer_overrides={"followup_contact": "amina@example.com"}),
    )
    assert res_contact.status_code == 422
    assert res_contact.json()["error"]["code"] == "CONTACT_DATA_NOT_ALLOWED"

    # Invalid option ID
    res_opt = client.post(
        "/api/v1/survey/responses",
        json=make_valid_submission(answer_overrides={"profile_age_group": "under_12"}),
    )
    assert res_opt.status_code == 422

    # Exclusive multiple-choice conflict
    res_excl = client.post(
        "/api/v1/survey/responses",
        json=make_valid_submission(
            answer_overrides={"profile_income_sources": ["salary", "no_income"]}
        ),
    )
    assert res_excl.status_code == 422

    # Malformed multiple-choice (string instead of list)
    res_mc = client.post(
        "/api/v1/survey/responses",
        json=make_valid_submission(answer_overrides={"profile_income_sources": "salary"}),
    )
    assert res_mc.status_code == 422


def test_conditional_inconsistency_and_single_priority_derivation(
    client: TestClient, fake_repo: FakeSheetsRepository
) -> None:
    # no_major_challenge + severity present -> rejected
    res_bad = client.post(
        "/api/v1/survey/responses",
        json=make_valid_submission(
            answer_overrides={
                "experience_primary_challenge": "no_major_challenge",
                "experience_primary_challenge_severity": 3,
            }
        ),
    )
    assert res_bad.status_code == 422
    assert res_bad.json()["error"]["code"] == "CONDITIONAL_INCONSISTENCY"

    # Single desired improvement without priority -> auto-derived server-side
    res_ok = client.post(
        "/api/v1/survey/responses",
        json=make_valid_submission(
            answer_overrides={
                "experience_primary_challenge": "no_major_challenge",
                "experience_primary_challenge_severity": None,
                "needs_desired_improvements": ["manage_irregular_income"],
                "needs_primary_priority": None,
            }
        ),
    )
    assert res_ok.status_code == 201
    summary_row = fake_repo.rows[SHEET_RESPONSES][0]
    assert summary_row[16] == "manage_irregular_income"
    derived_rows = [r for r in fake_repo.rows[SHEET_ANSWERS] if r[2] == "needs_primary_priority"]
    assert len(derived_rows) == 1
    assert derived_rows[0][6] == "derived"


@pytest.mark.parametrize("dangerous", ["=SUM(A1:A2)", "+123", "@something", "-1+1"])
def test_formula_injection_protection_and_plain_text_script(
    client: TestClient, fake_repo: FakeSheetsRepository, dangerous: str
) -> None:
    script_text = "<script>alert('xss')</script>"
    payload = make_valid_submission(
        answer_overrides={
            "profile_location": dangerous,
            "experience_recent_story": script_text,
            "profile_current_activity": {"selected": "other", "otherText": dangerous},
        }
    )
    res = client.post("/api/v1/survey/responses", json=payload)
    assert res.status_code == 201

    summary_row = fake_repo.rows[SHEET_RESPONSES][-1]
    assert summary_row[12] == f"'{dangerous}"

    location_rows = [
        r
        for r in fake_repo.rows[SHEET_ANSWERS]
        if r[0] == payload["responseId"] and r[2] == "profile_location"
    ]
    assert location_rows[0][4] == f"'{dangerous}"

    other_rows = [
        r
        for r in fake_repo.rows[SHEET_ANSWERS]
        if r[0] == payload["responseId"] and r[2] == "profile_current_activity__other:other"
    ]
    assert other_rows[0][4] == f"'{dangerous}"

    story_rows = [
        r
        for r in fake_repo.rows[SHEET_ANSWERS]
        if r[0] == payload["responseId"] and r[2] == "experience_recent_story"
    ]
    assert story_rows[0][4] == script_text


def test_followup_contact_separation_consent_and_idempotency(
    client: TestClient, fake_repo: FakeSheetsRepository
) -> None:
    payload = make_valid_submission()
    assert client.post("/api/v1/survey/responses", json=payload).status_code == 201
    response_id = payload["responseId"]

    # Contact without consent rejected
    res_no_consent = client.post(
        "/api/v1/survey/follow-up",
        json={"responseId": response_id, "consent": False, "contact": "+255712345678"},
    )
    assert res_no_consent.status_code == 422
    assert res_no_consent.json()["error"]["code"] == "FOLLOWUP_CONSENT_REQUIRED"

    # Valid follow-up contact (+phone formula-safe escaped)
    res_ok = client.post(
        "/api/v1/survey/follow-up",
        json={"responseId": response_id, "consent": True, "contact": "+255712345678"},
    )
    assert res_ok.status_code == 201
    assert len(fake_repo.rows[SHEET_FOLLOWUP]) == 1
    assert fake_repo.rows[SHEET_FOLLOWUP][0][1] == "'+255712345678"
    assert fake_repo.rows[SHEET_FOLLOWUP][0][2] == "phone"

    # Duplicate follow-up is idempotent
    res_dup = client.post(
        "/api/v1/survey/follow-up",
        json={"responseId": response_id, "consent": True, "contact": "+255712345678"},
    )
    assert res_dup.status_code == 200
    assert res_dup.json()["status"] == "already_received"
    assert len(fake_repo.rows[SHEET_FOLLOWUP]) == 1

    # Declined follow-up interest rejects follow-up contact with 409
    declined = make_valid_submission(answer_overrides={"followup_interest": "no"})
    assert client.post("/api/v1/survey/responses", json=declined).status_code == 201
    res_declined = client.post(
        "/api/v1/survey/follow-up",
        json={"responseId": declined["responseId"], "consent": True, "contact": "a@b.co"},
    )
    assert res_declined.status_code == 409
    assert res_declined.json()["error"]["code"] == "FOLLOWUP_NOT_ELIGIBLE"


def test_sheets_failure_and_partial_write_recovery(
    client: TestClient, fake_repo: FakeSheetsRepository
) -> None:
    payload = make_valid_submission()

    # Complete outage -> 503
    fake_repo.unavailable = True
    res_down = client.post("/api/v1/survey/responses", json=payload)
    assert res_down.status_code == 503
    assert res_down.json()["error"]["code"] == "SHEETS_UNAVAILABLE"

    # Partial failure (summary written, answers fail) -> 503 + marked partial
    fake_repo.unavailable = False
    fake_repo.fail_on_answer_write = True
    res_partial = client.post("/api/v1/survey/responses", json=payload)
    assert res_partial.status_code == 503
    assert len(fake_repo.rows[SHEET_RESPONSES]) == 1
    assert fake_repo.rows[SHEET_RESPONSES][0][18] == "partial"

    # Retry with same responseId repairs missing answers without duplicating summary row
    fake_repo.fail_on_answer_write = False
    res_retry = client.post("/api/v1/survey/responses", json=payload)
    assert res_retry.status_code == 200
    assert res_retry.json()["status"] == "already_received"
    assert len(fake_repo.rows[SHEET_RESPONSES]) == 1
    assert fake_repo.rows[SHEET_RESPONSES][0][18] == "complete"
    assert len(fake_repo.rows[SHEET_ANSWERS]) > 0


def test_security_controls_cors_size_json_rate_limit_and_production_hardening(
    fake_repo: FakeSheetsRepository,
) -> None:
    settings = Settings(
        app_env="test",
        frontend_origin="http://localhost:5173",
        sheets_mode="fake",
        max_request_body_bytes=4096,
        rate_limit_survey=2,
        rate_limit_window_seconds=60,
    )
    app = create_app(settings=settings, repository=fake_repo)
    client = TestClient(app)

    # CORS approved origin
    cors_ok = client.options(
        "/api/v1/survey/responses",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert cors_ok.headers.get("access-control-allow-origin") == "http://localhost:5173"

    # CORS unapproved origin
    cors_bad = client.options(
        "/api/v1/survey/responses",
        headers={
            "Origin": "https://evil.example",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert "access-control-allow-origin" not in cors_bad.headers

    # Malformed JSON -> 400
    bad_json = client.post(
        "/api/v1/survey/responses",
        content="{not valid json",
        headers={"Content-Type": "application/json"},
    )
    assert bad_json.status_code == 400
    assert bad_json.json()["error"]["code"] == "MALFORMED_JSON"

    # Oversized payload -> 413
    oversized = client.post(
        "/api/v1/survey/responses",
        content="x" * 5000,
        headers={"Content-Type": "application/json"},
    )
    assert oversized.status_code == 413
    assert oversized.json()["error"]["code"] == "PAYLOAD_TOO_LARGE"

    # Rate limit -> 3rd request returns 429
    assert client.post("/api/v1/survey/responses", json=make_valid_submission()).status_code == 201
    assert client.post("/api/v1/survey/responses", json=make_valid_submission()).status_code == 201
    rate_limited = client.post("/api/v1/survey/responses", json=make_valid_submission())
    assert rate_limited.status_code == 429
    assert rate_limited.json()["error"]["code"] == "RATE_LIMIT_EXCEEDED"

    # Production config refuses fake mode by default and disables docs & debug routes
    with pytest.raises(ValueError, match="SHEETS_MODE=fake"):
        Settings(app_env="production", sheets_mode="fake").validate_runtime_requirements()

    prod_settings = Settings(
        app_env="production",
        sheets_mode="fake",
        allow_fake_in_production=True,
        frontend_origin="https://survey.mysteward.example",
    )
    prod_client = TestClient(create_app(settings=prod_settings, repository=FakeSheetsRepository()))
    assert prod_client.get("/docs").status_code == 404
    assert prod_client.get("/openapi.json").status_code == 404
    assert prod_client.get("/api/v1/debug/sheets").status_code == 404

    # Non-existent responseId for follow-up -> 409
    missing_followup = prod_client.post(
        "/api/v1/survey/follow-up",
        json={"responseId": str(uuid.uuid4()), "consent": True, "contact": "a@example.com"},
    )
    assert missing_followup.status_code == 409


def test_unlimited_multiselect_seven_options_persisted_without_truncation(
    client: TestClient, fake_repo: FakeSheetsRepository
) -> None:
    seven_improvements = [
        "understand_spending",
        "control_spending",
        "save_consistently",
        "prepare_unexpected",
        "manage_irregular_income",
        "reduce_debt",
        "less_stress",
    ]
    payload = make_valid_submission(
        answer_overrides={
            "needs_desired_improvements": seven_improvements,
            "needs_primary_priority": "less_stress",
        }
    )
    res = client.post("/api/v1/survey/responses", json=payload)
    assert res.status_code == 201

    answer_rows = [
        r
        for r in fake_repo.rows[SHEET_ANSWERS]
        if r[0] == payload["responseId"] and r[2] == "needs_desired_improvements"
    ]
    assert len(answer_rows) == 7
    assert [(r[4], r[5]) for r in answer_rows] == [
        (opt_id, idx) for idx, opt_id in enumerate(seven_improvements, start=1)
    ]
