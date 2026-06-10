"""SQLAlchemy ORM models for Drift."""
import enum
from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, ForeignKey,
    Text, Enum as SAEnum, UniqueConstraint, Index
)
from sqlalchemy.orm import relationship
from app.core.database import Base


class HabitStatus(str, enum.Enum):
    ACTIVE = "active"
    PAUSED = "paused"
    ABANDONED = "abandoned"
    COMPLETED = "completed"


class HabitCategory(str, enum.Enum):
    HEALTH = "health"
    FITNESS = "fitness"
    LEARNING = "learning"
    PRODUCTIVITY = "productivity"
    SOCIAL = "social"
    CREATIVE = "creative"
    FINANCE = "finance"
    MINDFULNESS = "mindfulness"
    CUSTOM = "custom"


class BetStatus(str, enum.Enum):
    PENDING = "pending"
    WON = "won"
    LOST = "lost"
    CANCELLED = "cancelled"


class ChallengeStatus(str, enum.Enum):
    OPEN = "open"
    ACTIVE = "active"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    display_name = Column(String(100), nullable=True)
    bio = Column(Text, nullable=True)
    avatar_url = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)
    total_points = Column(Float, default=0.0)
    total_stakes_won = Column(Float, default=0.0)
    total_stakes_lost = Column(Float, default=0.0)
    streak_count = Column(Integer, default=0)
    best_streak = Column(Integer, default=0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc),
                        onupdate=lambda: datetime.now(timezone.utc))

    habits = relationship("Habit", back_populates="user", cascade="all, delete-orphan")
    check_ins = relationship("CheckIn", back_populates="user", cascade="all, delete-orphan")
    bets = relationship("Bet", back_populates="user", cascade="all, delete-orphan")
    sent_challenges = relationship("Challenge", foreign_keys="Challenge.challenger_id",
                                   back_populates="challenger", cascade="all, delete-orphan")
    received_challenges = relationship("Challenge", foreign_keys="Challenge.challenged_id",
                                       back_populates="challenged")

    __table_args__ = (
        Index("idx_user_points", "total_points"),
    )


class Habit(Base):
    __tablename__ = "habits"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(SAEnum(HabitCategory), default=HabitCategory.CUSTOM)
    status = Column(SAEnum(HabitStatus), default=HabitStatus.ACTIVE)
    
    # Drift mechanics
    drift_score = Column(Float, default=50.0)
    current_streak = Column(Integer, default=0)
    best_streak = Column(Integer, default=0)
    total_check_ins = Column(Integer, default=0)
    total_missed = Column(Integer, default=0)
    
    # Stake mechanics
    stake_amount = Column(Float, default=0.0)
    has_stake = Column(Boolean, default=False)
    
    # Frequency
    target_per_week = Column(Integer, default=7)
    
    # Visual
    color = Column(String(7), default="#6366f1")
    icon = Column(String(50), default="flame")
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc),
                        onupdate=lambda: datetime.now(timezone.utc))
    last_check_in = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="habits")
    check_ins = relationship("CheckIn", back_populates="habit", cascade="all, delete-orphan")
    bets = relationship("Bet", back_populates="habit", cascade="all, delete-orphan")

    __table_args__ = (
        Index("idx_habit_user_status", "user_id", "status"),
        Index("idx_habit_drift", "drift_score"),
    )


class CheckIn(Base):
    __tablename__ = "check_ins"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    habit_id = Column(Integer, ForeignKey("habits.id"), nullable=False)
    points_earned = Column(Float, default=0.0)
    streak_at_checkin = Column(Integer, default=0)
    drift_delta = Column(Float, default=0.0)
    note = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="check_ins")
    habit = relationship("Habit", back_populates="check_ins")

    __table_args__ = (
        Index("idx_checkin_habit_date", "habit_id", "created_at"),
        Index("idx_checkin_user_date", "user_id", "created_at"),
    )


class Bet(Base):
    __tablename__ = "bets"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    habit_id = Column(Integer, ForeignKey("habits.id"), nullable=False)
    amount = Column(Float, nullable=False)
    status = Column(SAEnum(BetStatus), default=BetStatus.PENDING)
    target_days = Column(Integer, default=30)
    completed_days = Column(Integer, default=0)
    missed_days = Column(Integer, default=0)
    deadline = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    resolved_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="bets")
    habit = relationship("Habit", back_populates="bets")

    __table_args__ = (
        Index("idx_bet_user_status", "user_id", "status"),
    )


class Challenge(Base):
    __tablename__ = "challenges"

    id = Column(Integer, primary_key=True, index=True)
    challenger_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    challenged_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    habit_name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(SAEnum(ChallengeStatus), default=ChallengeStatus.OPEN)
    challenger_won = Column(Boolean, nullable=True)
    target_days = Column(Integer, default=30)
    challenger_completed = Column(Integer, default=0)
    challenged_completed = Column(Integer, default=0)
    stake_amount = Column(Float, default=0.0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    resolved_at = Column(DateTime, nullable=True)

    challenger = relationship("User", foreign_keys=[challenger_id], back_populates="sent_challenges")
    challenged = relationship("User", foreign_keys=[challenged_id], back_populates="received_challenges")


class Leaderboard(Base):
    __tablename__ = "leaderboards"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    period = Column(String(20), nullable=False)  # "weekly", "monthly", "alltime"
    points = Column(Float, default=0.0)
    rank = Column(Integer, nullable=True)
    streak_total = Column(Integer, default=0)
    check_in_total = Column(Integer, default=0)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        UniqueConstraint("user_id", "period", name="uq_leaderboard_user_period"),
        Index("idx_leaderboard_period_rank", "period", "rank"),
    )


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    type = Column(String(50), nullable=False)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    data_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        Index("idx_notification_user_read", "user_id", "is_read"),
    )


class DriftEvent(Base):
    __tablename__ = "drift_events"

    id = Column(Integer, primary_key=True, index=True)
    habit_id = Column(Integer, ForeignKey("habits.id"), nullable=False)
    event_type = Column(String(50), nullable=False)  # "growth", "decay", "streak_bonus", "bet_won", "bet_lost"
    drift_before = Column(Float, nullable=False)
    drift_after = Column(Float, nullable=False)
    delta = Column(Float, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        Index("idx_drift_event_habit", "habit_id", "created_at"),
    )
