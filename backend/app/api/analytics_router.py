"""Analytics API router."""
from fastapi import APIRouter, Depends, HTTPException

from app.core.security import get_current_user
from app.services.analytics_service import analytics_service

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/stats")
async def get_stats(current_user=Depends(get_current_user)):
    """Get comprehensive user statistics."""
    stats = await analytics_service.get_user_stats(current_user.id)
    return {"data": stats}


@router.get("/habits/{habit_id}")
async def get_habit_analytics(habit_id: int, current_user=Depends(get_current_user)):
    """Get detailed analytics for a specific habit."""
    try:
        analytics = await analytics_service.get_habit_analytics(habit_id, current_user.id)
        return {"data": analytics}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/categories")
async def get_category_breakdown(current_user=Depends(get_current_user)):
    """Get habit breakdown by category."""
    breakdown = await analytics_service.get_category_breakdown(current_user.id)
    return {"data": breakdown}


@router.get("/weekly-report")
async def get_weekly_report(current_user=Depends(get_current_user)):
    """Generate a weekly progress report."""
    report = await analytics_service.get_weekly_report(current_user.id)
    return {"data": report}
