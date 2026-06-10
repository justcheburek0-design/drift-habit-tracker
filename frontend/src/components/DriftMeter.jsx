import React from 'react'
import { getDriftLevel } from '../utils/helpers'

export default function DriftMeter({ score, size = 'md', showLabel = true }) {
  const level = getDriftLevel(score)
  const sizes = { sm: 60, md: 100, lg: 160 }
  const s = sizes[size] || 100
  const strokeWidth = s * 0.08
  const radius = (s - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ position: 'relative', width: s, height: s }}>
        <svg width={s} height={s} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={s / 2} cy={s / 2} r={radius}
            fill="none" stroke="rgba(148, 163, 184, 0.1)" strokeWidth={strokeWidth} />
          <circle cx={s / 2} cy={s / 2} r={radius}
            fill="none" stroke={level.color} strokeWidth={strokeWidth}
            strokeDasharray={circumference} strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.5s ease' }} />
        </svg>
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{ fontSize: s * 0.25, fontWeight: 800, color: level.color }}>
            {Math.round(score)}
          </span>
          <span style={{ fontSize: s * 0.1, color: '#64748b' }}>DRIFT</span>
        </div>
      </div>
      {showLabel && (
        <span style={{ fontSize: 12, fontWeight: 600, color: level.color }}>
          {level.label}
        </span>
      )}
    </div>
  )
}
