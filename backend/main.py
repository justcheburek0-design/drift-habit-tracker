"""Main FastAPI application entry point."""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import init_db, close_db
from app.api.auth_router import router as auth_router
from app.api.habit_router import router as habit_router
from app.api.bet_router import router as bet_router
from app.api.challenge_router import router as challenge_router
from app.api.leaderboard_router import router as leaderboard_router
from app.api.notification_router import router as notification_router
from app.api.analytics_router import router as analytics_router
from app.api.webhook_router import router as webhook_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown."""
    await init_db()
    yield
    await close_db()


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Drift — Gamified Habit Tracker with Social Accountability",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router, prefix="/api")
app.include_router(habit_router, prefix="/api")
app.include_router(bet_router, prefix="/api")
app.include_router(challenge_router, prefix="/api")
app.include_router(leaderboard_router, prefix="/api")
app.include_router(notification_router, prefix="/api")
app.include_router(analytics_router, prefix="/api")
app.include_router(webhook_router, prefix="/api")


@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "description": "Drift — Habits that grow and decay",
        "docs": "/docs",
    }
