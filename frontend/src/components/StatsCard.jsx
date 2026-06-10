import React from 'react'

export default function StatsCard({ icon, label, value, color = '#6366f1' }) {
  return (
    <div className="glass-card" style={{ padding: 20, position: 'relative', overflow: 'hidden' }}>
      <div style={{
        position: 'absolute', top: -10, right: -10,
        fontSize: 48, opacity: 0.1,
      }}>
        {icon}
      </div>
      <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>
      <div style={{
        fontSize: 28, fontWeight: 800, color: '#f1f5f9',
        lineHeight: 1, marginBottom: 4,
      }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      <div style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>
        {label}
      </div>
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${color}, transparent)`,
      }} />
    </div>
  )
}
