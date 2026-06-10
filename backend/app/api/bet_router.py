"""Bet routes."""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional, List
from app.core.database import get_db
from app.api.auth_router import get_current_user
from app.services.bet_service import BetService
from app.models import User, BetStatus

router = APIRouter(prefix="/bets", tags=["bets"])


class PlaceBetRequest(BaseModel):
    habit_id: int
    amount: float = Field(..., gt=0)
    target_days: int = Field(default=30, ge=7, le=365)


class BetResponse(BaseModel):
    id: int
    habit_id: int
    amount: float
    status: str
    target_days: int
    completed_days: int
    missed_days: int
    deadline: Optional[str]
    created_at: str


def _bet_to_response(bet) -> BetResponse:
    return BetResponse(
        id=bet.id,
        habit_id=bet.habit_id,
        amount=bet.amount,
        status=bet.status.value if hasattr(bet.status, 'value') else str(bet.status),
        target_days=bet.target_days,
        completed_days=bet.completed_days,
        missed_days=bet.missed_days,
        deadline=bet.deadline.isoformat() if bet.deadline else None,
        created_at=bet.created_at.isoformat(),
    )


@router.post("", response_model=BetResponse, status_code=201)
async def place_bet(
    req: PlaceBetRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Place a bet on a habit."""
    try:
        bet = await BetService.place_bet(
            db=db,
            user_id=user.id,
            habit_id=req.habit_id,
            amount=req.amount,
            target_days=req.target_days,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return _bet_to_response(bet)


@router.get("", response_model=List[BetResponse])
async def list_bets(
    status: Optional[str] = None,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List user bets."""
    bet_status = None
    if status:
        try:
            bet_status = BetStatus(status)
        except ValueError:
            pass
    bets = await BetService.get_user_bets(db, user.id, bet_status)
    return [_bet_to_response(b) for b in bets]


@router.get("/{bet_id}")
async def get_bet_progress(
    bet_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get bet progress details."""
    progress = await BetService.check_bet_progress(db, bet_id)
    if not progress:
        raise HTTPException(status_code=404, detail="Bet not found")
    return {
        "bet": _bet_to_response(progress["bet"]),
        "habit_name": progress["habit_name"],
        "progress": progress["progress"],
        "success_rate": progress["success_rate"],
        "remaining_days": progress["remaining_days"],
        "deadline": progress["deadline"].isoformat() if progress["deadline"] else None,
    }


@router.post("/{bet_id}/forfeit", response_model=BetResponse)
async def forfeit_bet(
    bet_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Forfeit a pending bet."""
    try:
        bet = await BetService.forfeit_bet(db, bet_id, user.id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return _bet_to_response(bet)
