import React, { useState, useEffect, useRef } from 'react'
import { timeAgo } from '../utils/helpers'

export default function NotificationBell({ count = 0, notifications = [] }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const getTypeColor = (type) => {
    switch (type) {
      case 'drift_milestone': return '#34d399'
      case 'streak_warning': return '#f59e0b'
      case 'bet_won': return '#10b981'
      case 'bet_lost': return '#ef4444'
      case 'challenge_invite': return '#8b5cf6'
      default: return '#6366f1'
    }
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen(!open)} style={{
        background: 'none', border: 'none', cursor: 'pointer',
        position: 'relative', padding: 8, borderRadius: 8,
      }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {count > 0 && (
          <span style={{
            position: 'absolute', top: 2, right: 2,
            width: 18, height: 18, borderRadius: '50%',
            background: '#ef4444', color: '#fff',
            fontSize: 10, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {count > 9 ? '9+' : count}
          </span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: '100%', right: 0, width: 360,
          background: 'rgba(15, 15, 26, 0.95)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(148, 163, 184, 0.15)',
          borderRadius: 12, padding: 0, zIndex: 100,
          maxHeight: 400, overflow: 'auto',
        }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(148, 163, 184, 0.1)' }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: '#f1f5f9' }}>Notifications</h4>
          </div>
          {notifications.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: '#64748b', fontSize: 13 }}>
              No notifications yet
            </div>
          ) : (
            notifications.map((n, i) => (
              <div key={i} style={{
                padding: '12px 16px', borderBottom: '1px solid rgba(148, 163, 184, 0.05)',
                display: 'flex', gap: 12, alignItems: 'flex-start',
                background: n.is_read ? 'transparent' : 'rgba(99, 102, 241, 0.05)',
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%', marginTop: 6, flexShrink: 0,
                  background: getTypeColor(n.type),
                }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0', marginBottom: 2 }}>{n.title}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.4 }}>{n.message}</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>{timeAgo(n.created_at)}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
