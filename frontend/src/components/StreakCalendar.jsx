import React from 'react'
import { formatDate, getDayName } from '../utils/helpers'

export default function StreakCalendar({ checkIns = [], days = 30 }) {
  const today = new Date()
  const dates = []

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    dates.push(date)
  }

  const checkInSet = new Set(
    checkIns.map(ci => new Date(ci.created_at).toISOString().split('T')[0])
  )

  return (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
      {dates.map((date, i) => {
        const key = date.toISOString().split('T')[0]
        const checked = checkInSet.has(key)
        const isToday = key === today.toISOString().split('T')[0]

        return (
          <div
            key={i}
            title={`${formatDate(date)}: ${checked ? 'Checked in' : 'Missed'}`}
            style={{
              width: 28, height: 28, borderRadius: 6,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              background: checked ? 'rgba(52, 211, 153, 0.2)' : 'rgba(148, 163, 184, 0.05)',
              border: isToday ? '1px solid rgba(99, 102, 241, 0.5)' : '1px solid transparent',
              fontSize: 9, color: checked ? '#34d399' : '#64748b',
              fontWeight: isToday ? 700 : 400,
            }}
          >
            {date.getDate()}
          </div>
        )
      })}
    </div>
  )
}
