"""Challenge API router."""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from app.core.security import get_current_user
from app.services.challenge_service import challenge_service

router = APIRouter(prefix="/challenges", tags=["challenges"])


class CreateChallengeRequest(BaseModel):
    challenged_id: int
    habit_name: str
    description: str = ""
    target_days: int = 30
    stake_amount: float = 0


@router.get("")
async def list_challenges(
    status: Optional[str] = Query(None),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    user=Depends(get_current_user),
):
    """List challenges for current user."""
    challenges = await challenge_service.list_challenges(
        user_id=user.id, status=status, limit=limit, offset=offset
    )
    return {"challenges": challenges, "total": len(challenges)}


@router.post("")
async def create_challenge(
    req: CreateChallengeRequest,
    user=Depends(get_current_user),
):
    """Create a new 1v1 challenge."""
    try:
        result = await challenge_service.create_challenge(
            challenger_id=user.id,
            challenged_id=req.challenged_id,
            habit_name=req.habit_name,
            description=req.description,
            target_days=req.target_days,
            stake_amount=req.stake_amount,
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{challenge_id}/accept")
async def accept_challenge(challenge_id: int, user=Depends(get_current_user)):
    """Accept a challenge."""
    try:
        result = await challenge_service.accept_challenge(challenge_id, user.id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{challenge_id}/progress")
async def update_progress(
    challenge_id: int,
    completed: int = Query(1, ge=1),
    user=Depends(get_current_user),
):
    """Update challenge progress."""
    try:
        result = await challenge_service.update_progress(challenge_id, user.id, completed)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{challenge_id}")
async def get_challenge(challenge_id: int):
    """Get challenge details."""
    result = await challenge_service.get_challenge(challenge_id)
    if not result:
        raise HTTPException(status_code=404, detail="Challenge not found")
    return result


@router.post("/{challenge_id}/resolve")
async def resolve_challenge(challenge_id: int, user=Depends(get_current_user)):
    """Resolve a challenge."""
    try:
        result = await challenge_service.resolve_challenge(challenge_id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
