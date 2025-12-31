"""Application configuration using pydantic-settings."""
from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):    
    # Database
    database_url: str = "postgresql+asyncpg://healthcoach:healthcoach_secret@localhost:5432/healthcoach"
    
    # OpenRouter API
    openrouter_api_key: str = ""
    openrouter_base_url: str = "https://openrouter.ai/api/v1"
    openrouter_model: str = "mistralai/mistral-7b-instruct:free"
    
    # Embedding (using free model)
    embedding_model: str = "openai/text-embedding-ada-002"
    embedding_dimensions: int = 1536
    
    # RAG Settings
    rag_top_k: int = 5
    
    # App Settings
    app_name: str = "AI Health Coach API"
    debug: bool = False
    
    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()
