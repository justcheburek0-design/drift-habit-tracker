import React, { useState } from 'react'

const CATEGORIES = [
  'health', 'fitness', 'learning', 'productivity',
  'mindfulness', 'social', 'creative', 'finance', 'other'
]

export default function CreateHabitModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'health',
    target_per_week: 5,
    has_stake: false,
    stake_amount: 10,
  })

  const handleChange = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm(f => ({ ...f, [field]: val }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      ...form,
      target_per_week: parseInt(form.target_per_week),
      stake_amount: form.has_stake ? parseFloat(form.stake_amount) : 0,
    })
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
      padding: 24,
    }}>
      <div className="glass-card" style={{
        width: '100%', maxWidth: 500, padding: 32,
        maxHeight: '90vh', overflow: 'auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9' }}>New Habit</h2>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', color: '#94a3b8',
            fontSize: 24, cursor: 'pointer', padding: 4,
          }}>x</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
              Habit Name *
            </label>
            <input className="input-dark" value={form.name} onChange={handleChange('name')}
              placeholder="e.g. Morning meditation" required />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
              Description
            </label>
            <textarea className="textarea-dark" value={form.description} onChange={handleChange('description')}
              placeholder="Why is this habit important to you?" style={{ minHeight: 80 }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
              Category
            </label>
            <select className="input-dark" value={form.category} onChange={handleChange('category')}>
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
              Target per week
            </label>
            <input className="input-dark" type="number" min={1} max={7}
              value={form.target_per_week} onChange={handleChange('target_per_week')} />
          </div>

          <div style={{
            padding: 16, borderRadius: 12,
            background: 'rgba(245, 158, 11, 0.05)',
            border: '1px solid rgba(245, 158, 11, 0.2)',
          }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
              <input type="checkbox" checked={form.has_stake} onChange={handleChange('has_stake')}
                style={{ width: 18, height: 18 }} />
              <span style={{ fontSize: 14, fontWeight: 600, color: '#fbbf24' }}>
                Add a stake (bet on yourself)
              </span>
            </label>
            {form.has_stake && (
              <div style={{ marginTop: 12 }}>
                <label style={{ display: 'block', fontSize: 13, color: '#94a3b8', marginBottom: 4 }}>
                  Stake amount ($)
                </label>
                <input className="input-dark" type="number" min={1}
                  value={form.stake_amount} onChange={handleChange('stake_amount')} />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button type="submit" className="btn-primary btn-growth" style={{ flex: 1, padding: '14px' }}>
              Create Habit
            </button>
            <button type="button" onClick={onClose} className="btn-primary"
              style={{ padding: '14px 24px', background: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8' }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
