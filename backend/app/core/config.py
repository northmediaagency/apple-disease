"""
Application configuration using Pydantic Settings.
Loads from environment variables / .env file.
"""

from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # App
    app_name: str = "Apple Disease Detection API"
    app_version: str = "1.0.0"
    debug: bool = False

    # Model
    model_checkpoint_path: str = "./model_weights/best_model"
    hf_model_name: str = "google/vit-base-patch16-224"
    max_file_size_mb: int = 10
    device: str = "auto"  # auto | cpu | cuda | mps

    # CORS — comma-separated string, parsed below
    allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Database
    database_url: str = "sqlite:///./predictions.db"
    enable_db: bool = False

    @property
    def allowed_origins_list(self) -> List[str]:
        return [o.strip() for o in self.allowed_origins.split(",")]

    @property
    def max_file_size_bytes(self) -> int:
        return self.max_file_size_mb * 1024 * 1024


@lru_cache()
def get_settings() -> Settings:
    return Settings()
