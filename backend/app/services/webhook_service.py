"""Webhook service — external integrations and event notifications."""
import json
import hashlib
import hmac
import uuid
from datetime import datetime, timezone
from typing import Optional

from app.models import User, Habit


class WebhookService:
    """Manages webhooks and event delivery."""

    @staticmethod
    async def create_webhook(
        user_id: int,
        url: str,
        events: list,
        secret: Optional[str] = None,
    ) -> dict:
        """Create a new webhook subscription (simplified in-memory version)."""
        webhook_id = str(uuid.uuid4())[:8]
        return {
            "id": webhook_id,
            "user_id": user_id,
            "url": url,
            "events": events,
            "is_active": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

    @staticmethod
    async def list_webhooks(user_id: int) -> list:
        """List all webhooks for a user (simplified)."""
        return []

    @staticmethod
    async def delete_webhook(webhook_id: int, user_id: int) -> bool:
        """Delete a webhook (simplified)."""
        return True

    @staticmethod
    async def trigger_event(user_id: int, event_type: str, payload: dict) -> list:
        """Trigger an event to all matching webhooks (simplified)."""
        return []

    @staticmethod
    def generate_signature(payload: str, secret: str) -> str:
        """Generate HMAC signature for webhook payload."""
        return hmac.new(
            secret.encode(),
            payload.encode(),
            hashlib.sha256,
        ).hexdigest()

    @staticmethod
    def verify_signature(payload: str, signature: str, secret: str) -> bool:
        """Verify webhook signature."""
        expected = WebhookService.generate_signature(payload, secret)
        return hmac.compare_digest(expected, signature)


webhook_service = WebhookService()
