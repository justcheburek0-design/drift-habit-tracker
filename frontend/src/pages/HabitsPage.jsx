import React, { useEffect, useState } from 'react'
import { useHabitsStore } from '../hooks/useHabitsStore'
import HabitCard from '../components/HabitCard'
import CreateHabitModal from '../components/CreateHabitModal'

export default function HabitsPage() {
  const { habits, loading, fetchHabits, addHabit, checkIn, checkingIn } = useHabitsStore()
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState('all')
  const [toast, setToast] = useState(null)

  useEffect(() => { fetchHabits() }, [])

  const handleCheckIn = async (habitId) => {
    try {
      const result = await checkIn(habitId)
      if (result.milestones?.length > 0) {
        setToast({ type: 'success', message: result.milestones[0] })
      } else {
        setToast({ type: 'success', message: `+${result.points_earned} points!` })
      }
      setTimeout(() => setToast(null), 3000)
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.detail || 'Check-in failed' })
      setTimeout(() => setToast(null), 3000)
    }
  }

  const handleCreate = async (data) => {
    await addHabit(data)
    setShowCreate(false)
    setToast({ type: 'success', message: 'Habit created!' })
    setTimeout(() => setToast(null), 3000)
  }

  const filtered = habits.filter(h => {
    if (filter === 'active') return h.status === 'active'
    if (filter === 'paused') return h.status === 'paused'
    if (filter === 'critical') return h.drift_score < 20
    if (filter === 'strong') return h.drift_score >= 75
    return true
  })

  const filters = [
    { key: 'all', label: 'All', count: habits.length },
    { key: 'active', label: 'Active', count: habits.filter(h => h.status === 'active').length },
    { key: 'strong', label: 'Strong', count: habits.filter(h => h.drift_score >= 75).length },
    { key: 'critical', label: 'Critical', count: habits.filter(h => h.drift_score < 20).length },
    { key: 'paused', label: 'Paused', count: habits.filter(h => h.status === 'paused').length },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>
            My Habits
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 14 }}>
            {habits.length} habit{habits.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <button className="btn-primary btn-growth" onClick={() => setShowCreate(true)}>
          + New Habit
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              padding: '8px 16px', borderRadius: 10, fontSize: 13, fontWeight: 500,
              border: '1px solid',
              borderColor: filter === f.key ? '#6366f1' : 'rgba(42, 42, 74, 0.5)',
              background: filter === f.key ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
              color: filter === f.key ? '#818cf8' : '#94a3b8',
              cursor: 'pointer', transition: 'all 0.2s',
            }}
          >
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: '#e2e8f0' }}>
            {habits.length === 0 ? 'No habits yet' : 'No habits match this filter'}
          </h3>
          <p style={{ color: '#94a3b8', marginBottom: 20 }}>
            {habits.length === 0 ? 'Create your first habit to get started!' : 'Try a different filter'}
          </p>
          {habits.length === 0 && (
            <button className="btn-primary btn-growth" onClick={() => setShowCreate(true)}>
              Create First Habit
            </button>
          )}
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
          gap: 16,
        }}>
          {filtered.map(habit => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onCheckIn={handleCheckIn}
              checkingIn={checkingIn}
            />
          ))}
        </div>
      )}

      {showCreate && (
        <CreateHabitModal
          onClose={() => setShowCreate(false)}
          onSubmit={handleCreate}
        />
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  )
}
