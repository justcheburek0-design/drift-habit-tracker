"""Tests for Drift backend — drift engine, services, and API endpoints."""
import pytest
import math
from datetime import datetime, timedelta, timezone


# ============================================================
# Drift Engine Tests
# ============================================================

class TestDriftEngine:
    """Tests for the core drift calculation engine."""

    def test_growth_increases_score(self):
        """Growth should increase the drift score."""
        from app.services.drift_engine import DriftEngine
        new_score = DriftEngine.calculate_growth(50.0, 7)
        assert new_score > 50.0

    def test_growth_respects_max(self):
        """Growth should not exceed max drift score (100)."""
        from app.services.drift_engine import DriftEngine
        score = DriftEngine.calculate_growth(99.0, 30)
        assert score <= 100.0

    def test_growth_zero_streak(self):
        """Growth should work with zero streak."""
        from app.services.drift_engine import DriftEngine
        score = DriftEngine.calculate_growth(30.0, 0)
        assert score > 30.0

    def test_growth_higher_streak_more_growth(self):
        """Higher streak should produce more growth."""
        from app.services.drift_engine import DriftEngine
        low = DriftEngine.calculate_growth(50.0, 1)
        high = DriftEngine.calculate_growth(50.0, 30)
        assert high >= low

    def test_decay_decreases_score(self):
        """Decay should decrease the drift score."""
        from app.services.drift_engine import DriftEngine
        new_score = DriftEngine.calculate_decay(50.0)
        assert new_score < 50.0

    def test_decay_respects_min(self):
        """Decay should not go below min drift score (0)."""
        from app.services.drift_engine import DriftEngine
        score = DriftEngine.calculate_decay(0.5)
        assert score >= 0.0

    def test_decay_zero_score(self):
        """Decay of zero score should stay at zero."""
        from app.services.drift_engine import DriftEngine
        score = DriftEngine.calculate_decay(0.0)
        assert score >= 0.0

    def test_batch_decay(self):
        """Batch decay for multiple days."""
        from app.services.drift_engine import DriftEngine
        score = DriftEngine.calculate_batch_decay(80.0, 7)
        assert score < 80.0
        assert score >= 0.0

    def test_drift_level_classification(self):
        """Test drift level classification."""
        from app.services.drift_engine import DriftEngine
        assert DriftEngine.get_drift_level(95) == "unbreakable"
        assert DriftEngine.get_drift_level(80) == "deeply_rooted"
        assert DriftEngine.get_drift_level(65) == "growing"
        assert DriftEngine.get_drift_level(45) == "developing"
        assert DriftEngine.get_drift_level(25) == "fragile"
        assert DriftEngine.get_drift_level(10) == "critical"
        assert DriftEngine.get_drift_level(0) == "critical"

    def test_drift_level_boundaries(self):
        """Test drift level at exact boundaries."""
        from app.services.drift_engine import DriftEngine
        assert DriftEngine.get_drift_level(90) == "unbreakable"
        assert DriftEngine.get_drift_level(89.9) == "deeply_rooted"
        assert DriftEngine.get_drift_level(75) == "deeply_rooted"
        assert DriftEngine.get_drift_level(74.9) == "growing"
        assert DriftEngine.get_drift_level(60) == "growing"
        assert DriftEngine.get_drift_level(59.9) == "developing"
        assert DriftEngine.get_drift_level(40) == "developing"
        assert DriftEngine.get_drift_level(39.9) == "fragile"
        assert DriftEngine.get_drift_level(20) == "fragile"
        assert DriftEngine.get_drift_level(19.9) == "critical"

    def test_decay_estimate(self):
        """Test decay estimate calculation."""
        from app.services.drift_engine import DriftEngine
        days = DriftEngine.get_decay_estimate(80.0)
        assert days > 0
        assert days < 365

    def test_growth_estimate(self):
        """Test growth estimate calculation."""
        from app.services.drift_engine import DriftEngine
        days = DriftEngine.get_growth_estimate(20.0, 0)
        assert days > 0
        assert days < 365

    def test_growth_estimate_already_high(self):
        """Growth estimate should be 0 if already above 75."""
        from app.services.drift_engine import DriftEngine
        days = DriftEngine.get_growth_estimate(80.0, 10)
        assert days == 0

    def test_points_calculation(self):
        """Test points calculation."""
        from app.services.drift_engine import DriftEngine
        pts = DriftEngine.calculate_points(50.0, 7)
        assert pts > 0

    def test_points_increase_with_streak(self):
        """Points should increase with streak."""
        from app.services.drift_engine import DriftEngine
        pts_low = DriftEngine.calculate_points(50.0, 0)
        pts_high = DriftEngine.calculate_points(50.0, 30)
        assert pts_high > pts_low

    def test_points_increase_with_drift(self):
        """Points should increase with drift score."""
        from app.services.drift_engine import DriftEngine
        pts_low = DriftEngine.calculate_points(10.0, 7)
        pts_high = DriftEngine.calculate_points(90.0, 7)
        assert pts_high > pts_low

    def test_stake_return_full(self):
        """Test stake return at 100% success."""
        from app.services.drift_engine import DriftEngine
        result = DriftEngine.calculate_stake_return(100.0, 1.0)
        assert result == 100.0

    def test_stake_return_high(self):
        """Test stake return at 90%+ success."""
        from app.services.drift_engine import DriftEngine
        result = DriftEngine.calculate_stake_return(100.0, 0.95)
        assert result == 150.0

    def test_stake_return_medium(self):
        """Test stake return at 70-90% success."""
        from app.services.drift_engine import DriftEngine
        result = DriftEngine.calculate_stake_return(100.0, 0.8)
        assert result == 200.0

    def test_stake_return_low(self):
        """Test stake return at 50-70% success."""
        from app.services.drift_engine import DriftEngine
        result = DriftEngine.calculate_stake_return(100.0, 0.6)
        assert result == 300.0

    def test_stake_return_failure(self):
        """Test stake return below 50% success."""
        from app.services.drift_engine import DriftEngine
        result = DriftEngine.calculate_stake_return(100.0, 0.3)
        assert result == 0.0

    def test_cascade_detection(self):
        """Test cascade detection for low drift."""
        from app.services.drift_engine import DriftEngine
        assert DriftEngine.should_drift_cascade(5.0) is True
        assert DriftEngine.should_drift_cascade(15.0) is False
        assert DriftEngine.should_drift_cascade(10.0) is False

    def test_recovery_days(self):
        """Test recovery days calculation."""
        from app.services.drift_engine import DriftEngine
        days = DriftEngine.get_recovery_days_to_safe(10.0)
        assert days > 0
        assert days < 365

    def test_recovery_days_already_safe(self):
        """Recovery days should be 0 if already at 40+."""
        from app.services.drift_engine import DriftEngine
        days = DriftEngine.get_recovery_days_to_safe(50.0)
        assert days == 0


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

    def test_decay_always_positive(self):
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


# ============================================================
# Security Tests
# ============================================================

class TestSecurity:
    """Test security utilities."""

    def test_password_hashing(self):
        """Test password hashing and verification."""
        from app.core.security import get_password_hash, verify_password
        password = "test_password_123"
        hashed = get_password_hash(password)
        assert hashed != password
        assert verify_password(password, hashed)
        assert not verify_password("wrong_password", hashed)

    def test_password_hash_uniqueness(self):
        """Same password should produce different hashes (due to salt)."""
        from app.core.security import get_password_hash
        password = "same_password"
        hash1 = get_password_hash(password)
        hash2 = get_password_hash(password)
        assert hash1 != hash2

    def test_jwt_token_creation(self):
        """Test JWT token creation."""
        from app.core.security import create_access_token
        data = {"sub": "1", "username": "testuser"}
        token = create_access_token(data)
        assert isinstance(token, str)
        assert len(token) > 0

    def test_jwt_token_expiry(self):
        """Test JWT token with expiry."""
        from app.core.security import create_access_token
        from datetime import timedelta
        data = {"sub": "1"}
        token = create_access_token(data, expires_delta=timedelta(minutes=5))
        assert isinstance(token, str)

    def test_bcrypt_compatibility(self):
        """Test bcrypt version compatibility."""
        import bcrypt
        password = b"test_password"
        hashed = bcrypt.hashpw(password, bcrypt.gensalt())
        assert bcrypt.checkpw(password, hashed)
        assert not bcrypt.checkpw(b"wrong", hashed)


# ============================================================
# Model Tests
# ============================================================

class TestModels:
    """Test ORM model definitions."""

    def test_user_model_fields(self):
        """Verify User model has expected fields."""
        from app.models import User
        expected = ["id", "username", "email", "hashed_password", "is_active", "created_at"]
        for field in expected:
            assert hasattr(User, field), f"User model missing field: {field}"

    def test_habit_model_fields(self):
        """Verify Habit model has expected fields."""
        from app.models import Habit
        expected = ["id", "user_id", "name", "description", "category", "drift_score",
                     "current_streak", "best_streak", "total_check_ins", "total_missed",
                     "status", "created_at"]
        for field in expected:
            assert hasattr(Habit, field), f"Habit model missing field: {field}"

    def test_checkin_model_fields(self):
        """Verify CheckIn model has expected fields."""
        from app.models import CheckIn
        expected = ["id", "user_id", "habit_id", "created_at"]
        for field in expected:
            assert hasattr(CheckIn, field), f"CheckIn model missing field: {field}"

    def test_bet_model_fields(self):
        """Verify Bet model has expected fields."""
        from app.models import Bet
        expected = ["id", "user_id", "habit_id", "amount", "target_days",
                     "completed_days", "missed_days", "status", "created_at"]
        for field in expected:
            assert hasattr(Bet, field), f"Bet model missing field: {field}"

    def test_challenge_model_fields(self):
        """Verify Challenge model has expected fields."""
        from app.models import Challenge
        expected = ["id", "challenger_id", "challenged_id", "habit_name",
                     "target_days", "stake_amount", "status", "created_at"]
        for field in expected:
            assert hasattr(Challenge, field), f"Challenge model missing field: {field}"


# ============================================================
# Service Logic Tests
# ============================================================

class TestServiceLogic:
    """Test service-level business logic."""

    def test_drift_engine_singleton(self):
        """DriftEngine should be stateless."""
        from app.services.drift_engine import DriftEngine
        score1 = DriftEngine.calculate_growth(50.0, 7)
        score2 = DriftEngine.calculate_growth(50.0, 7)
        assert score1 == score2

    def test_notification_service_import(self):
        """Notification service should be importable."""
        from app.services.notification_service import notification_service
        assert notification_service is not None

    def test_challenge_service_import(self):
        """Challenge service should be importable."""
        from app.services.challenge_service import challenge_service
        assert challenge_service is not None

    def test_leaderboard_service_import(self):
        """Leaderboard service should be importable."""
        from app.services.leaderboard_service import leaderboard_service
        assert leaderboard_service is not None

    def test_analytics_service_import(self):
        """Analytics service should be importable."""
        from app.services.analytics_service import analytics_service
        assert analytics_service is not None

    def test_webhook_service_import(self):
        """Webhook service should be importable."""
        from app.services.webhook_service import webhook_service
        assert webhook_service is not None

    def test_webhook_signature(self):
        """Test webhook signature generation and verification."""
        from app.services.webhook_service import WebhookService
        payload = '{"event":"test","data":{}}'
        secret = "test_secret"
        sig = WebhookService.generate_signature(payload, secret)
        assert isinstance(sig, str)
        assert len(sig) == 64  # SHA256 hex digest
        assert WebhookService.verify_signature(payload, sig, secret)
        assert not WebhookService.verify_signature(payload, "wrong_sig", secret)
        assert not WebhookService.verify_signature("tampered", sig, secret)


# ============================================================
# Config Tests
# ============================================================

class TestConfig:
    """Test application configuration."""

    def test_settings_loaded(self):
        """Settings should load without errors."""
        from app.core.config import settings
        assert settings.APP_NAME
        assert settings.APP_VERSION
        assert settings.DATABASE_URL

    def test_settings_defaults(self):
        """Settings should have sensible defaults."""
        from app.core.config import settings
        assert settings.ACCESS_TOKEN_EXPIRE_MINUTES > 0


# ============================================================
# API Router Tests
# ============================================================

class TestAPIRouters:
    """Test API router registration."""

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
