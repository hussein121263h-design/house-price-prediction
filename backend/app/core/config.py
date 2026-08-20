from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    model_path: Path = BASE_DIR / "models" / "house_price.pkl"
    locations_path: Path = BASE_DIR / "models" / "locations.json"
    cors_origins: list[str] = ["http://localhost:5173"]


settings = Settings()
