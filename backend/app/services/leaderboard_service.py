"""Leaderboard service — global rankings and stats."""
from typing import Optional
from sqlalchemy import select, func, desc, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import async_session_factory
from app.models import User, Habit, CheckIn


class LeaderboardService:
    """Manages global leaderboards and rankings."""

    @staticmethod
    async def get_global_leaderboard(
        sort_by: str = "drift",
        limit: int = 50,
        offset: int = 0,
    ) -> list[dict]:
        """Get global leaderboard sorted by drift, streak, or points."""
        async with async_session_factory() as session:
            if sort_by == "points":
                query = (
                    select(
                        User.id.label("user_id"),
                        User.username,
                        User.display_name,
                        User.total_points,
                    )
                    .where(User.is_active == True)
                    .order_by(desc(User.total_points))
                    .limit(limit)
                    .offset(offset)
                )
                result = await session.execute(query)
                rows = result.all()
                return [
                    {
                        "user_id": row.user_id,
                        "username": row.username,
                        "display_name": row.display_name,
                        "total_points": float(row.total_points or 0),
                        "avg_drift": 0,
                        "best_streak": 0,
                        "total_habits": 0,
                        "active_streaks": 0,
                    }
                    for row in rows
                ]

            elif sort_by == "streak":
                query = (
                    select(
                        User.id.label("user_id"),
                        User.username,
                        User.display_name,
                        User.best_streak,
                    )
                    .where(User.is_active == True)
                    .order_by(desc(User.best_streak))
                    .limit(limit)
                    .offset(offset)
                )
                result = await session.execute(query)
                rows = result.all()
                return [
                    {
                        "user_id": row.user_id,
                        "username": row.username,
                        "display_name": row.display_name,
                        "total_points": 0,
                        "avg_drift": 0,
                        "best_streak": row.best_streak or 0,
                        "total_habits": 0,
                        "active_streaks": 0,
                    }
                    for row in rows
                ]

            else:  # drift — compute from habits
                query = (
                    select(
                        User.id.label("user_id"),
                        User.username,
                        User.display_name,
                        func.coalesce(
                            func.avg(Habit.drift_score), 0
                        ).label("avg_drift"),
                    )
                    .outerjoin(Habit, (Habit.user_id == User.id) & (Habit.status == "active"))
                    .where(User.is_active == True)
                    .group_by(User.id)
                    .order_by(desc(func.coalesce(func.avg(Habit.drift_score), 0)))
                    .limit(limit)
                    .offset(offset)
                )
                result = await session.execute(query)
                rows = result.all()
                return [
                    {
                        "user_id": row.user_id,
                        "username": row.username,
                        "display_name": row.display_name,
                        "total_points": 0,
                        "avg_drift": float(row.avg_drift or 0),
                        "best_streak": 0,
                        "total_habits": 0,
                        "active_streaks": 0,
                    }
                    for row in rows
                ]

    @staticmethod
    async def get_user_rank(user_id: int, sort_by: str = "drift") -> dict:
        """Get a specific user's rank on the global leaderboard."""
        async with async_session_factory() as session:
            if sort_by == "points":
                subq = (
                    select(
                        User.id,
                        func.row_number().over(order_by=desc(User.total_points)).label("rank"),
                    )
                    .where(User.is_active == True)
                    .subquery()
                )
            elif sort_by == "streak":
                subq = (
                    select(
                        User.id,
                        func.row_number().over(order_by=desc(User.best_streak)).label("rank"),
                    )
                    .where(User.is_active == True)
                    .subquery()
                )
            else:
                subq = (
                    select(
                        User.id,
                        func.row_number().over(order_by=desc(User.avg_drift)).label("rank"),
                    )
                    .where(User.is_active == True)
                    .subquery()
                )

            result = await session.execute(
                select(subq.c.rank).where(subq.c.id == user_id)
            )
            rank = result.scalar()
            return {"user_id": user_id, "rank": rank or -1, "sort_by": sort_by}

    @staticmethod
    async def get_around_me(user_id: int, sort_by: str = "drift", window: int = 5) -> list[dict]:
        """Get leaderboard entries around a specific user."""
        async with async_session_factory() as session:
            rank_info = await LeaderboardService.get_user_rank(user_id, sort_by)
            if rank_info["rank"] < 0:
                return []

            offset = max(0, rank_info["rank"] - window - 1)
            return await LeaderboardService.get_global_leaderboard(
                sort_by=sort_by, limit=window * 2 + 1, offset=offset
            )


leaderboard_service = LeaderboardService()
