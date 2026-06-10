"""Notification service — in-app notifications and alerts."""
import json
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import select, update, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import async_session_factory
from app.models import Notification, User


class NotificationService:
    """Manages user notifications."""

    @staticmethod
    async def create_notification(
        user_id: int,
        notification_type: str,
        title: str,
        message: str,
        data: Optional[dict] = None,
    ) -> dict:
        """Create a new notification."""
        async with async_session_factory() as session:
            notification = Notification(
                user_id=user_id,
                type=notification_type,
                title=title,
                message=message,
                data_json=json.dumps(data) if data else None,
                is_read=False,
                created_at=datetime.now(timezone.utc),
            )
            session.add(notification)
            await session.commit()
            await session.refresh(notification)
            return {
                "id": notification.id,
                "type": notification.type,
                "title": notification.title,
                "message": notification.message,
                "is_read": notification.is_read,
                "created_at": notification.created_at.isoformat(),
            }

    @staticmethod
    async def get_notifications(
        user_id: int,
        unread_only: bool = False,
        limit: int = 50,
        offset: int = 0,
    ) -> list[dict]:
        """Get user notifications."""
        async with async_session_factory() as session:
            query = select(Notification).where(Notification.user_id == user_id)
            if unread_only:
                query = query.where(Notification.is_read == False)
            query = query.order_by(Notification.created_at.desc()).limit(limit).offset(offset)
            result = await session.execute(query)
            notifications = result.scalars().all()
            return [
                {
                    "id": n.id,
                    "type": n.type,
                    "title": n.title,
                    "message": n.message,
                    "data": json.loads(n.data_json) if n.data_json else {},
                    "is_read": n.is_read,
                    "created_at": n.created_at.isoformat() if n.created_at else None,
                }
                for n in notifications
            ]

    @staticmethod
    async def mark_read(notification_id: int, user_id: int) -> dict:
        """Mark a notification as read."""
        async with async_session_factory() as session:
            await session.execute(
                update(Notification)
                .where(
                    and_(
                        Notification.id == notification_id,
                        Notification.user_id == user_id,
                    )
                )
                .values(is_read=True)
            )
            await session.commit()
            return {"status": "marked_read"}

    @staticmethod
    async def mark_all_read(user_id: int) -> dict:
        """Mark all notifications as read."""
        async with async_session_factory() as session:
            await session.execute(
                update(Notification)
                .where(
                    and_(
                        Notification.user_id == user_id,
                        Notification.is_read == False,
                    )
                )
                .values(is_read=True)
            )
            await session.commit()
            return {"status": "all_marked_read"}

    @staticmethod
    async def get_unread_count(user_id: int) -> int:
        """Get count of unread notifications."""
        async with async_session_factory() as session:
            result = await session.execute(
                select(Notification).where(
                    and_(
                        Notification.user_id == user_id,
                        Notification.is_read == False,
                    )
                )
            )
            return len(result.scalars().all())

    @staticmethod
    async def notify_drift_milestone(user_id: int, habit_name: str, level: str) -> dict:
        """Send drift level milestone notification."""
        return await NotificationService.create_notification(
            user_id=user_id,
            notification_type="drift_milestone",
            title=f"Habit Reached {level}!",
            message=f"Your habit '{habit_name}' has reached {level} level.",
            data={"habit_name": habit_name, "level": level},
        )

    @staticmethod
    async def notify_streak_warning(user_id: int, habit_name: str, days_left: int) -> dict:
        """Send streak decay warning."""
        return await NotificationService.create_notification(
            user_id=user_id,
            notification_type="streak_warning",
            title="Streak Decay Warning",
            message=f"Your habit '{habit_name}' will start decaying in {days_left} days.",
            data={"habit_name": habit_name, "days_left": days_left},
        )

    @staticmethod
    async def notify_bet_result(user_id: int, bet_title: str, won: bool, amount: float) -> dict:
        """Send bet result notification."""
        if won:
            return await NotificationService.create_notification(
                user_id=user_id,
                notification_type="bet_won",
                title="Bet Won!",
                message=f"You won '{bet_title}' and earned ${amount:.2f}!",
                data={"bet_title": bet_title, "amount": amount},
            )
        else:
            return await NotificationService.create_notification(
                user_id=user_id,
                notification_type="bet_lost",
                title="Bet Lost",
                message=f"You lost '{bet_title}' and forfeited ${amount:.2f}.",
                data={"bet_title": bet_title, "amount": amount},
            )


notification_service = NotificationService()
