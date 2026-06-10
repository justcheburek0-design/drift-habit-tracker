import React, { useState, useEffect } from 'react'
import api from '../services/api'

export default function BetsPage() {
  const [bets, setBets] = useState([])
  const [loading, setLoading] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ amount: 10, target_days: 7, description: '' })

  const fetchBets = async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/bets')
      setBets(res.data)
    } catch (e) {}
    setLoading(false)
  }

  useEffect(() => { fetchBets() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await api.post('/api/bets', {
        ...form,
        amount: parseFloat(form.amount),
        target_days: parseInt(form.target_days),
      })
      setShowCreate(false)
      fetchBets()
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to create bet')
    }
  }

  const getStatusColor = (status) => {
    if (status === 'won') return '#34d399'
    if (status === 'lost') return '#ef4444'
    if (status === 'active') return '#818cf8'
    return '#94a3b8'
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: '#f1f5f9', marginBottom: 4 }}>Bets</h1>
          <p style={{ color: '#94a3b8', fontSize: 14 }}>Stake money on your habits</p>
        </div>
        <button className="btn-primary btn-growth" onClick={() => setShowCreate(true)}>New Bet</button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>Loading...</div>
      ) : bets.length === 0 ? (
        <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: '#e2e8f0' }}>No bets yet</h3>
          <p style={{ color: '#94a3b8', marginBottom: 20 }}>Create a bet to hold yourself accountable</p>
          <button className="btn-primary btn-growth" onClick={() => setShowCreate(true)}>Create First Bet</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {bets.map(bet => (
            <div key={bet.id} className="glass-card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: '#f1f5f9', marginBottom: 4 }}>{bet.habit_name}</h3>
                  <p style={{ color: '#94a3b8', fontSize: 13 }}>{bet.description}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: getStatusColor(bet.status) }}>${bet.amount}</div>
                  <span className="badge" style={{ background: getStatusColor(bet.status) + '15', color: getStatusColor(bet.status) }}>
                    {bet.status}
                  </span>
                </div>
              </div>
              <div style={{ marginTop: 12, display: 'flex', gap: 16, fontSize: 13, color: '#94a3b8' }}>
                <span>Target: {bet.target_days} days</span>
                <span>Completed: {bet.completed_days}/{bet.target_days}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', padding: 24,
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: 460, padding: 32 }}>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', marginBottom: 20 }}>New Bet</h2>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>Amount ($)</label>
                <input className="input-dark" type="number" min={1} value={form.amount}
                  onChange={e => setForm(f => ({...f, amount: e.target.value}))} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>Target Days</label>
                <input className="input-dark" type="number" min={1} max={30} value={form.target_days}
                  onChange={e => setForm(f => ({...f, target_days: e.target.value}))} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>Description</label>
                <textarea className="textarea-dark" value={form.description}
                  onChange={e => setForm(f => ({...f, description: e.target.value}))}
                  placeholder="What are you betting on?" style={{ minHeight: 80 }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="submit" className="btn-primary btn-growth" style={{ flex: 1, padding: '14px' }}>Place Bet</button>
                <button type="button" onClick={() => setShowCreate(false)} className="btn-primary"
                  style={{ padding: '14px 24px', background: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
