import React from 'react'

const variants = {
  default: { background: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8' },
  success: { background: 'rgba(52, 211, 153, 0.1)', color: '#34d399' },
  warning: { background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' },
  error: { background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' },
  info: { background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8' },
}

export default function Badge({ children, variant = 'default' }) {
  const v = variants[variant] || variants.default
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 8px', borderRadius: 6,
      fontSize: 11, fontWeight: 600,
      background: v.background, color: v.color,
    }}>
      {children}
    </span>
  )
}
