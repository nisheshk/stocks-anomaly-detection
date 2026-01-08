"""Configuration settings for the Stock Anomaly Detection API."""

import os
from typing import Optional
from pydantic import BaseSettings


class Settings(BaseSettings):
    """Application settings."""
    
    # API Settings
    API_V1_PREFIX: str = "/api/v1"
    PROJECT_NAME: str = "Stock Anomaly Detection API"
    VERSION: str = "1.0.0"
    DESCRIPTION: str = "Real-time stock trading anomaly detection system"
    
    # Database
    DATABASE_URL: Optional[str] = os.getenv("DATABASE_URL")
    NEON_DATABASE_URL: Optional[str] = os.getenv("NEON_DATABASE_URL")
    
    # Authentication
    NEON_AUTH_URL: Optional[str] = os.getenv("NEON_AUTH_URL")
    JWT_SECRET_KEY: Optional[str] = os.getenv("JWT_SECRET_KEY", "your-secret-key")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # CORS
    ALLOWED_HOSTS: list[str] = ["*"]
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://localhost:3001", 
        "https://your-frontend-domain.com"
    ]
    
    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 100
    
    # Logging
    LOG_LEVEL: str = "INFO"
    
    # External Services
    DATABRICKS_WORKSPACE_URL: Optional[str] = os.getenv("DATABRICKS_WORKSPACE_URL")
    DATABRICKS_ACCESS_TOKEN: Optional[str] = os.getenv("DATABRICKS_ACCESS_TOKEN")
    
    # Spark/Delta Lake
    DELTA_LAKE_PATH: Optional[str] = os.getenv("DELTA_LAKE_PATH")
    
    # AI/ML
    OPENAI_API_KEY: Optional[str] = os.getenv("OPENAI_API_KEY")
    
    # Monitoring
    ENABLE_METRICS: bool = True
    SENTRY_DSN: Optional[str] = os.getenv("SENTRY_DSN")
    
    class Config:
        env_file = ".env"


# Global settings instance
settings = Settings()