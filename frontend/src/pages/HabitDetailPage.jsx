import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useHabitsStore } from '../hooks/useHabitsStore'
import DriftOrb from '../components/DriftOrb'

export default function HabitDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { habits, checkIn, checkingIn, pauseHabit, resumeHabit, abandonHabit } = useHabitsStore()
  const [note, setNote] = useState('')
  const [showNote, setShowNote] = useState(false)
  const [toast, setToast] = useState(null)

  const habit = habits.find(h => h.id === parseInt(id))

  if (!habit) {
    return (
      <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Habit not found</h2>
        <Link to="/habits" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-block', marginTop: 16 }}>
          Back to Habits
        </Link>
      </div>
    )
  }

  const handleCheckIn = async () => {
    try {
      const result = await checkIn(habit.id, note || undefined)
      setNote('')
      setShowNote(false)
      setToast({ type: 'success', message: result.milestones?.length > 0 ? result.milestones[0] : '+' + result.points_earned + ' points!' })
      setTimeout(() => setToast(null), 3000)
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.detail || 'Check-in failed' })
      setTimeout(() => setToast(null), 3000)
    }
  }

  const handleAbandon = async () => {
    if (confirm('Are you sure? This cannot be undone.')) {
      await abandonHabit(habit.id)
      navigate('/habits')
    }
  }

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <Link to="/habits" style={{ color: '#818cf8', textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>
        {'<- Back to Habits'}
      </Link>

      <div className="glass-card" style={{ padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 32, flexWrap: 'wrap' }}>
          <DriftOrb score={habit.drift_score} size={180} />
          <div style={{ flex: 1, minWidth: 250 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9' }}>{habit.name}</h1>
              <span className="badge" style={{ background: levelColor + '15', color: levelColor }}>
                {habit.drift_level}
              </span>
            </div>
            {habit.description && (
              <p style={{ color: '#94a3b8', fontSize: 15, marginBottom: 16, lineHeight: 1.5 }}>{habit.description}</p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
              <div style={{ textAlign: 'center', padding: '12px 20px', borderRadius: 12, background: 'rgba(99, 102, 241, 0.08)' }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#818cf8' }}>{habit.current_streak}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Current Streak</div>
              </div>
              <div style={{ textAlign: 'center', padding: '12px 20px', borderRadius: 12, background: 'rgba(16, 185, 129, 0.08)' }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#34d399' }}>{habit.best_streak}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Best Streak</div>
              </div>
              <div style={{ textAlign: 'center', padding: '12px 20px', borderRadius: 12, background: 'rgba(245, 158, 11, 0.08)' }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#fbbf24' }}>{habit.total_check_ins}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Check-ins</div>
              </div>
              <div style={{ textAlign: 'center', padding: '12px 20px', borderRadius: 12, background: 'rgba(239, 68, 68, 0.08)' }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#f87171' }}>{habit.total_missed}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>Missed</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button className="btn-primary btn-growth"
                onClick={showNote ? handleCheckIn : () => setShowNote(true)}
                disabled={checkingIn === habit.id}
                style={{ padding: '12px 32px', fontSize: 15 }}>
                {checkingIn === habit.id ? '...' : 'Check In'}
              </button>
              {habit.status === 'active' ? (
                <button className="btn-primary" onClick={() => pauseHabit(habit.id)}
                  style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24' }}>Pause</button>
              ) : habit.status === 'paused' ? (
                <button className="btn-primary btn-growth" onClick={() => resumeHabit(habit.id)}>Resume</button>
              ) : null}
              <button className="btn-primary btn-decay" onClick={handleAbandon}>Abandon</button>
            </div>

            {showNote && (
              <div style={{ marginTop: 16 }}>
                <textarea className="textarea-dark" value={note} onChange={e => setNote(e.target.value)}
                  placeholder="Add a note (optional)..." style={{ minHeight: 80 }} />
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <button className="btn-primary btn-growth" onClick={handleCheckIn}>Confirm</button>
                  <button className="btn-primary" onClick={() => { setShowNote(false); setNote('') }}
                    style={{ background: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8' }}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 12 }}>Drift Analysis</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8', fontSize: 14 }}>Current Drift</span>
              <span style={{ color: levelColor, fontWeight: 600 }}>{habit.drift_score.toFixed(1)}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8', fontSize: 14 }}>Level</span>
              <span style={{ color: levelColor, fontWeight: 600 }}>{habit.drift_level}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8', fontSize: 14 }}>Decay Estimate</span>
              <span style={{ color: '#f87171', fontWeight: 600 }}>{habit.decay_estimate} days</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8', fontSize: 14 }}>Growth to Rooted</span>
              <span style={{ color: '#34d399', fontWeight: 600 }}>{habit.growth_estimate} days</span>
            </div>
          </div>
        </div>
        <div className="glass-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 12 }}>Settings</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8', fontSize: 14 }}>Category</span>
              <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{habit.category}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8', fontSize: 14 }}>Target/Week</span>
              <span style={{ color: '#e2e8f0', fontWeight: 500 }}>{habit.target_per_week} days</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8', fontSize: 14 }}>Stake</span>
              <span style={{ color: habit.has_stake ? '#fbbf24' : '#64748b', fontWeight: 500 }}>
                {habit.has_stake ? '$' + habit.stake_amount : 'None'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8', fontSize: 14 }}>Status</span>
              <span style={{ fontWeight: 500, color: habit.status === 'active' ? '#34d399' : habit.status === 'paused' ? '#fbbf24' : '#f87171' }}>
                {habit.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      {toast && <div className={'toast toast-' + toast.type}>{toast.message}</div>}
    </div>
  )
}
