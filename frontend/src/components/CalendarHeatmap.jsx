import React from 'react'
import { generateHabitColor } from '../utils/helpers'

export default function CalendarHeatmap({ data = [], color = '#6366f1' }) {
  const weeks = []
  const today = new Date()
  const startDate = new Date(today)
  startDate.setDate(startDate.getDate() - 364)

  // Align to Sunday
  startDate.setDate(startDate.getDate() - startDate.getDay())

  const dataMap = {}
  data.forEach(d => {
    const key = new Date(d.date).toISOString().split('T')[0]
    dataMap[key] = d.count || d.value || 1
  })

  for (let w = 0; w < 53; w++) {
    const week = []
    for (let d = 0; d < 7; d++) {
      const date = new Date(startDate)
      date.setDate(date.getDate() + w * 7 + d)
      const key = date.toISOString().split('T')[0]
      week.push({
        date,
        count: dataMap[key] || 0,
        isFuture: date > today,
      })
    }
    weeks.push(week)
  }

  const getColor = (count) => {
    if (count === 0) return 'rgba(148, 163, 184, 0.05)'
    if (count === 1) return `${color}33`
    if (count <= 3) return `${color}66`
    if (count <= 5) return `${color}99`
    return color
  }

  return (
    <div style={{ display: 'flex', gap: 3, overflowX: 'auto' }}>
      {weeks.map((week, wi) => (
        <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {week.map((day, di) => (
            <div
              key={di}
              title={`${day.date.toLocaleDateString()}: ${day.count} check-ins`}
              style={{
                width: 12, height: 12, borderRadius: 3,
                background: day.isFuture ? 'transparent' : getColor(day.count),
                cursor: 'pointer',
              }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
