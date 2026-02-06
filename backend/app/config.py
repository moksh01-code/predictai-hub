import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Application
    app_name: str = "PredictAI Hub"
    debug: bool = False

    # Database
    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/predictai_hub"

    # Redis
    redis_url: str = "redis://localhost:6379/0"

    # Auth
    secret_key: str = "change-me-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440  # 24 hours

    # Stripe
    stripe_api_key: str = ""
    stripe_webhook_secret: str = ""

    # Platform API URLs
    polymarket_api_url: str = "https://gamma-api.polymarket.com"
    kalshi_api_url: str = "https://api.kalshi.com/trade-api/v2"
    manifold_api_url: str = "https://api.manifold.markets/v0"

    # CORS
    cors_origins: list[str] = ["http://localhost:3000", "https://predictai.io"]

    class Config:
        env_file = ".env"


settings = Settings()
