import React, { useState, useEffect } from 'react'
import api from '../services/api'
import { useAuthStore } from '../hooks/useAuthStore'

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('drift')
  const user = useAuthStore(s => s.user)

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      try {
        const res = await api.get('/api/leaderboard?sort=' + tab)
        setLeaders(res.data)
      } catch (e) {}
      setLoading(false)
    }
    fetch()
  }, [tab])

  const tabs = [
    { key: 'drift', label: 'Top Drift' },
    { key: 'streak', label: 'Top Streaks' },
    { key: 'points', label: 'Top Points' },
  ]

  const getMedalColor = (rank) => {
    if (rank === 1) return '#fbbf24'
    if (rank === 2) return '#94a3b8'
    if (rank === 3) return '#b45309'
    return '#64748b'
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>Leaderboard</h1>
        <p style={{ color: '#94a3b8', fontSize: 14 }}>See how you rank against other drifters</p>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={tab === t.key ? 'btn-primary btn-growth' : 'btn-primary'}
            style={{
              padding: '8px 20px', fontSize: 14,
              background: tab === t.key ? undefined : 'rgba(148, 163, 184, 0.1)',
              color: tab === t.key ? undefined : '#94a3b8',
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>Loading...</div>
      ) : leaders.length === 0 ? (
        <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: '#e2e8f0' }}>No rankings yet</h3>
          <p style={{ color: '#94a3b8' }}>Start building habits to appear on the leaderboard!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {leaders.map((entry, i) => {
            const rank = i + 1
            const isMe = user && entry.user_id === user.id
            return (
              <div key={entry.user_id || i} className="glass-card" style={{
                padding: '16px 20px',
                background: isMe ? 'rgba(99, 102, 241, 0.1)' : undefined,
                border: isMe ? '1px solid rgba(99, 102, 241, 0.3)' : undefined,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 800, fontSize: 16,
                    background: rank <= 3 ? getMedalColor(rank) + '20' : 'rgba(148, 163, 184, 0.1)',
                    color: getMedalColor(rank),
                  }}>
                    {rank <= 3 ? ['1st', '2nd', '3rd'][rank - 1] : rank}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#f1f5f9' }}>
                      {entry.display_name || entry.username}
                      {isMe && <span style={{ fontSize: 12, color: '#818cf8', marginLeft: 8 }}>(you)</span>}
                    </div>
                    <div style={{ fontSize: 13, color: '#94a3b8' }}>
                      {entry.total_habits} habits - {entry.active_streaks} active streaks
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#818cf8' }}>
                      {tab === 'drift' ? (entry.avg_drift || 0).toFixed(1) : tab === 'streak' ? entry.best_streak : entry.total_points}
                    </div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>
                      {tab === 'drift' ? 'avg drift' : tab === 'streak' ? 'best streak' : 'points'}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
