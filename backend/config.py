from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache

class Settings(BaseSettings):

    # App
    APP_NAME: str = "pantrilo"
    DEBUG: bool = False

    # Gemini API
    # GEMINI_API_KEY: str
    GEMINI_LLM_MODEL: str = 'gemini-2.5-flash'

    #  Supabase
    SUPABASE_URL: str
    SUPABASE_KEY: str

    # CORS
    ALLOWED_ORIGINS: list[str] = [
        'http://localhost:5173',            # VITE dev server
        # Add deployment url for frontend
    ]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    
@lru_cache
def get_settings() -> Settings:
    return Settings()