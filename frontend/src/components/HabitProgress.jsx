import React from 'react'
import ProgressBar from './ProgressBar'
import { getDriftLevel } from '../utils/helpers'

export default function HabitProgress({ habit }) {
  const drift = habit.drift_score || 0
  const level = getDriftLevel(drift)
  const streak = habit.current_streak || 0
  const best = habit.best_streak || 0
  const total = habit.total_check_ins || 0
  const missed = habit.total_missed || 0
  const completionRate = total + missed > 0 ? (total / (total + missed)) * 100 : 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>Drift Score</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: level.color }}>{drift.toFixed(1)}</span>
        </div>
        <ProgressBar value={drift} max={100} color={level.color} />
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>Completion Rate</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: '#34d399' }}>{completionRate.toFixed(0)}%</span>
        </div>
        <ProgressBar value={completionRate} max={100} color="#34d399" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        <div style={{ textAlign: 'center', padding: 8, background: 'rgba(148,163,184,0.05)', borderRadius: 8 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#818cf8' }}>{streak}</div>
          <div style={{ fontSize: 10, color: '#64748b' }}>Current</div>
        </div>
        <div style={{ textAlign: 'center', padding: 8, background: 'rgba(148,163,184,0.05)', borderRadius: 8 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#34d399' }}>{best}</div>
          <div style={{ fontSize: 10, color: '#64748b' }}>Best</div>
        </div>
        <div style={{ textAlign: 'center', padding: 8, background: 'rgba(148,163,184,0.05)', borderRadius: 8 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#f59e0b' }}>{total}</div>
          <div style={{ fontSize: 10, color: '#64748b' }}>Total</div>
        </div>
      </div>
    </div>
  )
}
