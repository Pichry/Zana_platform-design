"""Centralized, validated application configuration.

All runtime configuration flows through a single `Settings` object sourced from
environment variables (optionally loaded from a local `.env` file that is never
committed - see `.gitignore`). Validation happens once, at process startup, so a
misconfigured deployment fails fast instead of surfacing confusing errors deep in
a request path.
"""

from __future__ import annotations

from enum import Enum
from functools import lru_cache
from pathlib import Path

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class AppEnv(str, Enum):
    DEVELOPMENT = "development"
    STAGING = "staging"
    PRODUCTION = "production"


class LogLevel(str, Enum):
    DEBUG = "DEBUG"
    INFO = "INFO"
    WARNING = "WARNING"
    ERROR = "ERROR"


class Settings(BaseSettings):
    """Validated environment configuration.

    Instantiating this class with missing/invalid required values raises a
    `pydantic.ValidationError` immediately - see `get_settings()`.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    app_env: AppEnv = AppEnv.DEVELOPMENT
    log_level: LogLevel = LogLevel.INFO

    api_host: str = "0.0.0.0"
    api_port: int = Field(default=8000, ge=1, le=65535)

    allowed_origins: str = "http://localhost:5173,http://localhost:8443"

    # Firebase integration is OFF by default. This service never talks to a
    # live Firebase project unless explicitly enabled with a valid
    # credentials file - see `integrations/firebase/`.
    firebase_enabled: bool = False
    firebase_project_id: str | None = None
    firebase_credentials_path: str | None = None

    model_store_dir: Path = Path("./models_store")
    data_dir: Path = Path("./data")

    max_request_body_bytes: int = Field(default=2_000_000, ge=1)

    @property
    def allowed_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.allowed_origins.split(",") if origin.strip()]

    @property
    def is_production(self) -> bool:
        return self.app_env is AppEnv.PRODUCTION

    @field_validator("firebase_credentials_path")
    @classmethod
    def _no_inline_credentials(cls, value: str | None) -> str | None:
        if value and value.strip().startswith("{"):
            raise ValueError(
                "FIREBASE_CREDENTIALS_PATH must be a file path, not inline JSON. "
                "Never paste service-account JSON directly into an environment variable."
            )
        return value

    @model_validator(mode="after")
    def _validate_firebase_config(self) -> Settings:
        if self.firebase_enabled:
            if not self.firebase_project_id:
                raise ValueError(
                    "FIREBASE_ENABLED=true requires FIREBASE_PROJECT_ID to be set."
                )
            if not self.firebase_credentials_path:
                raise ValueError(
                    "FIREBASE_ENABLED=true requires FIREBASE_CREDENTIALS_PATH to be set. "
                    "This service will not silently fall back to Application Default "
                    "Credentials to avoid accidentally touching a live project."
                )
            if not Path(self.firebase_credentials_path).exists():
                raise ValueError(
                    f"FIREBASE_CREDENTIALS_PATH does not exist: {self.firebase_credentials_path}"
                )
        return self


@lru_cache
def get_settings() -> Settings:
    """Return the process-wide, validated settings singleton.

    Cached so validation (and any file-existence checks) runs once per process.
    Tests should call `get_settings.cache_clear()` after monkeypatching env vars.
    """

    return Settings()
