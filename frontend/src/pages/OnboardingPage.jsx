import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const steps = [
  {
    title: 'Welcome to Drift',
    body: 'Drift is a habit tracker with a twist. Your habits have a drift score that grows with consistency and decays with neglect.',
  },
  {
    title: 'How Drift Works',
    body: 'Every day you check in, your drift score increases. Miss a day, and it starts to decay. The longer your streak, the slower the decay.',
  },
  {
    title: 'Drift Levels',
    body: 'Habits progress through 6 levels: Critical -> Fragile -> Developing -> Growing -> Deeply Rooted -> Unbreakable. Reaching Unbreakable means your habit is truly part of you.',
  },
  {
    title: 'Bets and Accountability',
    body: 'Place bets on your habits. If you fail, you lose your stake. This creates real consequences and keeps you motivated.',
  },
  {
    title: 'Ready to Start',
    body: 'Create your first habit and begin your drift journey. Watch your habits grow from fragile seeds to unbreakable roots.',
  },
]

export default function OnboardingPage() {
  const [step, setStep] = useState(0)
  const navigate = useNavigate()
  const current = steps[step]

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: 24,
      background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #16213e 100%)',
    }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: 520, padding: 40, textAlign: 'center' }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#f1f5f9', marginBottom: 12 }}>
          {current.title}
        </h1>
        <p style={{ color: '#94a3b8', fontSize: 15, lineHeight: 1.6, marginBottom: 32 }}>
          {current.body}
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 24 }}>
          {steps.map((_, i) => (
            <div key={i} style={{
              width: 8, height: 8, borderRadius: '50%',
              background: i === step ? '#6366f1' : 'rgba(148, 163, 184, 0.3)',
              transition: 'all 0.3s',
            }} />
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          {step > 0 && (
            <button className="btn-primary" onClick={() => setStep(s => s - 1)}
              style={{ padding: '12px 24px', background: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8' }}>
              Back
            </button>
          )}
          {step < steps.length - 1 ? (
            <button className="btn-primary btn-growth" onClick={() => setStep(s => s + 1)}
              style={{ padding: '12px 32px' }}>
              Next
            </button>
          ) : (
            <button className="btn-primary btn-growth" onClick={() => navigate('/dashboard')}
              style={{ padding: '12px 32px' }}>
              Get Started
            </button>
          )}
        </div>

        {step < steps.length - 1 && (
          <button onClick={() => navigate('/dashboard')} style={{
            marginTop: 16, background: 'none', border: 'none',
            color: '#64748b', fontSize: 13, cursor: 'pointer',
          }}>
            Skip onboarding
          </button>
        )}
      </div>
    </div>
  )
}
