"""Application configuration via environment variables."""
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    APP_NAME: str = "Drift"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    SECRET_KEY: str = "change-me-in-production-secret-key-2026"

    DATABASE_URL: str = "sqlite+aiosqlite:///./drift.db"
    REDIS_URL: str = "redis://localhost:6379/0"

    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7
    ALGORITHM: str = "HS256"

    CORS_ORIGINS: List[str] = ["*"]

    MIN_STAKE_AMOUNT: float = 5.0
    MAX_STAKE_AMOUNT: float = 500.0
    DEFAULT_STAKE_AMOUNT: float = 10.0

    DRIFT_DECAY_RATE: float = 0.05
    DRIFT_GROWTH_RATE: float = 0.1
    MAX_DRIFT_SCORE: float = 100.0
    MIN_DRIFT_SCORE: float = 0.0
    STREAK_BONUS_MULTIPLIER: float = 1.5

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
