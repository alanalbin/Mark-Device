from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    APP_NAME: str = "Mark Device API"
    CATALOG_REF: str = "E202405"

    # PostgreSQL DSN (supports postgres://, postgresql://, or postgresql+psycopg://)
    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@localhost:5432/markdevice"
    AUTO_SEED: bool = True

    # CORS
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    # Admin auth (set in Render / Vercel Environment Variables — never commit plaintext passwords)
    ADMIN_API_KEY: str = "dev-admin-key-change-me"
    ADMIN_EMAIL: str = ""
    ADMIN_PASSWORD: str = ""

    # Supabase Storage configuration
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""
    SUPABASE_STORAGE_BUCKET: str = "markdevice-images"

    @property
    def normalized_database_url(self) -> str:
        url = self.DATABASE_URL.strip()
        if url.startswith("postgres://"):
            return "postgresql+psycopg://" + url[len("postgres://"):]
        if url.startswith("postgresql://") and "+psycopg" not in url and "+asyncpg" not in url:
            return "postgresql+psycopg://" + url[len("postgresql://"):]
        return url

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def supabase_enabled(self) -> bool:
        return bool(self.SUPABASE_URL.strip() and self.SUPABASE_SERVICE_ROLE_KEY.strip())


@lru_cache
def get_settings() -> Settings:
    return Settings()
