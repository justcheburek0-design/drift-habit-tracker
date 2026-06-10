import React from 'react'

export default function TabBar({ tabs, activeTab, onChange }) {
  return (
    <div style={{
      display: 'flex', gap: 4, padding: 4,
      background: 'rgba(148, 163, 184, 0.05)',
      borderRadius: 12, width: 'fit-content',
    }}>
      {tabs.map(tab => (
        <button key={tab.key} onClick={() => onChange(tab.key)} style={{
          padding: '8px 16px', borderRadius: 8, border: 'none', cursor: 'pointer',
          fontSize: 13, fontWeight: 600,
          background: activeTab === tab.key ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
          color: activeTab === tab.key ? '#818cf8' : '#94a3b8',
          transition: 'all 0.2s',
        }}>
          {tab.label}
        </button>
      ))}
    </div>
  )
}
