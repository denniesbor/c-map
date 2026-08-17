"""
Role: Runtime settings for the backend.
Description: Loads configuration from the environment through pydantic
settings. DATABASE_URL and SECRET_KEY are required and raise at startup
when absent, so a misconfigured deployment fails loudly instead of
running against a fallback. Token lifetimes default to the values from
SIMPLE_JWT in the legacy Django settings.
Author: Bor
"""

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

LEGACY_ACCESS_LIFETIME_SECONDS = 5 * 3600
LEGACY_REFRESH_LIFETIME_SECONDS = 24 * 3600
DEFAULT_CORS_ORIGINS = ["http://localhost:5175"]
DEFAULT_DATA_DIR = Path(__file__).resolve().parents[2] / "data"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str
    secret_key: str
    access_token_lifetime_seconds: int = LEGACY_ACCESS_LIFETIME_SECONDS
    refresh_token_lifetime_seconds: int = LEGACY_REFRESH_LIFETIME_SECONDS
    cors_origins: list[str] = DEFAULT_CORS_ORIGINS
    data_dir: Path = DEFAULT_DATA_DIR


def get_settings() -> Settings:
    return Settings()
