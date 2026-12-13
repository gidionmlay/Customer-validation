from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Centralized, environment-driven backend configuration."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_env: Literal["development", "test", "production"] = "development"
    app_name: str = "my-steward-survey-api"
    app_version: str = "1.0.0"
    api_v1_prefix: str = "/api/v1"

    frontend_origin: str = "http://localhost:5173"

    sheets_mode: Literal["fake", "google"] = "fake"
    allow_fake_in_production: bool = False

    google_sheets_spreadsheet_id: str = ""
    google_service_account_json: str = ""
    google_service_account_file: str = ""

    survey_id: str = "my-steward-financial-discovery"
    survey_version: str = "2.0.0"
    accepted_languages: tuple[str, ...] = ("en", "sw")

    max_request_body_bytes: int = 65_536
    rate_limit_survey: int = 30
    rate_limit_followup: int = 20
    rate_limit_window_seconds: int = 60

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.frontend_origin.split(",") if origin.strip()]

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"

    @property
    def is_development(self) -> bool:
        return self.app_env == "development"

    def validate_runtime_requirements(self) -> None:
        """Fail fast at startup if required production or Google Sheets settings are invalid."""
        if self.is_production:
            if "*" in self.allowed_origins:
                raise ValueError("Wildcard CORS origin '*' is forbidden in production.")
            if self.sheets_mode == "fake" and not self.allow_fake_in_production:
                raise ValueError(
                    "SHEETS_MODE=fake is forbidden in production unless "
                    "ALLOW_FAKE_IN_PRODUCTION=true is explicitly set."
                )

        if self.sheets_mode == "google":
            if not self.google_sheets_spreadsheet_id.strip():
                raise ValueError(
                    "GOOGLE_SHEETS_SPREADSHEET_ID is required when SHEETS_MODE=google."
                )
            if (
                not self.google_service_account_json.strip()
                and not self.google_service_account_file.strip()
            ):
                raise ValueError(
                    "Either GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_SERVICE_ACCOUNT_FILE "
                    "is required when SHEETS_MODE=google."
                )


@lru_cache
def get_settings() -> Settings:
    return Settings()
