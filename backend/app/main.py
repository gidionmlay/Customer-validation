from __future__ import annotations

import uuid
from collections.abc import Awaitable, Callable

from fastapi import FastAPI, Request, Response, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.routes import build_v1_router
from app.core.config import Settings, get_settings
from app.core.errors import AppError, PayloadTooLargeError
from app.core.logging import log_event
from app.core.rate_limit import SlidingWindowRateLimiter
from app.integrations.google_sheets.client import GoogleSheetsRepository
from app.integrations.google_sheets.repository import FakeSheetsRepository, SurveySheetsRepository
from app.schemas.survey import APIErrorDetail, APIErrorResponse
from app.services.submission import SurveySubmissionService


def _create_repository(settings: Settings) -> SurveySheetsRepository:
    if settings.sheets_mode == "google":
        return GoogleSheetsRepository(settings)
    return FakeSheetsRepository()


def create_app(
    *,
    settings: Settings | None = None,
    repository: SurveySheetsRepository | None = None,
) -> FastAPI:
    """Create and configure the My Steward Survey FastAPI application."""
    cfg = settings or get_settings()
    cfg.validate_runtime_requirements()

    docs_url = None if cfg.is_production else "/docs"
    redoc_url = None if cfg.is_production else "/redoc"
    openapi_url = None if cfg.is_production else "/openapi.json"

    application = FastAPI(
        title=cfg.app_name,
        version=cfg.app_version,
        docs_url=docs_url,
        redoc_url=redoc_url,
        openapi_url=openapi_url,
    )

    repo = repository if repository is not None else _create_repository(cfg)
    application.state.settings = cfg
    application.state.repository = repo
    application.state.submission_service = SurveySubmissionService(cfg, repo)
    application.state.survey_rate_limiter = SlidingWindowRateLimiter(
        max_requests=cfg.rate_limit_survey,
        window_seconds=cfg.rate_limit_window_seconds,
    )
    application.state.followup_rate_limiter = SlidingWindowRateLimiter(
        max_requests=cfg.rate_limit_followup,
        window_seconds=cfg.rate_limit_window_seconds,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=cfg.allowed_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "X-Request-ID"],
    )

    @application.middleware("http")
    async def request_context_and_limits(
        request: Request,
        call_next: Callable[[Request], Awaitable[Response]],
    ) -> Response:
        request_id = request.headers.get("x-request-id") or str(uuid.uuid4())
        request.state.request_id = request_id

        content_length = request.headers.get("content-length")
        if content_length is not None:
            try:
                if int(content_length) > cfg.max_request_body_bytes:
                    err = PayloadTooLargeError()
                    return JSONResponse(
                        status_code=err.status_code,
                        content=APIErrorResponse(
                            error=APIErrorDetail(
                                code=err.code,
                                message=err.message,
                                requestId=request_id,
                            )
                        ).model_dump(),
                        headers={"X-Request-ID": request_id},
                    )
            except ValueError:
                pass

        if request.method in {"POST", "PUT", "PATCH"}:
            body = await request.body()
            if len(body) > cfg.max_request_body_bytes:
                err = PayloadTooLargeError()
                return JSONResponse(
                    status_code=err.status_code,
                    content=APIErrorResponse(
                        error=APIErrorDetail(
                            code=err.code,
                            message=err.message,
                            requestId=request_id,
                        )
                    ).model_dump(),
                    headers={"X-Request-ID": request_id},
                )

        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        return response

    @application.exception_handler(AppError)
    async def handle_app_error(request: Request, exc: AppError) -> JSONResponse:
        request_id: str = getattr(request.state, "request_id", str(uuid.uuid4()))
        log_event(
            event="api_error",
            request_id=request_id,
            endpoint=str(request.url.path),
            status="error",
            error_code=exc.code,
        )
        return JSONResponse(
            status_code=exc.status_code,
            content=APIErrorResponse(
                error=APIErrorDetail(
                    code=exc.code,
                    message=exc.message,
                    requestId=request_id,
                )
            ).model_dump(),
            headers={"X-Request-ID": request_id},
        )

    @application.exception_handler(RequestValidationError)
    async def handle_validation_error(
        request: Request,
        exc: RequestValidationError,
    ) -> JSONResponse:
        request_id: str = getattr(request.state, "request_id", str(uuid.uuid4()))
        is_json_decode = any(err.get("type") == "json_invalid" for err in exc.errors())
        status_code = (
            status.HTTP_400_BAD_REQUEST if is_json_decode else status.HTTP_422_UNPROCESSABLE_ENTITY
        )
        code = "MALFORMED_JSON" if is_json_decode else "INVALID_SURVEY_RESPONSE"
        message = (
            "The request body could not be parsed as valid JSON."
            if is_json_decode
            else "Some of the survey information could not be accepted."
        )
        log_event(
            event="validation_failure",
            request_id=request_id,
            endpoint=str(request.url.path),
            status="error",
            error_code=code,
        )
        return JSONResponse(
            status_code=status_code,
            content=APIErrorResponse(
                error=APIErrorDetail(
                    code=code,
                    message=message,
                    requestId=request_id,
                )
            ).model_dump(),
            headers={"X-Request-ID": request_id},
        )

    @application.exception_handler(Exception)
    async def handle_unexpected_error(request: Request, exc: Exception) -> JSONResponse:
        request_id: str = getattr(request.state, "request_id", str(uuid.uuid4()))
        log_event(
            event="internal_error",
            request_id=request_id,
            endpoint=str(request.url.path),
            status="error",
            error_code="INTERNAL_SERVER_ERROR",
        )
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content=APIErrorResponse(
                error=APIErrorDetail(
                    code="INTERNAL_SERVER_ERROR",
                    message="An unexpected error occurred while processing your request.",
                    requestId=request_id,
                )
            ).model_dump(),
            headers={"X-Request-ID": request_id},
        )

    application.include_router(
        build_v1_router(include_debug=not cfg.is_production),
        prefix=cfg.api_v1_prefix,
    )
    return application


app = create_app()
