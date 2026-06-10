"""Habit routes."""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional, List
from app.core.database import get_db
from app.api.auth_router import get_current_user, _user_to_response
from app.services.habit_service import HabitService
from app.models import User, HabitStatus, HabitCategory

router = APIRouter(prefix="/habits", tags=["habits"])


class CreateHabitRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    category: str = "custom"
    target_per_week: int = Field(default=7, ge=1, le=7)
    stake_amount: float = Field(default=0.0, ge=0)
    color: str = "#6366f1"
    icon: str = "flame"


class CheckInRequest(BaseModel):
    note: Optional[str] = None


class HabitResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    category: str
    status: str
    drift_score: float
    current_streak: int
    best_streak: int
    total_check_ins: int
    total_missed: int
    stake_amount: float
    has_stake: bool
    target_per_week: int
    color: str
    icon: str
    drift_level: str
    drift_emoji: str
    decay_estimate: int
    growth_estimate: int
    created_at: str
    last_check_in: Optional[str]


class CheckInResponse(BaseModel):
    habit_id: int
    drift_delta: float
    points_earned: float
    new_streak: int
    drift_level: str
    drift_emoji: str
    milestones: List[str]


def _habit_to_response(habit) -> HabitResponse:
    from app.services.drift_engine import drift_engine
    return HabitResponse(
        id=habit.id,
        name=habit.name,
        description=habit.description,
        category=habit.category.value if hasattr(habit.category, 'value') else str(habit.category),
        status=habit.status.value if hasattr(habit.status, 'value') else str(habit.status),
        drift_score=habit.drift_score,
        current_streak=habit.current_streak,
        best_streak=habit.best_streak,
        total_check_ins=habit.total_check_ins,
        total_missed=habit.total_missed,
        stake_amount=habit.stake_amount,
        has_stake=habit.has_stake,
        target_per_week=habit.target_per_week,
        color=habit.color,
        icon=habit.icon,
        drift_level=drift_engine.get_drift_level(habit.drift_score),
        drift_emoji=drift_engine.get_drift_emoji(habit.drift_score),
        decay_estimate=drift_engine.get_decay_estimate(habit.drift_score),
        growth_estimate=drift_engine.get_growth_estimate(habit.drift_score, habit.current_streak),
        created_at=habit.created_at.isoformat(),
        last_check_in=habit.last_check_in.isoformat() if habit.last_check_in else None,
    )


@router.post("", response_model=HabitResponse, status_code=201)
async def create_habit(
    req: CreateHabitRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new habit."""
    try:
        category = HabitCategory(req.category)
    except ValueError:
        category = HabitCategory.CUSTOM

    habit = await HabitService.create_habit(
        db=db,
        user_id=user.id,
        name=req.name,
        description=req.description,
        category=category,
        target_per_week=req.target_per_week,
        stake_amount=req.stake_amount,
        color=req.color,
        icon=req.icon,
    )
    return _habit_to_response(habit)


@router.get("", response_model=List[HabitResponse])
async def list_habits(
    status: Optional[str] = None,
    category: Optional[str] = None,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List all habits for the current user."""
    habit_status = None
    habit_category = None
    if status:
        try:
            habit_status = HabitStatus(status)
        except ValueError:
            pass
    if category:
        try:
            habit_category = HabitCategory(category)
        except ValueError:
            pass

    habits = await HabitService.list_habits(db, user.id, habit_status, habit_category)
    return [_habit_to_response(h) for h in habits]


@router.get("/{habit_id}", response_model=HabitResponse)
async def get_habit(
    habit_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a specific habit."""
    habit = await HabitService.get_habit(db, habit_id, user.id)
    if not habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    return _habit_to_response(habit)


@router.post("/{habit_id}/check-in", response_model=CheckInResponse)
async def check_in(
    habit_id: int,
    req: CheckInRequest = CheckInRequest(),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Check in to a habit."""
    try:
        result = await HabitService.check_in(
            db=db,
            user_id=user.id,
            habit_id=habit_id,
            note=req.note,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    return CheckInResponse(
        habit_id=habit_id,
        drift_delta=result["drift_delta"],
        points_earned=result["points_earned"],
        new_streak=result["new_streak"],
        drift_level=result["drift_level"],
        drift_emoji=result["emoji"],
        milestones=result["milestones"],
    )


@router.post("/{habit_id}/pause", response_model=HabitResponse)
async def pause_habit(
    habit_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Pause a habit (stops decay)."""
    try:
        habit = await HabitService.pause_habit(db, habit_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return _habit_to_response(habit)


@router.post("/{habit_id}/resume", response_model=HabitResponse)
async def resume_habit(
    habit_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Resume a paused habit."""
    try:
        habit = await HabitService.resume_habit(db, habit_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return _habit_to_response(habit)


@router.delete("/{habit_id}")
async def abandon_habit(
    habit_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Abandon a habit."""
    try:
        await HabitService.abandon_habit(db, habit_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"status": "abandoned"}


@router.get("/stats/summary")
async def get_stats(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get user habit statistics."""
    return await HabitService.get_stats(db, user.id)
