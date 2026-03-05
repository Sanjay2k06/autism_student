from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import settings
import logging

logger = logging.getLogger(__name__)

try:
    engine = create_engine(
        settings.DATABASE_URL,
        pool_pre_ping=True,
        pool_size=10,
        max_overflow=20
    )
except Exception as e:
    logger.warning(f"Database connection failed: {e}. Running in demo mode.")
    engine = None

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine) if engine else None

Base = declarative_base()

def get_db():
    """Dependency for getting database session"""
    if SessionLocal is None:
        # Demo mode: yield None
        yield None
        return
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
