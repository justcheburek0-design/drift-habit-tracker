import React from 'react'

const styles = {
  position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
  display: 'flex', flexDirection: 'column', gap: 8,
}

const toastStyle = {
  success: { background: 'rgba(52, 211, 153, 0.15)', border: '1px solid rgba(52, 211, 153, 0.2)', color: '#34d399' },
  error: { background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444' },
  warning: { background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.2)', color: '#f59e0b' },
  info: { background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.2)', color: '#818cf8' },
}

export default function ToastContainer({ toasts, onRemove }) {
  if (!toasts || toasts.length === 0) return null

  return (
    <div style={styles}>
      {toasts.map(toast => (
        <div
          key={toast.id}
          onClick={() => onRemove(toast.id)}
          style={{
            padding: '12px 20px', borderRadius: 10,
            fontSize: 14, fontWeight: 500,
            cursor: 'pointer', minWidth: 280,
            backdropFilter: 'blur(10px)',
            ...toastStyle[toast.type] || toastStyle.info,
            animation: 'slideIn 0.3s ease',
          }}
        >
          {toast.message}
        </div>
      ))}
    </div>
  )
}
