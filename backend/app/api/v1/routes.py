from __future__ import annotations

from typing import Any, Literal

from fastapi import APIRouter, Request, Response, status

from app.core.errors import RateLimitExceededError
from app.schemas.survey import (
    FollowUpSubmissionRequest,
    FollowUpSubmissionResponse,
    HealthDependencies,
    HealthResponse,
    SurveyConfigResponse,
    SurveySubmissionRequest,
    SurveySubmissionResponse,
)
from app.services.submission import SurveySubmissionService


def _client_key(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


def build_v1_router(*, include_debug: bool = False) -> APIRouter:
    router = APIRouter()

    @router.get("/health", response_model=HealthResponse, tags=["system"])
    def get_health(request: Request) -> HealthResponse:
        settings = request.app.state.settings
        repo = request.app.state.repository
        sheets_state = repo.health_status()
        overall: Literal["ok", "degraded"] = "degraded" if sheets_state == "unavailable" else "ok"
        return HealthResponse(
            status=overall,
            service=settings.app_name,
            version=settings.app_version,
            dependencies=HealthDependencies(googleSheets=sheets_state),
        )

    @router.get("/survey/config", response_model=SurveyConfigResponse, tags=["survey"])
    def get_survey_config(request: Request) -> SurveyConfigResponse:
        settings = request.app.state.settings
        return SurveyConfigResponse(
            surveyId=settings.survey_id,
            surveyVersion=settings.survey_version,
            acceptedLanguages=list(settings.accepted_languages),
        )

    @router.post(
        "/survey/responses",
        response_model=SurveySubmissionResponse,
        tags=["survey"],
    )
    def post_survey_response(
        payload: SurveySubmissionRequest,
        request: Request,
        response: Response,
    ) -> SurveySubmissionResponse:
        limiter = request.app.state.survey_rate_limiter
        if not limiter.allow(_client_key(request)):
            raise RateLimitExceededError()

        service: SurveySubmissionService = request.app.state.submission_service
        request_id: str = getattr(request.state, "request_id", "")
        result, is_created = service.submit_response(
            payload,
            request_id=request_id,
            endpoint=str(request.url.path),
        )
        response.status_code = status.HTTP_201_CREATED if is_created else status.HTTP_200_OK
        return result

    @router.post(
        "/survey/follow-up",
        response_model=FollowUpSubmissionResponse,
        tags=["survey"],
    )
    def post_followup_contact(
        payload: FollowUpSubmissionRequest,
        request: Request,
        response: Response,
    ) -> FollowUpSubmissionResponse:
        limiter = request.app.state.followup_rate_limiter
        if not limiter.allow(_client_key(request)):
            raise RateLimitExceededError()

        service: SurveySubmissionService = request.app.state.submission_service
        request_id: str = getattr(request.state, "request_id", "")
        result, is_created = service.submit_followup(
            payload,
            request_id=request_id,
            endpoint=str(request.url.path),
        )
        response.status_code = status.HTTP_201_CREATED if is_created else status.HTTP_200_OK
        return result

    if include_debug:

        @router.get("/debug/sheets", tags=["debug"])
        def get_debug_sheets(request: Request) -> dict[str, Any]:
            repo = request.app.state.repository
            return dict(repo.debug_snapshot())

    return router
