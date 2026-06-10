import React from 'react'
import { Link } from 'react-router-dom'
import DriftOrb, { DriftOrbMini } from '../components/DriftOrb'

export default function HabitCard({ habit, onCheckIn, checkingIn }) {
  const getLevelColor = (score) => {
    if (score >= 90) return '#34d399'
    if (score >= 75) return '#10b981'
    if (score >= 60) return '#2dd4bf'
    if (score >= 40) return '#6366f1'
    if (score >= 20) return '#f59e0b'
    return '#ef4444'
  }

  const levelColor = getLevelColor(habit.drift_score)

  return (
    <div className="glass-card" style={{ padding: 20, position: 'relative', overflow: 'hidden' }}>
      {/* Background accent */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${levelColor}, transparent)`,
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        <DriftOrbMini score={habit.drift_score} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h3 style={{
              fontSize: 16, fontWeight: 700, color: '#f1f5f9',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {habit.name}
            </h3>
            {habit.has_stake && (
              <span className="badge badge-warning">🎯 ${habit.stake_amount}</span>
            )}
          </div>

          {habit.description && (
            <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 8, lineHeight: 1.4 }}>
              {habit.description}
            </p>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <span className="badge" style={{
              background: `${levelColor}15`,
              color: levelColor,
            }}>
              {habit.drift_emoji} {habit.drift_level || 'developing'}
            </span>
            {habit.current_streak > 0 && (
              <span className="badge badge-primary">
                🔥 {habit.current_streak} day streak
              </span>
            )}
            <span className="badge" style={{ background: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8' }}>
              ✅ {habit.total_check_ins} check-ins
            </span>
          </div>

          {/* Progress bar */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 11, color: '#64748b' }}>Drift</span>
              <span style={{ fontSize: 11, color: levelColor, fontWeight: 600 }}>
                {habit.drift_score.toFixed(1)}%
              </span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{
                width: `${habit.drift_score}%`,
                background: `linear-gradient(90deg, ${levelColor}88, ${levelColor})`,
              }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => onCheckIn && onCheckIn(habit.id)}
              disabled={checkingIn === habit.id}
              className="btn-primary btn-growth"
              style={{
                flex: 1, padding: '8px 16px', fontSize: 13,
                opacity: checkingIn === habit.id ? 0.6 : 1,
              }}
            >
              {checkingIn === habit.id ? '...' : '✓ Check In'}
            </button>
            <Link
              to={`/habits/${habit.id}`}
              style={{
                padding: '8px 16px', borderRadius: 10,
                background: 'rgba(99, 102, 241, 0.1)',
                color: '#818cf8', textDecoration: 'none',
                fontSize: 13, fontWeight: 500,
                border: '1px solid rgba(99, 102, 241, 0.2)',
              }}
            >
              Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
