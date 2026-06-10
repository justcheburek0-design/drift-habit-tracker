import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../hooks/useAuthStore'

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: '', email: '', password: '', confirmPassword: '', displayName: ''
  })
  const register = useAuthStore(s => s.register)
  const loading = useAuthStore(s => s.loading)
  const error = useAuthStore(s => s.error)
  const clearError = useAuthStore(s => s.clearError)
  const navigate = useNavigate()

  const handleChange = (field) => (e) => {
    setForm(f => ({ ...f, [field]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    clearError()
    if (form.password !== form.confirmPassword) {
      alert('Passwords do not match')
      return
    }
    const ok = await register(form.username, form.email, form.password, form.displayName)
    if (ok) navigate('/onboarding')
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: 24,
      background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)',
    }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: 420, padding: 40 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>🌊</div>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>
            <span className="gradient-text">Join Drift</span>
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 15 }}>
            Start your habit journey
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {error && (
            <div style={{
              padding: '12px 16px', borderRadius: 10,
              background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171', fontSize: 14,
            }}>
              {error}
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
              Username
            </label>
            <input className="input-dark" value={form.username} onChange={handleChange('username')}
              placeholder="Choose a username" required minLength={3} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
              Email
            </label>
            <input className="input-dark" type="email" value={form.email} onChange={handleChange('email')}
              placeholder="your@email.com" required />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
              Display Name
            </label>
            <input className="input-dark" value={form.displayName} onChange={handleChange('displayName')}
              placeholder="How should we call you?" />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
              Password
            </label>
            <input className="input-dark" type="password" value={form.password} onChange={handleChange('password')}
              placeholder="Min 8 characters" required minLength={8} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>
              Confirm Password
            </label>
            <input className="input-dark" type="password" value={form.confirmPassword} onChange={handleChange('confirmPassword')}
              placeholder="Repeat your password" required />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}
            style={{ width: '100%', padding: '14px', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, color: '#64748b', fontSize: 14 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#818cf8', textDecoration: 'none', fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
