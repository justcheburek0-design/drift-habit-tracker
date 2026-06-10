import React from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useAuthStore } from '../hooks/useAuthStore'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/habits', label: 'Habits', icon: '🌱' },
  { to: '/bets', label: 'Bets', icon: '🎯' },
  { to: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
  { to: '/profile', label: 'Profile', icon: '👤' },
]

export default function Layout() {
  const user = useAuthStore(s => s.user)
  const logout = useAuthStore(s => s.logout)
  const location = useLocation()

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(15, 15, 26, 0.95)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(99, 102, 241, 0.15)',
        padding: '0 24px',
      }}>
        <div style={{
          maxWidth: 1200, margin: '0 auto', display: 'flex',
          alignItems: 'center', justifyContent: 'space-between', height: 64
        }}>
          <NavLink to="/dashboard" style={{
            textDecoration: 'none', fontSize: 22, fontWeight: 800,
            color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span style={{ fontSize: 26 }}>🌊</span>
            <span className="gradient-text">Drift</span>
          </NavLink>

          {/* Desktop Nav */}
          <nav style={{ display: 'flex', gap: 4 }}>
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                style={({ isActive }) => ({
                  padding: '8px 16px',
                  borderRadius: 10,
                  textDecoration: 'none',
                  fontSize: 14,
                  fontWeight: 500,
                  color: location.pathname === item.to ? '#818cf8' : '#94a3b8',
                  background: location.pathname === item.to ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                  transition: 'all 0.2s ease',
                  display: 'flex', alignItems: 'center', gap: 6,
                })}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#e2e8f0' }}>
                {user?.display_name || user?.username}
              </div>
              <div style={{ fontSize: 12, color: '#818cf8' }}>
                ⭐ {user?.total_points?.toFixed(0) || 0} pts
              </div>
            </div>
            <button
              onClick={logout}
              style={{
                background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#f87171', padding: '6px 12px', borderRadius: 8,
                cursor: 'pointer', fontSize: 13, fontWeight: 500,
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main style={{ flex: 1, marginTop: 64, padding: '32px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }} className="page-enter">
          <Outlet />
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(99, 102, 241, 0.1)',
        padding: '24px', textAlign: 'center',
        color: '#64748b', fontSize: 13,
      }}>
        Drift v1.0 — Habits that grow and decay 🌊
      </footer>
    </div>
  )
}
