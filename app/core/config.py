from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "CinemaPlanet"
    DATABASE_URL: str = "sqlite:///./data/database.db" # Default value
    
    # Loads values from .env file automatically
    model_config = SettingsConfigDict(env_file=".env")

settings = Settings()