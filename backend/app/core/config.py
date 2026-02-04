from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "CinemaPlanet"
    DATABASE_URL: str = "sqlite:///./data/database.db"  # Default value
    
    # Security
    SECRET_KEY: str = "09d25e094faa6ca2556c818166b7a9563b93f7099f6f0f4caa6cf63b88e8d3e7" 
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # AI (Optional)
    GEMINI_API_KEY: str | None = None

    # Loads values from .env file automatically

    # Loads values from .env file automatically
    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()
