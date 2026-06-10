import React from 'react'
import { generateHabitColor } from '../utils/helpers'

export default function Avatar({ name, size = 40 }) {
  const initials = (name || 'U').slice(0, 2).toUpperCase()
  const color = generateHabitColor(name || 'user')

  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: `linear-gradient(135deg, ${color}, ${color}88)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.4, fontWeight: 700, color: '#fff',
      flexShrink: 0,
    }}>
      {initials}
    </div>
  )
}
