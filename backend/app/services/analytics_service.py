"""Analytics service — habit statistics and insights."""
from datetime import datetime, timedelta, timezone
from typing import Optional
from sqlalchemy import select, func, and_, case
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import async_session_factory
from app.models import User, Habit, CheckIn, DriftEvent, HabitStatus


class AnalyticsService:
    """Provides analytics and insights for user habits."""

    @staticmethod
    async def get_user_stats(user_id: int) -> dict:
        """Get comprehensive user statistics."""
        async with async_session_factory() as session:
            # Total habits
            habits_result = await session.execute(
                select(func.count(Habit.id)).where(Habit.user_id == user_id)
            )
            total_habits = habits_result.scalar() or 0

            # Active habits
            active_result = await session.execute(
                select(func.count(Habit.id)).where(
                    and_(Habit.user_id == user_id, Habit.status == HabitStatus.ACTIVE)
                )
            )
            active_habits = active_result.scalar() or 0

            # Total check-ins
            checkins_result = await session.execute(
                select(func.count(CheckIn.id)).where(CheckIn.user_id == user_id)
            )
            total_checkins = checkins_result.scalar() or 0

            # Average drift score
            drift_result = await session.execute(
                select(func.avg(Habit.drift_score)).where(
                    and_(Habit.user_id == user_id, Habit.status == HabitStatus.ACTIVE)
                )
            )
            avg_drift = float(drift_result.scalar() or 0)

            # Best streak
            streak_result = await session.execute(
                select(func.max(Habit.best_streak)).where(Habit.user_id == user_id)
            )
            best_streak = streak_result.scalar() or 0

            # Current active streaks
            active_streaks_result = await session.execute(
                select(func.count(Habit.id)).where(
                    and_(Habit.user_id == user_id, Habit.current_streak > 0)
                )
            )
            active_streaks = active_streaks_result.scalar() or 0

            # Check-ins this week
            week_ago = datetime.now(timezone.utc) - timedelta(days=7)
            week_checkins_result = await session.execute(
                select(func.count(CheckIn.id)).where(
                    and_(CheckIn.user_id == user_id, CheckIn.created_at >= week_ago)
                )
            )
            week_checkins = week_checkins_result.scalar() or 0

            # Check-ins this month
            month_ago = datetime.now(timezone.utc) - timedelta(days=30)
            month_checkins_result = await session.execute(
                select(func.count(CheckIn.id)).where(
                    and_(CheckIn.user_id == user_id, CheckIn.created_at >= month_ago)
                )
            )
            month_checkins = month_checkins_result.scalar() or 0

            return {
                "total_habits": total_habits,
                "active_habits": active_habits,
                "total_check_ins": total_checkins,
                "avg_drift": round(avg_drift, 2),
                "best_streak": best_streak,
                "active_streaks": active_streaks,
                "week_check_ins": week_checkins,
                "month_check_ins": month_checkins,
            }

    @staticmethod
    async def get_habit_analytics(habit_id: int, user_id: int) -> dict:
        """Get detailed analytics for a specific habit."""
        async with async_session_factory() as session:
            # Verify ownership
            habit_result = await session.execute(
                select(Habit).where(
                    and_(Habit.id == habit_id, Habit.user_id == user_id)
                )
            )
            habit = habit_result.scalar_one_or_none()
            if not habit:
                raise ValueError("Habit not found")

            # Check-in frequency by day of week
            dow_result = await session.execute(
                select(
                    func.extract("dow", CheckIn.created_at).label("dow"),
                    func.count(CheckIn.id).label("count"),
                )
                .where(CheckIn.habit_id == habit_id)
                .group_by(func.extract("dow", CheckIn.created_at))
                .order_by(func.extract("dow", CheckIn.created_at))
            )
            dow_data = {int(row.dow): row.count for row in dow_result.all()}

            # Recent drift events
            events_result = await session.execute(
                select(DriftEvent)
                .where(DriftEvent.habit_id == habit_id)
                .order_by(DriftEvent.created_at.desc())
                .limit(30)
            )
            events = events_result.scalars().all()

            # Consistency score (check-ins / days since creation)
            days_since_creation = max(
                (datetime.now(timezone.utc) - habit.created_at).days, 1
            )
            consistency = min(habit.total_check_ins / days_since_creation, 1.0)

            # Growth trend (last 7 days vs previous 7 days)
            now = datetime.now(timezone.utc)
            week_ago = now - timedelta(days=7)
            two_weeks_ago = now - timedelta(days=14)

            recent_result = await session.execute(
                select(func.count(CheckIn.id)).where(
                    and_(
                        CheckIn.habit_id == habit_id,
                        CheckIn.created_at >= week_ago,
                    )
                )
            )
            recent_count = recent_result.scalar() or 0

            previous_result = await session.execute(
                select(func.count(CheckIn.id)).where(
                    and_(
                        CheckIn.habit_id == habit_id,
                        CheckIn.created_at >= two_weeks_ago,
                        CheckIn.created_at < week_ago,
                    )
                )
            )
            previous_count = previous_result.scalar() or 0

            trend = recent_count - previous_count

            return {
                "habit_id": habit_id,
                "name": habit.name,
                "drift_score": habit.drift_score,
                "current_streak": habit.current_streak,
                "best_streak": habit.best_streak,
                "total_check_ins": habit.total_check_ins,
                "total_missed": habit.total_missed,
                "consistency": round(consistency, 3),
                "trend": trend,
                "day_of_week_distribution": dow_data,
                "recent_events": [
                    {
                        "type": e.event_type,
                        "delta": e.delta,
                        "before": e.drift_before,
                        "after": e.drift_after,
                        "created_at": e.created_at.isoformat() if e.created_at else None,
                    }
                    for e in events
                ],
            }

    @staticmethod
    async def get_category_breakdown(user_id: int) -> list[dict]:
        """Get habit breakdown by category."""
        async with async_session_factory() as session:
            result = await session.execute(
                select(
                    Habit.category,
                    func.count(Habit.id).label("count"),
                    func.avg(Habit.drift_score).label("avg_drift"),
                    func.sum(Habit.total_check_ins).label("total_checkins"),
                )
                .where(
                    and_(Habit.user_id == user_id, Habit.status == HabitStatus.ACTIVE)
                )
                .group_by(Habit.category)
                .order_by(func.count(Habit.id).desc())
            )
            rows = result.all()
            return [
                {
                    "category": row.category.value if row.category else "unknown",
                    "count": row.count,
                    "avg_drift": round(float(row.avg_drift or 0), 2),
                    "total_checkins": row.total_checkins or 0,
                }
                for row in rows
            ]

    @staticmethod
    async def get_weekly_report(user_id: int) -> dict:
        """Generate a weekly progress report."""
        async with async_session_factory() as session:
            week_ago = datetime.now(timezone.utc) - timedelta(days=7)

            # Daily check-ins for the week
            daily_result = await session.execute(
                select(
                    func.date(CheckIn.created_at).label("date"),
                    func.count(CheckIn.id).label("count"),
                )
                .where(
                    and_(CheckIn.user_id == user_id, CheckIn.created_at >= week_ago)
                )
                .group_by(func.date(CheckIn.created_at))
                .order_by(func.date(CheckIn.created_at))
            )
            daily = [{"date": str(row.date), "count": row.count} for row in daily_result.all()]

            # Habits that need attention (drift < 40)
            at_risk_result = await session.execute(
                select(Habit.name, Habit.drift_score, Habit.current_streak)
                .where(
                    and_(
                        Habit.user_id == user_id,
                        Habit.status == HabitStatus.ACTIVE,
                        Habit.drift_score < 40,
                    )
                )
                .order_by(Habit.drift_score)
            )
            at_risk = [
                {"name": row.name, "drift_score": row.drift_score, "streak": row.current_streak}
                for row in at_risk_result.all()
            ]

            # Top performing habits
            top_result = await session.execute(
                select(Habit.name, Habit.drift_score, Habit.current_streak)
                .where(
                    and_(Habit.user_id == user_id, Habit.status == HabitStatus.ACTIVE)
                )
                .order_by(Habit.drift_score.desc())
                .limit(5)
            )
            top = [
                {"name": row.name, "drift_score": row.drift_score, "streak": row.current_streak}
                for row in top_result.all()
            ]

            return {
                "period": "weekly",
                "daily_check_ins": daily,
                "at_risk_habits": at_risk,
                "top_habits": top,
                "total_check_ins": sum(d["count"] for d in daily),
            }


analytics_service = AnalyticsService()
