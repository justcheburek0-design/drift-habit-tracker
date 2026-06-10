"""API router aggregation."""
from fastapi import APIRouter
from app.api.auth_router import router as auth_router
from app.api.habit_router import router as habit_router
from app.api.bet_router import router as bet_router
from app.api.challenge_router import router as challenge_router
from app.api.leaderboard_router import router as leaderboard_router
from app.api.notification_router import router as notification_router
from app.api.analytics_router import router as analytics_router
from app.api.webhook_router import router as webhook_router

api_router = APIRouter()
api_router.include_router(auth_router, prefix="/api/auth", tags=["auth"])
api_router.include_router(habit_router, prefix="/api/habits", tags=["habits"])
api_router.include_router(bet_router, prefix="/api/bets", tags=["bets"])
api_router.include_router(challenge_router, prefix="/api/challenges", tags=["challenges"])
api_router.include_router(leaderboard_router, prefix="/api/leaderboard", tags=["leaderboard"])
api_router.include_router(notification_router, prefix="/api/notifications", tags=["notifications"])
api_router.include_router(analytics_router)
