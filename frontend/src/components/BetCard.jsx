import React from 'react'
import { formatStreak } from '../utils/helpers'

export default function BetCard({ bet, onResolve }) {
  const progress = bet.target_days > 0 ? (bet.completed_days / bet.target_days) * 100 : 0
  const isWon = bet.status === 'won'
  const isLost = bet.status === 'lost'
  const isActive = bet.status === 'pending'

  const statusColor = isWon ? '#34d399' : isLost ? '#ef4444' : '#f59e0b'
  const statusBg = isWon ? 'rgba(52, 211, 153, 0.1)' : isLost ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)'

  return (
    <div className="glass-card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <h4 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>
            ${bet.amount.toFixed(2)} on "{bet.habit_name || 'Habit'}"
          </h4>
          <p style={{ fontSize: 13, color: '#94a3b8' }}>
            {bet.completed_days}/{bet.target_days} days completed
          </p>
        </div>
        <span className="badge" style={{ background: statusBg, color: statusColor }}>
          {bet.status.toUpperCase()}
        </span>
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom: 12 }}>
        <div style={{
          width: '100%', height: 8, borderRadius: 4,
          background: 'rgba(148, 163, 184, 0.1)', overflow: 'hidden',
        }}>
          <div style={{
            width: `${Math.min(progress, 100)}%`, height: '100%',
            background: `linear-gradient(90deg, ${statusColor}, ${statusColor}dd)`,
            borderRadius: 4, transition: 'width 0.5s ease',
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          <span style={{ fontSize: 11, color: '#64748b' }}>{progress.toFixed(0)}%</span>
          <span style={{ fontSize: 11, color: '#64748b' }}>
            {bet.missed_days > 0 ? `${bet.missed_days} missed` : 'No misses'}
          </span>
        </div>
      </div>

      {isActive && (
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-primary btn-growth" onClick={() => onResolve?.(bet.id, 'won')}
            style={{ padding: '8px 16px', fontSize: 13 }}>
            Mark Won
          </button>
          <button className="btn-primary btn-decay" onClick={() => onResolve?.(bet.id, 'lost')}
            style={{ padding: '8px 16px', fontSize: 13 }}>
            Mark Lost
          </button>
        </div>
      )}

      {bet.deadline && (
        <p style={{ fontSize: 12, color: '#64748b', marginTop: 8 }}>
          Deadline: {new Date(bet.deadline).toLocaleDateString()}
        </p>
      )}
    </div>
  )
}
