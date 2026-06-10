import React, { useMemo } from 'react'
import { getDriftLevel } from '../utils/helpers'

export default function DriftChart({ data = [], width = 600, height = 200 }) {
  const points = useMemo(() => {
    if (!data.length) return []
    const maxX = data.length - 1
    const padding = 20
    const chartW = width - padding * 2
    const chartH = height - padding * 2
    return data.map((d, i) => ({
      x: padding + (i / Math.max(maxX, 1)) * chartW,
      y: padding + chartH - (d.value / 100) * chartH,
      value: d.value,
      label: d.label,
    }))
  }, [data, width, height])

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const areaD = pathD + ` L ${points[points.length - 1]?.x || 0} ${height - 20} L ${points[0]?.x || 0} ${height - 20} Z`

  const avgValue = data.length ? data.reduce((s, d) => s + d.value, 0) / data.length : 0
  const currentValue = data.length ? data[data.length - 1].value : 0
  const trend = data.length >= 2 ? data[data.length - 1].value - data[data.length - 2].value : 0

  return (
    <div className="glass-card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9' }}>Drift History</h3>
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: getDriftLevel(currentValue).color }}>
              {currentValue.toFixed(1)}%
            </div>
            <div style={{ fontSize: 11, color: '#64748b' }}>Current</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: trend >= 0 ? '#34d399' : '#ef4444' }}>
              {trend >= 0 ? '+' : ''}{trend.toFixed(1)}
            </div>
            <div style={{ fontSize: 11, color: '#64748b' }}>Trend</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#94a3b8' }}>
              {avgValue.toFixed(1)}%
            </div>
            <div style={{ fontSize: 11, color: '#64748b' }}>Average</div>
          </div>
        </div>
      </div>

      <svg width={width} height={height} style={{ display: 'block' }}>
        <defs>
          <linearGradient id="driftGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map(v => (
          <line key={v} x1={20} y1={20 + (100 - v) / 100 * (height - 40)} x2={width - 20} y2={20 + (100 - v) / 100 * (height - 40)}
            stroke="rgba(148, 163, 184, 0.1)" strokeWidth="1" />
        ))}

        {/* Area fill */}
        {points.length > 1 && <path d={areaD} fill="url(#driftGrad)" />}

        {/* Line */}
        {points.length > 1 && <path d={pathD} fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}

        {/* Points */}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill={getDriftLevel(p.value).color} />
        ))}
      </svg>

      {/* X-axis labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, padding: '0 20px' }}>
        {data.filter((_, i) => i % Math.max(1, Math.floor(data.length / 5)) === 0).map((d, i) => (
          <span key={i} style={{ fontSize: 11, color: '#64748b' }}>{d.label}</span>
        ))}
      </div>
    </div>
  )
}
