"""Habit service — business logic for habit management."""
from datetime import datetime, timezone, timedelta
from typing import Optional, List
from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import (
    Habit, CheckIn, User, DriftEvent, Notification,
    HabitStatus, HabitCategory
)
from app.services.drift_engine import drift_engine
from app.core.config import settings


class HabitService:
    """Service for habit CRUD and drift mechanics."""

    @staticmethod
    async def create_habit(
        db: AsyncSession,
        user_id: int,
        name: str,
        description: Optional[str] = None,
        category: HabitCategory = HabitCategory.CUSTOM,
        target_per_week: int = 7,
        stake_amount: float = 0.0,
        color: str = "#6366f1",
        icon: str = "flame",
    ) -> Habit:
        """Create a new habit for a user."""
        habit = Habit(
            user_id=user_id,
            name=name,
            description=description,
            category=category,
            target_per_week=target_per_week,
            stake_amount=stake_amount if stake_amount > 0 else 0.0,
            has_stake=stake_amount > 0,
            drift_score=50.0,
            color=color,
            icon=icon,
        )
        db.add(habit)
        await db.flush()
        await db.refresh(habit)
        return habit

    @staticmethod
    async def get_habit(db: AsyncSession, habit_id: int, user_id: int) -> Optional[Habit]:
        """Get a specific habit owned by the user."""
        result = await db.execute(
            select(Habit).where(Habit.id == habit_id, Habit.user_id == user_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def list_habits(
        db: AsyncSession,
        user_id: int,
        status: Optional[HabitStatus] = None,
        category: Optional[HabitCategory] = None,
    ) -> List[Habit]:
        """List habits for a user with optional filters."""
        query = select(Habit).where(Habit.user_id == user_id)
        if status:
            query = query.where(Habit.status == status)
        if category:
            query = query.where(Habit.category == category)
        query = query.order_by(Habit.drift_score.desc())
        result = await db.execute(query)
        return list(result.scalars().all())

    @staticmethod
    async def check_in(
        db: AsyncSession,
        user_id: int,
        habit_id: int,
        note: Optional[str] = None,
    ) -> dict:
        """
        Process a habit check-in.
        Returns dict with check-in data, drift changes, and points earned.
        """
        habit = await HabitService.get_habit(db, habit_id, user_id)
        if not habit:
            raise ValueError("Habit not found")
        if habit.status != HabitStatus.ACTIVE:
            raise ValueError(f"Habit is {habit.status.value}, cannot check in")

        old_drift = habit.drift_score
        new_streak = habit.current_streak + 1
        
        # Calculate drift growth
        new_drift = drift_engine.calculate_growth(old_drift, new_streak)
        drift_delta = new_drift - old_drift
        
        # Calculate points
        points = drift_engine.calculate_points(new_drift, new_streak)
        
        # Update streak
        best_streak = max(habit.best_streak, new_streak)
        
        # Update habit
        habit.drift_score = new_drift
        habit.current_streak = new_streak
        habit.total_check_ins += 1
        habit.best_streak = best_streak
        habit.last_check_in = datetime.now(timezone.utc)
        
        # Create check-in record
        check_in = CheckIn(
            user_id=user_id,
            habit_id=habit_id,
            points_earned=points,
            streak_at_checkin=new_streak,
            drift_delta=drift_delta,
            note=note,
        )
        db.add(check_in)
        
        # Create drift event
        drift_event = DriftEvent(
            habit_id=habit_id,
            event_type="growth",
            drift_before=old_drift,
            drift_after=new_drift,
            delta=drift_delta,
        )
        db.add(drift_event)
        
        # Update user points and streak
        await db.flush()
        user_result = await db.execute(select(User).where(User.id == user_id))
        user = user_result.scalar_one()
        user.total_points += points
        user.streak_count = new_streak
        if new_streak > user.best_streak:
            user.best_streak = new_streak
        
        # Check for milestones
        milestones = []
        if new_streak == 7:
            milestones.append("Week warrior! 7-day streak!")
        elif new_streak == 30:
            milestones.append("Monthly master! 30-day streak!")
        elif new_streak == 100:
            milestones.append("Centurion! 100-day streak!")
        
        if new_drift >= 75 and old_drift < 75:
            milestones.append("🌳 Your habit is now deeply rooted!")
        
        # Add milestone notifications
        for msg in milestones:
            notif = Notification(
                user_id=user_id,
                type="milestone",
                title="Milestone Reached!",
                message=msg,
            )
            db.add(notif)
        
        await db.flush()
        
        return {
            "check_in": check_in,
            "habit": habit,
            "drift_delta": drift_delta,
            "points_earned": points,
            "new_streak": new_streak,
            "milestones": milestones,
            "drift_level": drift_engine.get_drift_level(new_drift),
            "emoji": drift_engine.get_drift_emoji(new_drift),
        }

    @staticmethod
    async def process_missed_days(db: AsyncSession) -> List[dict]:
        """
        Process missed days for all active habits.
        Should be run as a scheduled job daily.
        """
        result = await db.execute(
            select(Habit).where(Habit.status == HabitStatus.ACTIVE)
        )
        habits = result.scalars().all()
        processed = []
        
        now = datetime.now(timezone.utc)
        
        for habit in habits:
            if habit.last_check_in is None:
                days_missed = (now - habit.created_at).days
            else:
                days_missed = (now - habit.last_check_in).days
            
            if days_missed <= 0:
                continue
            
            old_drift = habit.drift_score
            new_drift = drift_engine.calculate_batch_decay(old_drift, days_missed)
            delta = new_drift - old_drift
            
            habit.drift_score = new_drift
            habit.current_streak = 0
            habit.total_missed += days_missed
            
            # Record drift event
            event = DriftEvent(
                habit_id=habit.id,
                event_type="decay",
                drift_before=old_drift,
                drift_after=new_drift,
                delta=delta,
            )
            db.add(event)
            
            # Check for cascade warning
            if drift_engine.should_drift_cascade(new_drift) and old_drift >= 10:
                notif = Notification(
                    user_id=habit.user_id,
                    type="cascade_warning",
                    title="⚠️ Habit at Risk!",
                    message=f'Your habit "{habit.name}" drift has fallen to critical levels!',
                    data_json=f'{{"habit_id": {habit.id}, "drift_score": {new_drift}}}',
                )
                db.add(notif)
            
            processed.append({
                "habit_id": habit.id,
                "user_id": habit.user_id,
                "days_missed": days_missed,
                "old_drift": old_drift,
                "new_drift": new_drift,
            })
        
        await db.flush()
        return processed

    @staticmethod
    async def pause_habit(db: AsyncSession, habit_id: int, user_id: int) -> Habit:
        """Pause a habit — stops decay."""
        habit = await HabitService.get_habit(db, habit_id, user_id)
        if not habit:
            raise ValueError("Habit not found")
        habit.status = HabitStatus.PAUSED
        await db.flush()
        return habit

    @staticmethod
    async def resume_habit(db: AsyncSession, habit_id: int, user_id: int) -> Habit:
        """Resume a paused habit."""
        habit = await HabitService.get_habit(db, habit_id, user_id)
        if not habit:
            raise ValueError("Habit not found")
        habit.status = HabitStatus.ACTIVE
        await db.flush()
        return habit

    @staticmethod
    async def abandon_habit(db: AsyncSession, habit_id: int, user_id: int) -> Habit:
        """Mark a habit as abandoned."""
        habit = await HabitService.get_habit(db, habit_id, user_id)
        if not habit:
            raise ValueError("Habit not found")
        habit.status = HabitStatus.ABANDONED
        await db.flush()
        return habit

    @staticmethod
    async def get_stats(db: AsyncSession, user_id: int) -> dict:
        """Get comprehensive stats for a user."""
        habits_result = await db.execute(
            select(Habit).where(
                Habit.user_id == user_id,
                Habit.status == HabitStatus.ACTIVE
            )
        )
        habits = habits_result.scalars().all()
        
        total_habits = len(habits)
        total_check_ins = sum(h.total_check_ins for h in habits)
        avg_drift = sum(h.drift_score for h in habits) / total_habits if total_habits else 0
        active_streaks = sum(1 for h in habits if h.current_streak > 0)
        critical_habits = sum(1 for h in habits if h.drift_score < 20)
        
        return {
            "total_habits": total_habits,
            "total_check_ins": total_check_ins,
            "avg_drift_score": round(avg_drift, 2),
            "active_streaks": active_streaks,
            "critical_habits": critical_habits,
            "habits_by_level": {
                "unbreakable": sum(1 for h in habits if h.drift_score >= 90),
                "deeply_rooted": sum(1 for h in habits if 75 <= h.drift_score < 90),
                "growing": sum(1 for h in habits if 60 <= h.drift_score < 75),
                "developing": sum(1 for h in habits if 40 <= h.drift_score < 60),
                "fragile": sum(1 for h in habits if 20 <= h.drift_score < 40),
                "critical": sum(1 for h in habits if h.drift_score < 20),
            },
        }
