from __future__ import annotations

from datetime import datetime
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class APIErrorDetail(BaseModel):
    code: str
    message: str
    requestId: str | None = None


class APIErrorResponse(BaseModel):
    error: APIErrorDetail


class HealthDependencies(BaseModel):
    googleSheets: Literal["available", "unavailable", "fake"]


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    service: str
    version: str
    dependencies: HealthDependencies


class SurveyConfigResponse(BaseModel):
    surveyId: str
    surveyVersion: str
    acceptedLanguages: list[str]


class SurveySubmissionRequest(BaseModel):
    """Canonical survey submission payload aligned with the React frontend."""

    model_config = ConfigDict(extra="forbid")

    responseId: UUID
    surveyId: str = Field(min_length=1, max_length=120)
    surveyVersion: str = Field(min_length=1, max_length=32)
    language: Literal["en", "sw"]
    researchConsent: bool
    consentedAt: datetime | None = None
    preferredNamePresent: bool = False
    startedAt: datetime
    completedAt: datetime
    answers: dict[str, Any] = Field(default_factory=dict)


class SurveySubmissionResponse(BaseModel):
    status: Literal["received", "already_received"]
    responseId: str
    receivedAt: str


class FollowUpSubmissionRequest(BaseModel):
    """Separated follow-up contact submission payload."""

    model_config = ConfigDict(extra="forbid")

    responseId: UUID
    consent: bool
    consentedAt: datetime | None = None
    contact: str = Field(min_length=3, max_length=120)


class FollowUpSubmissionResponse(BaseModel):
    status: Literal["received", "already_received"]
    responseId: str
    receivedAt: str
