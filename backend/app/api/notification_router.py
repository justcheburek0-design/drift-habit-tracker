"""Notification API router."""
from fastapi import APIRouter, Depends, Query

from app.core.security import get_current_user
from app.services.notification_service import notification_service

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("")
async def get_notifications(
    unread_only: bool = Query(False),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    user=Depends(get_current_user),
):
    """Get user notifications."""
    notifications = await notification_service.get_notifications(
        user_id=user.id,
        unread_only=unread_only,
        limit=limit,
        offset=offset,
    )
    return {"notifications": notifications}


@router.get("/unread-count")
async def unread_count(user=Depends(get_current_user)):
    """Get unread notification count."""
    count = await notification_service.get_unread_count(user.id)
    return {"count": count}


@router.post("/{notification_id}/read")
async def mark_read(notification_id: int, user=Depends(get_current_user)):
    """Mark notification as read."""
    result = await notification_service.mark_read(notification_id, user.id)
    return result


@router.post("/read-all")
async def mark_all_read(user=Depends(get_current_user)):
    """Mark all notifications as read."""
    result = await notification_service.mark_all_read(user.id)
    return result
