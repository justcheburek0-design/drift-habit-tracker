import React from 'react'
import { formatPoints, formatStreak } from '../utils/helpers'

export default function LeaderboardRow({ rank, user, highlight = false }) {
  const getRankStyle = (rank) => {
    if (rank === 1) return { background: 'linear-gradient(135deg, #f59e0b20, #f59e0b05)', borderColor: 'rgba(245, 158, 11, 0.3)' }
    if (rank === 2) return { background: 'linear-gradient(135deg, #94a3b820, #94a3b805)', borderColor: 'rgba(148, 163, 184, 0.3)' }
    if (rank === 3) return { background: 'linear-gradient(135deg, #b4530920, #b4530905)', borderColor: 'rgba(180, 83, 9, 0.3)' }
    return {}
  }

  const getRankIcon = (rank) => {
    if (rank === 1) return '\uD83E\uDD47'
    if (rank === 2) return '\uD83E\uDD48'
    if (rank === 3) return '\uD83E\uDD49'
    return `#${rank}`
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 16,
      padding: '12px 16px', borderRadius: 10,
      border: `1px solid ${highlight ? 'rgba(99, 102, 241, 0.3)' : 'rgba(148, 163, 184, 0.08)'}`,
      background: highlight ? 'rgba(99, 102, 241, 0.05)' : 'transparent',
      ...getRankStyle(rank),
      transition: 'all 0.2s',
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 8,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 14, fontWeight: 700,
        background: rank <= 3 ? 'transparent' : 'rgba(148, 163, 184, 0.1)',
        color: rank <= 3 ? '#f59e0b' : '#94a3b8',
      }}>
        {getRankIcon(rank)}
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>
          {user.username || 'Anonymous'}
          {highlight && <span style={{ fontSize: 11, color: '#818cf8', marginLeft: 8 }}>(You)</span>}
        </div>
        <div style={{ fontSize: 12, color: '#64748b' }}>
          {user.total_habits || 0} habits
        </div>
      </div>

      <div style={{ display: 'flex', gap: 24 }}>
        {user.drift_score !== undefined && (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#818cf8' }}>
              {user.drift_score.toFixed(1)}
            </div>
            <div style={{ fontSize: 10, color: '#64748b' }}>Drift</div>
          </div>
        )}
        {user.best_streak !== undefined && (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#34d399' }}>
              {formatStreak(user.best_streak)}
            </div>
            <div style={{ fontSize: 10, color: '#64748b' }}>Streak</div>
          </div>
        )}
        {user.total_points !== undefined && (
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#f59e0b' }}>
              {formatPoints(user.total_points)}
            </div>
            <div style={{ fontSize: 10, color: '#64748b' }}>Points</div>
          </div>
        )}
      </div>
    </div>
  )
}
