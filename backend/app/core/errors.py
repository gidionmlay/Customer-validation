from __future__ import annotations

from fastapi import status


class AppError(Exception):
    """Base domain/API error with a safe public code and message."""

    def __init__(
        self,
        *,
        code: str,
        message: str,
        status_code: int = status.HTTP_400_BAD_REQUEST,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code


class ValidationDomainError(AppError):
    def __init__(self, message: str, code: str = "INVALID_SURVEY_RESPONSE") -> None:
        super().__init__(
            code=code,
            message=message,
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        )


class ConflictDomainError(AppError):
    def __init__(self, message: str, code: str = "RESPONSE_CONFLICT") -> None:
        super().__init__(
            code=code,
            message=message,
            status_code=status.HTTP_409_CONFLICT,
        )


class RateLimitExceededError(AppError):
    def __init__(self) -> None:
        super().__init__(
            code="RATE_LIMIT_EXCEEDED",
            message="Too many requests right now. Please wait a moment and try again.",
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        )


class PayloadTooLargeError(AppError):
    def __init__(self) -> None:
        super().__init__(
            code="PAYLOAD_TOO_LARGE",
            message="The submitted request exceeds the maximum allowed size.",
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
        )


class SheetsUnavailableError(AppError):
    def __init__(self) -> None:
        super().__init__(
            code="SHEETS_UNAVAILABLE",
            message="We could not save your response right now. Please try again in a moment.",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )


class SheetsConfigurationError(AppError):
    def __init__(self, detail: str = "Spreadsheet configuration mismatch.") -> None:
        super().__init__(
            code="SHEETS_CONFIGURATION_ERROR",
            message="Survey storage is temporarily misconfigured. Please try again later.",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
        self.internal_detail = detail
