from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")

    DATABASE_URL: str = "sqlite:///./savvyspend.db"
    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000"]


settings = Settings()
