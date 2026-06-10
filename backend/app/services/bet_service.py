"""Bet service — stake-based accountability mechanics."""
from datetime import datetime, timezone, timedelta
from typing import Optional, List
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import Bet, Habit, User, Notification, DriftEvent, BetStatus
from app.services.drift_engine import drift_engine
from app.core.config import settings


class BetService:
    """Service for managing stakes and accountability bets."""

    @staticmethod
    async def place_bet(
        db: AsyncSession,
        user_id: int,
        habit_id: int,
        amount: float,
        target_days: int = 30,
    ) -> Bet:
        """Place a bet on completing a habit for target_days consecutive days."""
        if amount < settings.MIN_STAKE_AMOUNT:
            raise ValueError(f"Minimum stake is {settings.MIN_STAKE_AMOUNT}")
        if amount > settings.MAX_STAKE_AMOUNT:
            raise ValueError(f"Maximum stake is {settings.MAX_STAKE_AMOUNT}")

        # Verify habit exists and belongs to user
        habit_result = await db.execute(
            select(Habit).where(Habit.id == habit_id, Habit.user_id == user_id)
        )
        habit = habit_result.scalar_one_or_none()
        if not habit:
            raise ValueError("Habit not found")

        # Check no existing pending bet
        existing = await db.execute(
            select(Bet).where(
                Bet.habit_id == habit_id,
                Bet.user_id == user_id,
                Bet.status == BetStatus.PENDING,
            )
        )
        if existing.scalar_one_or_none():
            raise ValueError("Already have a pending bet on this habit")

        bet = Bet(
            user_id=user_id,
            habit_id=habit_id,
            amount=amount,
            target_days=target_days,
            deadline=datetime.now(timezone.utc) + timedelta(days=target_days),
        )
        db.add(bet)

        # Update habit stake
        habit.has_stake = True
        habit.stake_amount = amount

        # Create notification
        notif = Notification(
            user_id=user_id,
            type="bet_placed",
            title="🎯 Bet Placed!",
            message=f"You staked ${amount:.2f} on '{habit.name}' for {target_days} days. Don't lose it!",
        )
        db.add(notif)

        await db.flush()
        await db.refresh(bet)
        return bet

    @staticmethod
    async def check_bet_progress(db: AsyncSession, bet_id: int) -> Optional[dict]:
        """Check progress of a specific bet."""
        bet_result = await db.execute(select(Bet).where(Bet.id == bet_id))
        bet = bet_result.scalar_one_or_none()
        if not bet:
            return None

        habit_result = await db.execute(select(Habit).where(Habit.id == bet.habit_id))
        habit = habit_result.scalar_one_or_none()

        return {
            "bet": bet,
            "habit_name": habit.name if habit else "Unknown",
            "progress": f"{bet.completed_days}/{bet.target_days}",
            "success_rate": bet.completed_days / bet.target_days if bet.target_days > 0 else 0,
            "remaining_days": bet.target_days - bet.completed_days,
            "deadline": bet.deadline,
        }

    @staticmethod
    async def check_in_for_bet(db: AsyncSession, bet_id: int, user_id: int) -> dict:
        """Record a check-in toward a bet."""
        bet_result = await db.execute(
            select(Bet).where(Bet.id == bet_id, Bet.user_id == user_id)
        )
        bet = bet_result.scalar_one_or_none()
        if not bet:
            raise ValueError("Bet not found")
        if bet.status != BetStatus.PENDING:
            raise ValueError(f"Bet is {bet.status.value}")

        bet.completed_days += 1
        success_rate = bet.completed_days / bet.target_days

        # Check if target reached
        if bet.completed_days >= bet.target_days:
            bet.status = BetStatus.WON
            bet.resolved_at = datetime.now(timezone.utc)

            # Calculate return
            return_amount = drift_engine.calculate_stake_return(bet.amount, success_rate)

            # Update user stakes won
            user_result = await db.execute(select(User).where(User.id == user_id))
            user = user_result.scalar_one()
            user.total_stakes_won += return_amount

            notif = Notification(
                user_id=user_id,
                type="bet_won",
                title="🎉 Bet Won!",
                message=f"Completed your {bet.target_days}-day bet! Won ${return_amount:.2f}!",
            )
            db.add(notif)

            # Drift event
            event = DriftEvent(
                habit_id=bet.habit_id,
                event_type="bet_won",
                drift_before=0,
                drift_after=0,
                delta=0,
            )
            db.add(event)

        await db.flush()
        return {
            "status": bet.status.value,
            "completed_days": bet.completed_days,
            "target_days": bet.target_days,
            "success_rate": success_rate,
        }

    @staticmethod
    async def forfeit_bet(db: AsyncSession, bet_id: int, user_id: int) -> Bet:
        """Forfeit a pending bet."""
        bet_result = await db.execute(
            select(Bet).where(Bet.id == bet_id, Bet.user_id == user_id)
        )
        bet = bet_result.scalar_one_or_none()
        if not bet:
            raise ValueError("Bet not found")
        if bet.status != BetStatus.PENDING:
            raise ValueError(f"Cannot forfeit a {bet.status.value} bet")

        bet.status = BetStatus.LOST
        bet.resolved_at = datetime.now(timezone.utc)

        # Update user stakes lost
        user_result = await db.execute(select(User).where(User.id == user_id))
        user = user_result.scalar_one()
        user.total_stakes_lost += bet.amount

        # Drift event
        event = DriftEvent(
            habit_id=bet.habit_id,
            event_type="bet_lost",
            drift_before=0,
            drift_after=0,
            delta=0,
        )
        db.add(event)

        notif = Notification(
            user_id=user_id,
            type="bet_lost",
            title="💸 Bet Lost",
            message=f"Lost ${bet.amount:.2f} stake. Learn from it and try again!",
        )
        db.add(notif)

        await db.flush()
        return bet

    @staticmethod
    async def get_user_bets(
        db: AsyncSession, user_id: int, status: Optional[BetStatus] = None
    ) -> List[Bet]:
        """Get all bets for a user."""
        query = select(Bet).where(Bet.user_id == user_id)
        if status:
            query = query.where(Bet.status == status)
        query = query.order_by(Bet.created_at.desc())
        result = await db.execute(query)
        return list(result.scalars().all())

    @staticmethod
    async def process_expired_bets(db: AsyncSession) -> List[dict]:
        """Process bets that have passed their deadline. Run as scheduled job."""
        now = datetime.now(timezone.utc)
        result = await db.execute(
            select(Bet).where(
                Bet.status == BetStatus.PENDING,
                Bet.deadline < now,
            )
        )
        expired = result.scalars().all()
        processed = []

        for bet in expired:
            success_rate = bet.completed_days / bet.target_days if bet.target_days > 0 else 0
            if success_rate >= 0.8:
                bet.status = BetStatus.WON
            else:
                bet.status = BetStatus.LOST
                # Deduct stake
                user_result = await db.execute(select(User).where(User.id == bet.user_id))
                user = user_result.scalar_one()
                user.total_stakes_lost += bet.amount

            bet.resolved_at = now

            notif = Notification(
                user_id=bet.user_id,
                type="bet_expired",
                title="Bet Expired",
                message=f'Your bet {"won" if bet.status == BetStatus.WON else "lost"}! '
                        f'Completed {bet.completed_days}/{bet.target_days} days.',
            )
            db.add(notif)

            processed.append({
                "bet_id": bet.id,
                "status": bet.status.value,
                "success_rate": success_rate,
            })

        await db.flush()
        return processed
