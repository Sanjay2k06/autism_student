import os
from dotenv import load_dotenv
from pydantic_settings import BaseSettings
from pydantic import Field, ConfigDict

load_dotenv()


class Settings(BaseSettings):
    model_config = ConfigDict(env_file=".env", case_sensitive=False, extra="ignore")
    
    # Database
    DATABASE_URL: str = Field(default="postgresql://user:password@localhost:5432/autism_student_db")
    
    # JWT
    SECRET_KEY: str = Field(default="your-secret-key-change-in-production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480  # 8 hours
    
    # AI Model paths
    EMOTION_MODEL_PATH: str = Field(default="models/emotion_model.h5")
    ATTENTION_MODEL_PATH: str = Field(default="models/attention_model.h5")
    
    # Server
    SERVER_NAME: str = "Brain-Behavior Smart Learning System"
    SERVER_VERSION: str = "1.0.0"
    
    def __init__(self, **data):
        super().__init__(**data)
        # Initialize CORS_ORIGINS at runtime
        self._cors_origins = None
    
    @property
    def CORS_ORIGINS(self) -> list[str]:
        """Parse CORS origins from environment or use defaults"""
        if self._cors_origins is not None:
            return self._cors_origins
        
        raw = os.getenv("CORS_ORIGINS", "")
        default_origins = [
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:3001",
            "http://127.0.0.1:3001",
            "http://localhost:8000",
            "http://127.0.0.1:8000",
        ]
        
        if not raw:
            self._cors_origins = default_origins
            return default_origins
        
        # Parse as comma-separated string
        if "," in raw:
            origins = [origin.strip() for origin in raw.split(",") if origin.strip()]
            if origins:
                self._cors_origins = origins
                return origins
        
        # Single origin
        if raw.strip():
            self._cors_origins = [raw.strip()]
            return [raw.strip()]
        
        self._cors_origins = default_origins
        return default_origins


settings = Settings()
