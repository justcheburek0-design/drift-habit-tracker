"""Leaderboard API router."""
from fastapi import APIRouter, Depends, Query

from app.core.security import get_current_user
from app.services.leaderboard_service import leaderboard_service

router = APIRouter(prefix="/leaderboard", tags=["leaderboard"])


@router.get("")
async def global_leaderboard(
    sort: str = Query("drift", regex="^(drift|streak|points)$"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
):
    """Get global leaderboard."""
    leaderboard = await leaderboard_service.get_global_leaderboard(
        sort_by=sort, limit=limit, offset=offset
    )
    return {"leaderboard": leaderboard, "sort_by": sort}


@router.get("/rank")
async def user_rank(
    sort: str = Query("drift", regex="^(drift|streak|points)$"),
    user=Depends(get_current_user),
):
    """Get current user's rank."""
    result = await leaderboard_service.get_user_rank(user.id, sort_by=sort)
    return result


@router.get("/around-me")
async def around_me(
    sort: str = Query("drift", regex="^(drift|streak|points)$"),
    window: int = Query(5, ge=1, le=20),
    user=Depends(get_current_user),
):
    """Get leaderboard entries around current user."""
    result = await leaderboard_service.get_around_me(
        user.id, sort_by=sort, window=window
    )
    return {"leaderboard": result, "sort_by": sort}
