import React, { useState } from 'react'

export default function Tooltip({ children, content, position = 'top' }) {
  const [visible, setVisible] = useState(false)

  const positions = {
    top: { bottom: '100%', left: '50%', transform: 'translateX(-50%)' },
    bottom: { top: '100%', left: '50%', transform: 'translateX(-50%)' },
    left: { right: '100%', top: '50%', transform: 'translateY(-50%)' },
    right: { left: '100%', top: '50%', transform: 'translateY(-50%)' },
  }

  return (
    <div
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && content && (
        <div style={{
          position: 'absolute', ...positions[position],
          padding: '6px 12px', borderRadius: 6,
          background: 'rgba(15, 15, 26, 0.95)',
          border: '1px solid rgba(148, 163, 184, 0.15)',
          fontSize: 12, color: '#e2e8f0', whiteSpace: 'nowrap',
          zIndex: 100, pointerEvents: 'none',
          backdropFilter: 'blur(10px)',
        }}>
          {content}
        </div>
      )}
    </div>
  )
}
