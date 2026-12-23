from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):

    # App
    APP_NAME: str = "pantrilo"
    DEBUG: bool = False

    # Gemini API
    # GEMINI_API_KEY: str
    GEMINI_LLM_MODEL: str = 'gemini-2.5-flash'

    # Database
    # DATABASE_URL: str

    # JWT Auth
    # JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRY_MINUTES: int = 60 * 24

    # CORS
    ALLOWED_ORIGINS: list[str] = [
        'http://localhost:5173',            # VITE dev server
        # Add deployment url for frontend
    ]

    class Config:
        env_file = '.env'
        env_file_encoding = 'utf-8'

    
@lru_cache
def get_settings() -> Settings:
    return Settings()