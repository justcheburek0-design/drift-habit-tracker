"""Webhook API router."""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.security import get_current_user
from app.services.webhook_service import webhook_service

router = APIRouter(prefix="/api/webhooks", tags=["webhooks"])


class CreateWebhookRequest(BaseModel):
    url: str
    events: list[str]
    secret: Optional[str] = None


@router.post("/")
async def create_webhook(
    req: CreateWebhookRequest,
    current_user=Depends(get_current_user),
):
    """Create a new webhook subscription."""
    webhook = await webhook_service.create_webhook(
        user_id=current_user.id,
        url=req.url,
        events=req.events,
        secret=req.secret,
    )
    return {"data": webhook}


@router.get("/")
async def list_webhooks(current_user=Depends(get_current_user)):
    """List all webhooks for the current user."""
    webhooks = await webhook_service.list_webhooks(current_user.id)
    return {"data": webhooks}


@router.delete("/{webhook_id}")
async def delete_webhook(webhook_id: int, current_user=Depends(get_current_user)):
    """Delete a webhook."""
    success = await webhook_service.delete_webhook(webhook_id, current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Webhook not found")
    return {"status": "deleted"}
