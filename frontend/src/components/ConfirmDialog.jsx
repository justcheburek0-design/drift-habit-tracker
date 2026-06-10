import React from 'react'
import Modal from './Modal'

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false }) {
  return (
    <Modal open={open} onClose={onClose} title={title} width={400}>
      <p style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.5, marginBottom: 24 }}>
        {message}
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
        <button className="btn-ghost" onClick={onClose}
          style={{ padding: '8px 16px', fontSize: 13 }}>
          {cancelLabel}
        </button>
        <button
          className={danger ? 'btn-decay' : 'btn-growth'}
          onClick={() => { onConfirm(); onClose() }}
          style={{ padding: '8px 16px', fontSize: 13 }}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
