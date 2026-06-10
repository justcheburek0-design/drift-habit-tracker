"""Challenge service — group challenges and competitions."""
from datetime import datetime, timedelta, timezone
from typing import Optional
from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import async_session_factory
from app.models import Challenge, ChallengeStatus, User, Habit, CheckIn


class ChallengeService:
    """Manages challenges between users."""

    @staticmethod
    async def create_challenge(
        challenger_id: int,
        challenged_id: int,
        habit_name: str,
        description: str = "",
        target_days: int = 30,
        stake_amount: float = 0,
    ) -> dict:
        """Create a new 1v1 challenge."""
        async with async_session_factory() as session:
            challenge = Challenge(
                challenger_id=challenger_id,
                challenged_id=challenged_id,
                habit_name=habit_name,
                description=description,
                target_days=target_days,
                stake_amount=stake_amount,
                status=ChallengeStatus.OPEN,
                created_at=datetime.now(timezone.utc),
            )
            session.add(challenge)
            await session.commit()
            await session.refresh(challenge)
            return {
                "id": challenge.id,
                "habit_name": challenge.habit_name,
                "status": challenge.status.value,
                "target_days": challenge.target_days,
            }

    @staticmethod
    async def accept_challenge(challenge_id: int, user_id: int) -> dict:
        """Accept a challenge (by the challenged user)."""
        async with async_session_factory() as session:
            result = await session.execute(
                select(Challenge).where(Challenge.id == challenge_id)
            )
            challenge = result.scalar_one_or_none()
            if not challenge:
                raise ValueError("Challenge not found")
            if challenge.challenged_id != user_id:
                raise ValueError("Only the challenged user can accept")
            if challenge.status != ChallengeStatus.OPEN:
                raise ValueError("Challenge is not open")

            challenge.status = ChallengeStatus.ACTIVE
            await session.commit()
            return {"status": "accepted", "challenge_id": challenge_id}

    @staticmethod
    async def update_progress(challenge_id: int, user_id: int, completed: int = 1) -> dict:
        """Update challenge progress for a participant."""
        async with async_session_factory() as session:
            result = await session.execute(
                select(Challenge).where(Challenge.id == challenge_id)
            )
            challenge = result.scalar_one_or_none()
            if not challenge:
                raise ValueError("Challenge not found")

            if challenge.challenger_id == user_id:
                challenge.challenger_completed += completed
            elif challenge.challenged_id == user_id:
                challenge.challenged_completed += completed
            else:
                raise ValueError("User is not a participant")

            await session.commit()
            return {
                "status": "updated",
                "challenger_completed": challenge.challenger_completed,
                "challenged_completed": challenge.challenged_completed,
            }

    @staticmethod
    async def get_challenge(challenge_id: int) -> Optional[dict]:
        """Get challenge details."""
        async with async_session_factory() as session:
            result = await session.execute(
                select(Challenge).where(Challenge.id == challenge_id)
            )
            c = result.scalar_one_or_none()
            if not c:
                return None
            return {
                "id": c.id,
                "challenger_id": c.challenger_id,
                "challenged_id": c.challenged_id,
                "habit_name": c.habit_name,
                "description": c.description,
                "status": c.status.value,
                "target_days": c.target_days,
                "challenger_completed": c.challenger_completed,
                "challenged_completed": c.challenged_completed,
                "stake_amount": c.stake_amount,
                "challenger_won": c.challenger_won,
                "created_at": c.created_at.isoformat() if c.created_at else None,
            }

    @staticmethod
    async def list_challenges(
        user_id: Optional[int] = None,
        status: Optional[str] = None,
        limit: int = 20,
        offset: int = 0,
    ) -> list[dict]:
        """List challenges."""
        async with async_session_factory() as session:
            query = select(Challenge)
            if user_id:
                query = query.where(
                    (Challenge.challenger_id == user_id) | (Challenge.challenged_id == user_id)
                )
            if status:
                query = query.where(Challenge.status == status)
            query = query.order_by(Challenge.created_at.desc()).limit(limit).offset(offset)
            result = await session.execute(query)
            challenges = result.scalars().all()
            return [
                {
                    "id": c.id,
                    "challenger_id": c.challenger_id,
                    "challenged_id": c.challenged_id,
                    "habit_name": c.habit_name,
                    "description": c.description,
                    "status": c.status.value,
                    "target_days": c.target_days,
                    "challenger_completed": c.challenger_completed,
                    "challenged_completed": c.challenged_completed,
                    "stake_amount": c.stake_amount,
                    "challenger_won": c.challenger_won,
                    "created_at": c.created_at.isoformat() if c.created_at else None,
                }
                for c in challenges
            ]

    @staticmethod
    async def resolve_challenge(challenge_id: int) -> dict:
        """Resolve a challenge and determine winner."""
        async with async_session_factory() as session:
            result = await session.execute(
                select(Challenge).where(Challenge.id == challenge_id)
            )
            challenge = result.scalar_one_or_none()
            if not challenge:
                raise ValueError("Challenge not found")

            challenge.status = ChallengeStatus.COMPLETED
            challenge.resolved_at = datetime.now(timezone.utc)

            if challenge.challenger_completed > challenge.challenged_completed:
                challenge.challenger_won = True
            elif challenge.challenged_completed > challenge.challenger_completed:
                challenge.challenger_won = False
            else:
                challenge.challenger_won = None  # draw

            await session.commit()
            return {
                "status": "completed",
                "challenge_id": challenge_id,
                "challenger_won": challenge.challenger_won,
                "challenger_completed": challenge.challenger_completed,
                "challenged_completed": challenge.challenged_completed,
            }


challenge_service = ChallengeService()
