from __future__ import annotations

import uuid
from datetime import UTC, datetime, timedelta
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.integrations.google_sheets.repository import FakeSheetsRepository
from app.main import create_app
from app.models.survey_catalog import FREQUENCY_ITEMS


def make_valid_submission(
    *,
    response_id: str | None = None,
    overrides: dict[str, Any] | None = None,
    answer_overrides: dict[str, Any] | None = None,
) -> dict[str, Any]:
    now = datetime.now(UTC)
    started = now - timedelta(minutes=6)

    answers: dict[str, Any] = {
        "profile_age_group": "25_34",
        "profile_current_activity": "student",
        "profile_location": "Dar es Salaam",
        "profile_income_sources": ["student_allowance", "family_support"],
        "profile_monthly_money_range": "100k_249k",
        "profile_income_predictability": "changes_sometimes",
        **{f"experience_frequency_30d_{item}": "two_to_three" for item in FREQUENCY_ITEMS},
        "experience_primary_challenge": "consistent_saving",
        "experience_primary_challenge_severity": 4,
        "experience_consequences_30d": ["could_not_save", "felt_stressed"],
        "experience_recent_story": "Unexpected bus fare and medical expenses.",
        "behaviour_tracking_methods": ["in_head", "notebook"],
        "behaviour_current_method_effectiveness": "works_sometimes",
        "behaviour_method_difficulties": ["forget_to_track", "no_future_prep"],
        "behaviour_improvement_attempts": "yes_struggled",
        "needs_desired_improvements": [
            "save_consistently",
            "understand_spending",
            "less_stress",
        ],
        "needs_primary_priority": "save_consistently",
        "needs_urgency": "asap",
        "needs_financial_wellbeing_meaning": "Peace of mind every month.",
        "commercial_paid_financial_support": "no",
        "commercial_monthly_price": "1000_2999",
        "followup_interest": "yes",
    }
    if answer_overrides:
        for k, v in answer_overrides.items():
            if v is None:
                answers.pop(k, None)
            else:
                answers[k] = v

    payload: dict[str, Any] = {
        "responseId": response_id or str(uuid.uuid4()),
        "surveyId": "my-steward-financial-discovery",
        "surveyVersion": "2.0.0",
        "language": "en",
        "researchConsent": True,
        "consentedAt": started.isoformat(),
        "preferredNamePresent": True,
        "startedAt": started.isoformat(),
        "completedAt": now.isoformat(),
        "answers": answers,
    }
    if overrides:
        payload.update(overrides)
    return payload


@pytest.fixture
def fake_repo() -> FakeSheetsRepository:
    return FakeSheetsRepository()


@pytest.fixture
def test_settings() -> Settings:
    return Settings(
        app_env="test",
        frontend_origin="http://localhost:5173",
        sheets_mode="fake",
        rate_limit_survey=30,
        rate_limit_followup=20,
        rate_limit_window_seconds=60,
    )


@pytest.fixture
def client(test_settings: Settings, fake_repo: FakeSheetsRepository) -> TestClient:
    app = create_app(settings=test_settings, repository=fake_repo)
    return TestClient(app)
