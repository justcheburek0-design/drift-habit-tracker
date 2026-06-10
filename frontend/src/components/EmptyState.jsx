import React from 'react'

export default function EmptyState({ title = 'Nothing here yet', subtitle = '', action, actionLabel }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '48px 24px', textAlign: 'center',
    }}>
      <div style={{
        width: 80, height: 80, borderRadius: '50%',
        background: 'rgba(99, 102, 241, 0.1)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 16, fontSize: 32,
      }}>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="1.5">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      </div>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: '#e2e8f0', marginBottom: 8 }}>{title}</h3>
      {subtitle && <p style={{ fontSize: 14, color: '#94a3b8', marginBottom: 20, maxWidth: 400 }}>{subtitle}</p>}
      {action && actionLabel && (
        <button className="btn-primary" onClick={action}
          style={{ padding: '10px 20px', fontSize: 14 }}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}
