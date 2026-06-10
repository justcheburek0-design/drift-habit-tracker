import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../hooks/useAuthStore'

export default function SettingsPage() {
  const { user, logout } = useAuthStore()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }, 500)
  }

  const sections = [
    {
      title: 'Account',
      fields: [
        { label: 'Username', value: user?.username || '', key: 'username' },
        { label: 'Email', value: user?.email || '', key: 'email' },
      ],
    },
    {
      title: 'Notifications',
      fields: [
        { label: 'Email notifications', type: 'toggle', default: true, key: 'email_notifications' },
        { label: 'Drift alerts', type: 'toggle', default: true, key: 'drift_alerts' },
        { label: 'Bet reminders', type: 'toggle', default: true, key: 'bet_reminders' },
        { label: 'Challenge updates', type: 'toggle', default: true, key: 'challenge_updates' },
      ],
    },
    {
      title: 'Appearance',
      fields: [
        { label: 'Theme', type: 'select', options: ['Dark', 'Light', 'System'], default: 'Dark', key: 'theme' },
        { label: 'Compact mode', type: 'toggle', default: false, key: 'compact_mode' },
      ],
    },
  ]

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>Settings</h1>
        <p style={{ fontSize: 14, color: '#94a3b8' }}>Manage your account and preferences</p>
      </div>

      {saved && (
        <div className="badge" style={{
          background: 'rgba(52, 211, 153, 0.15)', color: '#34d399',
          marginBottom: 16, padding: '8px 16px', display: 'inline-block',
        }}>
          Settings saved!
        </div>
      )}

      {sections.map(section => (
        <div key={section.title} className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#e2e8f0', marginBottom: 16 }}>{section.title}</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {section.fields.map(field => (
              <div key={field.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: 14, color: '#cbd5e1' }}>{field.label}</label>

                {field.type === 'toggle' ? (
                  <div style={{
                    width: 44, height: 24, borderRadius: 12,
                    background: field.default ? '#6366f1' : 'rgba(148, 163, 184, 0.2)',
                    cursor: 'pointer', position: 'relative',
                    transition: 'background 0.2s',
                  }}>
                    <div style={{
                      width: 20, height: 20, borderRadius: '50%',
                      background: '#fff', position: 'absolute',
                      top: 2, left: field.default ? 22 : 2,
                      transition: 'left 0.2s',
                    }} />
                  </div>
                ) : field.type === 'select' ? (
                  <select className="input-dark" style={{ width: 140, padding: '6px 12px' }}>
                    {field.options.map(opt => (
                      <option key={opt} value={opt} selected={opt === field.default}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input className="input-dark" defaultValue={field.value}
                    style={{ width: 240, padding: '6px 12px' }} />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="glass-card" style={{ padding: 20, marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#ef4444', marginBottom: 12 }}>Danger Zone</h3>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn-primary btn-decay" onClick={logout}
            style={{ padding: '8px 16px', fontSize: 13 }}>
            Sign Out
          </button>
          <button style={{
            padding: '8px 16px', fontSize: 13, borderRadius: 8,
            border: '1px solid rgba(239, 68, 68, 0.3)',
            background: 'transparent', color: '#ef4444', cursor: 'pointer',
          }}>
            Delete Account
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginBottom: 32 }}>
        <Link to="/profile" className="btn-ghost" style={{ padding: '10px 20px', fontSize: 14 }}>
          Cancel
        </Link>
        <button className="btn-primary" onClick={handleSave}
          style={{ padding: '10px 24px', fontSize: 14 }}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}
