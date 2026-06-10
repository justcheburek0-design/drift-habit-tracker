"""Drift engine — core habit evolution mechanics."""
import math
from datetime import datetime, timezone, timedelta
from typing import Tuple
from app.core.config import settings


class DriftEngine:
    """
    Drift Engine: Habits grow and decay based on user behavior.
    
    The "drift" is a score 0-100 representing the habit's vitality.
    - Consistent check-ins make it grow (exponential growth toward max)
    - Missed days make it decay (linear decay)
    - Streaks give bonus multipliers
    - High drift = habit is deeply rooted, resistant to decay
    - Low drift = habit is fragile, at risk of abandonment
    
    This models real habit formation: the longer you maintain it,
    the harder it is to break, but missed days accumulate faster
    when the habit is new.
    """

    @staticmethod
    def calculate_growth(current_score: float, streak: int) -> float:
        """
        Calculate drift growth after a successful check-in.
        
        Growth is logarithmic — easy to improve when low, harder when high.
        Streak bonus accelerates growth for consistent performers.
        """
        base_growth = settings.DRIFT_GROWTH_RATE * (1 - current_score / settings.MAX_DRIFT_SCORE)
        base_growth = max(base_growth, 0.02)  # Minimum growth
        
        # Streak multiplier: 1.0 at streak 0, up to STREAK_BONUS_MULTIPLIER at streak 30
        streak_multiplier = 1.0 + (
            (settings.STREAK_BONUS_MULTIPLIER - 1.0) * min(streak / 30.0, 1.0)
        )
        
        growth = base_growth * streak_multiplier * settings.MAX_DRIFT_SCORE
        new_score = min(current_score + growth, settings.MAX_DRIFT_SCORE)
        return round(new_score, 2)

    @staticmethod
    def calculate_decay(current_score: float) -> float:
        """
        Calculate drift decay for a missed day.
        
        Decay is proportional to current score — high habits lose more
        but also have more buffer. Low habits decay slower in absolute
        terms but faster proportionally.
        """
        decay = settings.DRIFT_DECAY_RATE * current_score
        decay = max(decay, 0.5)  # Minimum decay
        new_score = max(current_score - decay, settings.MIN_DRIFT_SCORE)
        return round(new_score, 2)

    @staticmethod
    def calculate_batch_decay(current_score: float, days_missed: int) -> float:
        """Calculate decay for multiple consecutive missed days."""
        score = current_score
        for _ in range(days_missed):
            score = DriftEngine.calculate_decay(score)
        return score

    @staticmethod
    def get_drift_level(score: float) -> str:
        """Get the textual level of drift."""
        if score >= 90:
            return "unbreakable"
        elif score >= 75:
            return "deeply_rooted"
        elif score >= 60:
            return "growing"
        elif score >= 40:
            return "developing"
        elif score >= 20:
            return "fragile"
        else:
            return "critical"

    @staticmethod
    def get_drift_emoji(score: float) -> str:
        if score >= 90:
            return "🔥"
        elif score >= 75:
            return "🌳"
        elif score >= 60:
            return "🌿"
        elif score >= 40:
            return "🌱"
        elif score >= 20:
            return "🥀"
        else:
            return "💀"

    @staticmethod
    def get_decay_estimate(current_score: float) -> int:
        """Estimate days until habit reaches critical drift if no check-ins."""
        score = current_score
        days = 0
        while score > 20 and days < 365:
            score = DriftEngine.calculate_decay(score)
            days += 1
        return days

    @staticmethod
    def get_growth_estimate(current_score: float, streak: int) -> int:
        """Estimate days of perfect check-ins to reach deeply_rooted (75)."""
        if current_score >= 75:
            return 0
        score = current_score
        days = 0
        sim_streak = streak
        while score < 75 and days < 365:
            score = DriftEngine.calculate_growth(score, sim_streak)
            sim_streak += 1
            days += 1
        return days

    @staticmethod
    def calculate_points(drift_score: float, streak: int) -> float:
        """
        Calculate points earned for a check-in.
        Higher drift + longer streak = more points.
        """
        base = 10.0
        drift_bonus = drift_score / 10.0
        streak_bonus = math.log2(streak + 1) * 2 if streak > 0 else 0
        return round(base + drift_bonus + streak_bonus, 2)

    @staticmethod
    def calculate_stake_return(bet_amount: float, success_rate: float) -> float:
        """
        Calculate stake return based on success rate.
        Higher risk (lower success rate) = higher potential return.
        """
        if success_rate >= 1.0:
            return bet_amount  # Full refund + small bonus
        elif success_rate >= 0.9:
            return bet_amount * 1.5
        elif success_rate >= 0.7:
            return bet_amount * 2.0
        elif success_rate >= 0.5:
            return bet_amount * 3.0
        else:
            return 0.0  # Lost the stake

    @staticmethod
    def should_drift_cascade(score: float) -> bool:
        """
        Check if a habit should trigger a 'cascade' event.
        Below 10%, the habit is at risk of total collapse.
        """
        return score < 10.0

    @staticmethod
    def get_recovery_days_to_safe(current_score: float) -> int:
        """Days of perfect check-ins to reach 'developing' (40) from current score."""
        if current_score >= 40:
            return 0
        score = current_score
        days = 0
        streak = 0
        while score < 40 and days < 365:
            score = DriftEngine.calculate_growth(score, streak)
            streak += 1
            days += 1
        return days


drift_engine = DriftEngine()
