import React from 'react'

export default function ChallengeCard({ challenge, currentUserId, onAccept, onResolve }) {
  const isChallenger = challenge.challenger_id === currentUserId
  const isChallenged = challenge.challenged_id === currentUserId
  const myProgress = isChallenger ? challenge.challenger_completed : challenge.challenged_completed
  const theirProgress = isChallenger ? challenge.challenged_completed : challenge.challenger_completed
  const progress = challenge.target_days > 0 ? (myProgress / challenge.target_days) * 100 : 0

  const statusColors = {
    open: '#f59e0b',
    active: '#6366f1',
    completed: '#34d399',
    cancelled: '#ef4444',
  }
  const statusColor = statusColors[challenge.status] || '#94a3b8'

  return (
    <div className="glass-card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div>
          <h4 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>
            {challenge.habit_name}
          </h4>
          {challenge.description && (
            <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 4 }}>{challenge.description}</p>
          )}
          <p style={{ fontSize: 12, color: '#64748b' }}>
            {challenge.target_days} days | Stake: ${challenge.stake_amount?.toFixed(2) || '0.00'}
          </p>
        </div>
        <span className="badge" style={{ background: statusColor + '15', color: statusColor }}>
          {challenge.status.toUpperCase()}
        </span>
      </div>

      {/* Progress comparison */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 12, color: isChallenger ? '#818cf8' : '#94a3b8' }}>
            You: {myProgress}/{challenge.target_days}
          </span>
          <span style={{ fontSize: 12, color: isChallenged ? '#818cf8' : '#94a3b8' }}>
            Them: {theirProgress}/{challenge.target_days}
          </span>
        </div>
        <div style={{
          width: '100%', height: 8, borderRadius: 4,
          background: 'rgba(148, 163, 184, 0.1)', overflow: 'hidden',
        }}>
          <div style={{
            width: `${Math.min(progress, 100)}%`, height: '100%',
            background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
            borderRadius: 4, transition: 'width 0.5s ease',
          }} />
        </div>
      </div>

      {challenge.status === 'open' && isChallenged && (
        <button className="btn-primary btn-growth" onClick={() => onAccept?.(challenge.id)}
          style={{ padding: '8px 16px', fontSize: 13 }}>
          Accept Challenge
        </button>
      )}

      {challenge.status === 'completed' && (
        <p style={{ fontSize: 13, color: challenge.challenger_won === isChallenger ? '#34d399' : '#ef4444' }}>
          {challenge.challenger_won === null ? 'Draw!' : challenge.challenger_won === isChallenger ? 'You won!' : 'You lost'}
        </p>
      )}
    </div>
  )
}
