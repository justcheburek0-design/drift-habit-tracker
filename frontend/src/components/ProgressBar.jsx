import React from 'react'

export default function ProgressBar({ value = 0, max = 100, color = '#6366f1', height = 8, showLabel = false, animated = true }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div style={{ width: '100%' }}>
      {showLabel && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>{value}</span>
          <span style={{ fontSize: 12, color: '#64748b' }}>{max}</span>
        </div>
      )}
      <div style={{
        width: '100%', height, borderRadius: height / 2,
        background: 'rgba(148, 163, 184, 0.1)', overflow: 'hidden',
      }}>
        <div style={{
          width: `${pct}%`, height: '100%', borderRadius: height / 2,
          background: `linear-gradient(90deg, ${color}, ${color}cc)`,
          transition: animated ? 'width 0.5s ease' : 'none',
        }} />
      </div>
    </div>
  )
}
