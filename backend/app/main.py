from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from app.config import settings
from app.database.postgres import engine, Base
from app.routers import auth, emotion, attention, learning, reports, courses, games, curriculum, rewards, therapist
import logging

logger = logging.getLogger(__name__)

# Create tables (only if engine is available)
if engine is not None:
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables created successfully")
    except Exception as e:
        logger.warning(f"Could not create database tables: {e}")
else:
    logger.warning("Database engine not available. Running in demo mode.")

# Initialize FastAPI app
app = FastAPI(
    title=settings.SERVER_NAME,
    description="AI-Powered Emotional Intelligence Learning System for Autism",
    version=settings.SERVER_VERSION,
    docs_url="/api/docs",
    openapi_url="/api/openapi.json"
)

# Middleware
# Ensure frontend origins are allowed during development
allowed = list(dict.fromkeys(list(settings.CORS_ORIGINS) + ["http://127.0.0.1:3000", "http://localhost:3000"]))
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Access-Control-Allow-Origin"],
)

app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["localhost", "127.0.0.1"]
)

# Include routers
app.include_router(auth.router, prefix="/api")
app.include_router(emotion.router, prefix="/api")
app.include_router(attention.router, prefix="/api")
app.include_router(learning.router, prefix="/api")
app.include_router(reports.router, prefix="/api")
app.include_router(courses.router, prefix="/api")
app.include_router(games.router, prefix="/api")
app.include_router(curriculum.router, prefix="/api")
app.include_router(rewards.router, prefix="/api")
app.include_router(therapist.router, prefix="/api")

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Brain-Behavior Smart Learning System API",
        "version": settings.SERVER_VERSION,
        "docs": "/api/docs"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


# Quick debug endpoint for demo signup testing
@app.post('/api/debug/demo-signup')
async def demo_signup():
    from datetime import datetime
    return {
        "id": 0,
        "email": "demo@local.dev",
        "full_name": "Demo User",
        "role": "teacher",
        "is_active": True,
        "created_at": datetime.utcnow().isoformat(),
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
