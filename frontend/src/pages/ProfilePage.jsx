import React, { useState } from 'react'
import { useAuthStore } from '../hooks/useAuthStore'
import { useHabitsStore } from '../hooks/useHabitsStore'
import StatsCard from '../components/StatsCard'

export default function ProfilePage() {
  const user = useAuthStore(s => s.user)
  const logout = useAuthStore(s => s.logout)
  const { stats } = useHabitsStore()
  const [editing, setEditing] = useState(false)
  const [displayName, setDisplayName] = useState(user?.display_name || '')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>Profile</h1>

      <div className="glass-card" style={{ padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32, fontWeight: 800, color: '#fff',
          }}>
            {(user?.display_name || user?.username || '?')[0].toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            {editing ? (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input className="input-dark" value={displayName}
                  onChange={e => setDisplayName(e.target.value)} style={{ fontSize: 18, fontWeight: 700 }} />
                <button className="btn-primary btn-growth" onClick={() => setEditing(false)} style={{ padding: '8px 16px' }}>Save</button>
              </div>
            ) : (
              <h2 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>
                {user?.display_name || user?.username}
                <button onClick={() => setEditing(true)} style={{
                  background: 'none', border: 'none', color: '#64748b',
                  cursor: 'pointer', fontSize: 14, marginLeft: 8,
                }}>Edit</button>
              </h2>
            )}
            <p style={{ color: '#94a3b8', fontSize: 14 }}>@{user?.username}</p>
            <p style={{ color: '#64748b', fontSize: 13 }}>Joined {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'recently'}</p>
          </div>
          <button onClick={logout} className="btn-primary btn-decay" style={{ padding: '10px 20px' }}>Logout</button>
        </div>
      </div>

      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
          <StatsCard icon="H" label="Total Habits" value={stats.total_habits} color="#6366f1" />
          <StatsCard icon="C" label="Check-ins" value={stats.total_check_ins} color="#10b981" />
          <StatsCard icon="S" label="Active Streaks" value={stats.active_streaks} color="#f59e0b" />
          <StatsCard icon="P" label="Points" value={user?.total_points?.toFixed(0) || 0} color="#8b5cf6" />
        </div>
      )}

      <div className="glass-card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 16 }}>Drift Levels Guide</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { range: '90-100', label: 'Unbreakable', color: '#34d399' },
            { range: '75-89', label: 'Deeply Rooted', color: '#10b981' },
            { range: '60-74', label: 'Growing', color: '#2dd4bf' },
            { range: '40-59', label: 'Developing', color: '#6366f1' },
            { range: '20-39', label: 'Fragile', color: '#f59e0b' },
            { range: '0-19', label: 'Critical', color: '#ef4444' },
          ].map(level => (
            <div key={level.range} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: level.color }} />
              <span style={{ fontSize: 14, fontWeight: 600, color: level.color, width: 140 }}>{level.label}</span>
              <span style={{ fontSize: 13, color: '#94a3b8' }}>{level.range}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
