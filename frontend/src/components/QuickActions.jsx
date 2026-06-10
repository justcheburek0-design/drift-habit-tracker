import React from 'react'
import { Link } from 'react-router-dom'

const actions = [
  { to: '/habits', label: 'View Habits', color: '#6366f1', icon: 'H' },
  { to: '/bets', label: 'My Bets', color: '#f59e0b', icon: 'B' },
  { to: '/leaderboard', label: 'Leaderboard', color: '#10b981', icon: 'L' },
  { to: '/profile', label: 'Profile', color: '#8b5cf6', icon: 'P' },
]

export default function QuickActions() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
      {actions.map(a => (
        <Link key={a.to} to={a.to} className="glass-card" style={{
          padding: 16, textDecoration: 'none', display: 'flex',
          alignItems: 'center', gap: 12, transition: 'all 0.2s',
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: a.color + '15', color: a.color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, fontWeight: 700,
          }}>
            {a.icon}
          </div>
          <span style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>{a.label}</span>
        </Link>
      ))}
    </div>
  )
}
