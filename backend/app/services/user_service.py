"""User service — authentication and user management."""
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models import User
from app.core.security import hash_password, verify_password, create_access_token


class UserService:
    """Service for user management and authentication."""

    @staticmethod
    async def create_user(
        db: AsyncSession,
        username: str,
        email: str,
        password: str,
        display_name: Optional[str] = None,
    ) -> User:
        """Create a new user account."""
        # Check existing
        existing = await db.execute(
            select(User).where(
                (User.username == username) | (User.email == email)
            )
        )
        if existing.scalar_one_or_none():
            raise ValueError("Username or email already exists")

        user = User(
            username=username,
            email=email,
            hashed_password=hash_password(password),
            display_name=display_name or username,
        )
        db.add(user)
        await db.flush()
        await db.refresh(user)
        return user

    @staticmethod
    async def authenticate(
        db: AsyncSession,
        username: str,
        password: str,
    ) -> Optional[dict]:
        """Authenticate a user and return token + user data."""
        result = await db.execute(
            select(User).where(
                (User.username == username) | (User.email == username)
            )
        )
        user = result.scalar_one_or_none()
        
        if not user or not verify_password(password, user.hashed_password):
            return None
        if not user.is_active:
            return None

        token = create_access_token({"sub": str(user.id), "username": user.username})
        return {
            "access_token": token,
            "token_type": "bearer",
            "user": user,
        }

    @staticmethod
    async def get_user(db: AsyncSession, user_id: int) -> Optional[User]:
        """Get user by ID."""
        result = await db.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_user_by_username(db: AsyncSession, username: str) -> Optional[User]:
        """Get user by username."""
        result = await db.execute(select(User).where(User.username == username))
        return result.scalar_one_or_none()

    @staticmethod
    async def update_profile(
        db: AsyncSession,
        user_id: int,
        display_name: Optional[str] = None,
        bio: Optional[str] = None,
        avatar_url: Optional[str] = None,
    ) -> User:
        """Update user profile."""
        user = await UserService.get_user(db, user_id)
        if not user:
            raise ValueError("User not found")
        
        if display_name is not None:
            user.display_name = display_name
        if bio is not None:
            user.bio = bio
        if avatar_url is not None:
            user.avatar_url = avatar_url
        
        await db.flush()
        await db.refresh(user)
        return user

    @staticmethod
    async def get_leaderboard(db: AsyncSession, period: str = "alltime", limit: int = 50) -> list:
        """Get leaderboard sorted by total points."""
        result = await db.execute(
            select(User)
            .where(User.is_active == True)
            .order_by(User.total_points.desc())
            .limit(limit)
        )
        users = result.scalars().all()
        return [
            {
                "rank": i + 1,
                "username": u.username,
                "display_name": u.display_name,
                "total_points": u.total_points,
                "best_streak": u.best_streak,
                "streak_count": u.streak_count,
            }
            for i, u in enumerate(users)
        ]
