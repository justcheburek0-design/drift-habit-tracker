"""Extended tests for Drift backend — services, models, and edge cases."""
import pytest
import asyncio
from datetime import datetime, timedelta, timezone
from unittest.mock import AsyncMock, MagicMock, patch


# ============================================================
# Drift Engine Extended Tests
# ============================================================

class TestDriftEngineExtended:
    """Extended tests for the drift calculation engine."""

    def test_growth_score_bounds(self):
        """Growth score should always be between 0 and 100."""
        from app.services.drift_engine import DriftEngine
        for score in range(0, 101, 10):
            for streak in range(0, 31, 5):
                result = DriftEngine.calculate_growth(float(score), streak)
                assert 0 <= result <= 100, f"Score {result} out of bounds"

    def test_decay_score_bounds(self):
        """Decay score should always be between 0 and 100."""
        from app.services.drift_engine import DriftEngine
        for score in range(0, 101, 10):
            result = DriftEngine.calculate_decay(float(score))
            assert 0 <= result <= 100, f"Score {result} out of bounds"

    def test_growth_increases_with_streak(self):
        """Growth should generally increase with streak."""
        from app.services.drift_engine import DriftEngine
        results = []
        for streak in [0, 7, 14, 30, 60]:
            score = DriftEngine.calculate_growth(30.0, streak)
            results.append(score)
        for i in range(1, len(results)):
            assert results[i] >= results[i - 1] - 0.1

    def test_decay_always_valid(self):
        """Decay should always produce a valid score."""
        from app.services.drift_engine import DriftEngine
        for score in [0.0, 10.0, 25.0, 50.0, 75.0, 99.0, 100.0]:
            result = DriftEngine.calculate_decay(score)
            assert 0 <= result <= score

    def test_points_always_positive(self):
        """Points should always be positive."""
        from app.services.drift_engine import DriftEngine
        for drift in range(0, 100, 10):
            for streak in range(0, 50, 5):
                pts = DriftEngine.calculate_points(float(drift), streak)
                assert pts > 0

    def test_zero_score_growth(self):
        """Edge case: zero score growth."""
        from app.services.drift_engine import DriftEngine
        score = DriftEngine.calculate_growth(0.0, 0)
        assert score >= 0.0

    def test_max_score_decay(self):
        """Edge case: max score decay."""
        from app.services.drift_engine import DriftEngine
        score = DriftEngine.calculate_decay(100.0)
        assert score < 100.0
        assert score >= 0.0

    def test_very_long_streak_growth(self):
        """Test growth with very long streak."""
        from app.services.drift_engine import DriftEngine
        score = DriftEngine.calculate_growth(50.0, 365)
        assert score > 50.0
        assert score <= 100.0

    def test_batch_decay_convergence(self):
        """Batch decay should converge toward 0."""
        from app.services.drift_engine import DriftEngine
        score = DriftEngine.calculate_batch_decay(100.0, 365)
        assert score >= 0.0
        assert score < 5.0

    def test_stake_return_tiers(self):
        """Test all stake return tiers."""
        from app.services.drift_engine import DriftEngine
        assert DriftEngine.calculate_stake_return(100, 1.0) == 100.0
        assert DriftEngine.calculate_stake_return(100, 0.9) == 150.0
        assert DriftEngine.calculate_stake_return(100, 0.7) == 200.0
        assert DriftEngine.calculate_stake_return(100, 0.5) == 300.0
        assert DriftEngine.calculate_stake_return(100, 0.49) == 0.0

    def test_cascade_boundary(self):
        """Test cascade detection boundary."""
        from app.services.drift_engine import DriftEngine
        assert DriftEngine.should_drift_cascade(9.9) is True
        assert DriftEngine.should_drift_cascade(10.0) is False
        assert DriftEngine.should_drift_cascade(0.1) is True

    def test_recovery_days_decreases_with_higher_start(self):
        """Recovery days should be lower when starting from higher score."""
        from app.services.drift_engine import DriftEngine
        days_low = DriftEngine.get_recovery_days_to_safe(5.0)
        days_high = DriftEngine.get_recovery_days_to_safe(30.0)
        assert days_low >= days_high

    def test_growth_estimate_decreases_with_higher_start(self):
        """Growth estimate should be lower when starting from higher score."""
        from app.services.drift_engine import DriftEngine
        days_low = DriftEngine.get_growth_estimate(10.0, 0)
        days_high = DriftEngine.get_growth_estimate(60.0, 0)
        assert days_low >= days_high


# ============================================================
# Security Tests
# ============================================================

class TestSecurityExtended:
    """Extended security tests."""

    def test_password_hash_different_passwords(self):
        """Different passwords should produce different hashes."""
        from app.core.security import get_password_hash
        hash1 = get_password_hash("password1")
        hash2 = get_password_hash("password2")
        assert hash1 != hash2

    def test_verify_wrong_password(self):
        """Wrong password should not verify."""
        from app.core.security import get_password_hash, verify_password
        hashed = get_password_hash("correct_password")
        assert not verify_password("wrong_password", hashed)

    def test_verify_empty_password(self):
        """Empty password should not verify."""
        from app.core.security import get_password_hash, verify_password
        hashed = get_password_hash("some_password")
        assert not verify_password("", hashed)

    def test_jwt_different_data(self):
        """Different data should produce different tokens."""
        from app.core.security import create_access_token
        token1 = create_access_token({"sub": "1"})
        token2 = create_access_token({"sub": "2"})
        assert token1 != token2

    def test_bcrypt_roundtrip(self):
        """Test bcrypt hash/verify roundtrip."""
        import bcrypt
        for pwd in [b"short", b"a_longer_password_here", b"12345678"]:
            hashed = bcrypt.hashpw(pwd, bcrypt.gensalt())
            assert bcrypt.checkpw(pwd, hashed)


# ============================================================
# Model Tests
# ============================================================

class TestModelsExtended:
    """Extended model tests."""

    def test_user_model_has_email(self):
        from app.models import User
        assert hasattr(User, 'email')

    def test_habit_model_has_drift_score(self):
        from app.models import Habit
        assert hasattr(Habit, 'drift_score')

    def test_bet_model_has_status(self):
        from app.models import Bet
        assert hasattr(Bet, 'status')

    def test_challenge_model_has_stake(self):
        from app.models import Challenge
        assert hasattr(Challenge, 'stake_amount')

    def test_notification_model_exists(self):
        from app.models import Notification
        assert hasattr(Notification, 'id')
        assert hasattr(Notification, 'user_id')

    def test_leaderboard_model_exists(self):
        from app.models import Leaderboard
        assert hasattr(Leaderboard, 'id')
        assert hasattr(Leaderboard, 'user_id')


# ============================================================
# Service Logic Tests
# ============================================================

class TestServiceLogicExtended:
    """Extended service logic tests."""

    def test_drift_engine_deterministic(self):
        """DriftEngine should be deterministic."""
        from app.services.drift_engine import DriftEngine
        results = [DriftEngine.calculate_growth(50.0, 7) for _ in range(10)]
        assert all(r == results[0] for r in results)

    def test_drift_engine_decay_deterministic(self):
        """DriftEngine decay should be deterministic."""
        from app.services.drift_engine import DriftEngine
        results = [DriftEngine.calculate_decay(50.0) for _ in range(10)]
        assert all(r == results[0] for r in results)

    def test_notification_service_import(self):
        from app.services.notification_service import notification_service
        assert notification_service is not None

    def test_challenge_service_import(self):
        from app.services.challenge_service import challenge_service
        assert challenge_service is not None

    def test_leaderboard_service_import(self):
        from app.services.leaderboard_service import leaderboard_service
        assert leaderboard_service is not None

    def test_analytics_service_import(self):
        from app.services.analytics_service import analytics_service
        assert analytics_service is not None

    def test_webhook_service_import(self):
        from app.services.webhook_service import webhook_service
        assert webhook_service is not None

    def test_webhook_signature(self):
        from app.services.webhook_service import WebhookService
        payload = '{"event":"test","data":{}}'
        secret = "test_secret"
        sig = WebhookService.generate_signature(payload, secret)
        assert isinstance(sig, str)
        assert len(sig) == 64
        assert WebhookService.verify_signature(payload, sig, secret)
        assert not WebhookService.verify_signature(payload, "wrong_sig", secret)
        assert not WebhookService.verify_signature("tampered", sig, secret)

    def test_webhook_signature_different_payloads(self):
        from app.services.webhook_service import WebhookService
        secret = "key"
        sig1 = WebhookService.generate_signature("payload1", secret)
        sig2 = WebhookService.generate_signature("payload2", secret)
        assert sig1 != sig2


# ============================================================
# Config Tests
# ============================================================

class TestConfigExtended:
    """Extended config tests."""

    def test_settings_loaded(self):
        from app.core.config import settings
        assert settings.APP_NAME
        assert settings.APP_VERSION
        assert settings.DATABASE_URL

    def test_settings_defaults(self):
        from app.core.config import settings
        assert settings.ACCESS_TOKEN_EXPIRE_MINUTES > 0

    def test_settings_drift_config(self):
        from app.core.config import settings
        assert settings.MAX_DRIFT_SCORE == 100
        assert settings.MIN_DRIFT_SCORE == 0


# ============================================================
# API Router Tests
# ============================================================

class TestAPIRoutersExtended:
    """Extended API router tests."""

    def test_auth_router_exists(self):
        from app.api.auth_router import router
        assert router is not None

    def test_habit_router_exists(self):
        from app.api.habit_router import router
        assert router is not None

    def test_bet_router_exists(self):
        from app.api.bet_router import router
        assert router is not None

    def test_challenge_router_exists(self):
        from app.api.challenge_router import router
        assert router is not None

    def test_leaderboard_router_exists(self):
        from app.api.leaderboard_router import router
        assert router is not None

    def test_notification_router_exists(self):
        from app.api.notification_router import router
        assert router is not None

    def test_analytics_router_exists(self):
        from app.api.analytics_router import router
        assert router is not None

    def test_webhook_router_exists(self):
        from app.api.webhook_router import router
        assert router is not None
