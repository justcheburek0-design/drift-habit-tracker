import React from 'react'

export default function LoadingSpinner({ size = 40, color = '#6366f1' }) {
  return (
    <div style={{
      width: size, height: size,
      border: `${size * 0.08}px solid rgba(148, 163, 184, 0.1)`,
      borderTop: `${size * 0.08}px solid ${color}`,
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    }} />
  )
}
