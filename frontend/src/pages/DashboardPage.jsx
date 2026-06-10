import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../hooks/useAuthStore'
import { useHabitsStore } from '../hooks/useHabitsStore'
import DriftOrb from '../components/DriftOrb'
import HabitCard from '../components/HabitCard'
import StatsCard from '../components/StatsCard'

export default function DashboardPage() {
  const user = useAuthStore(s => s.user)
  const { habits, stats, loading, fetchHabits, fetchStats } = useHabitsStore()
  const [greeting, setGreeting] = useState('')

  useEffect(() => {
    fetchHabits()
    fetchStats()
  }, [])

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Good morning')
    else if (hour < 18) setGreeting('Good afternoon')
    else setGreeting('Good evening')
  }, [])

  const activeHabits = habits.filter(h => h.status === 'active')
  const criticalHabits = activeHabits.filter(h => h.drift_score < 20)
  const topHabits = [...activeHabits].sort((a, b) => b.drift_score - a.drift_score).slice(0, 3)
  const avgDrift = activeHabits.length
    ? activeHabits.reduce((s, h) => s + h.drift_score, 0) / activeHabits.length
    : 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      {/* Hero Section */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 32,
        flexWrap: 'wrap',
      }}>
        <DriftOrb score={avgDrift} size={160} />
        <div style={{ flex: 1, minWidth: 250 }}>
          <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 4, color: '#f1f5f9' }}>
            {greeting}, {user?.display_name || user?.username} 👋
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 16, marginBottom: 16 }}>
            {activeHabits.length === 0
              ? "You haven't created any habits yet. Start your journey!"
              : `You have ${activeHabits.length} active habit${activeHabits.length !== 1 ? 's' : ''}. ` +
                (criticalHabits.length > 0
                  ? `⚠️ ${criticalHabits.length} need${criticalHabits.length === 1 ? 's' : ''} attention!`
                  : 'Keep up the great work!')}
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/habits" className="btn-primary" style={{ textDecoration: 'none' }}>
              🌱 My Habits
            </Link>
            <Link to="/habits" className="btn-primary btn-growth" style={{ textDecoration: 'none' }}>
              + New Habit
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
        }}>
          <StatsCard
            icon="🌱"
            label="Active Habits"
            value={stats.total_habits}
            color="#6366f1"
          />
          <StatsCard
            icon="✅"
            label="Total Check-ins"
            value={stats.total_check_ins}
            color="#10b981"
          />
          <StatsCard
            icon="🔥"
            label="Active Streaks"
            value={stats.active_streaks}
            color="#f59e0b"
          />
          <StatsCard
            icon="💀"
            label="Critical"
            value={stats.critical_habits}
            color="#ef4444"
          />
          <StatsCard
            icon="🌳"
            label="Deeply Rooted"
            value={stats.habits_by_level?.deeply_rooted || 0}
            color="#059669"
          />
          <StatsCard
            icon="⭐"
            label="Total Points"
            value={user?.total_points?.toFixed(0) || 0}
            color="#8b5cf6"
          />
        </div>
      )}

      {/* Critical Alerts */}
      {criticalHabits.length > 0 && (
        <div style={{
          padding: '20px 24px',
          borderRadius: 16,
          background: 'rgba(239, 68, 68, 0.08)',
          border: '1px solid rgba(239, 68, 68, 0.25)',
        }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#f87171', marginBottom: 12 }}>
            ⚠️ Habits at Critical Drift
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {criticalHabits.map(h => (
              <Link
                key={h.id}
                to={`/habits/${h.id}`}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 16px', borderRadius: 10,
                  background: 'rgba(239, 68, 68, 0.05)',
                  textDecoration: 'none', color: '#e2e8f0',
                  transition: 'background 0.2s',
                }}
              >
                <span style={{ fontSize: 20 }}>{h.drift_emoji || '💀'}</span>
                <span style={{ fontWeight: 600 }}>{h.name}</span>
                <span style={{ color: '#f87171', fontSize: 13, marginLeft: 'auto' }}>
                  Drift: {h.drift_score.toFixed(1)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Top Habits */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#f1f5f9' }}>
            🏆 Top Habits
          </h2>
          <Link to="/habits" style={{ color: '#818cf8', textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>
            View all →
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#64748b' }}>
            Loading habits...
          </div>
        ) : topHabits.length === 0 ? (
          <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }} className="float-animation">🌱</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: '#e2e8f0' }}>
              No habits yet
            </h3>
            <p style={{ color: '#94a3b8', marginBottom: 20 }}>
              Create your first habit and watch it grow!
            </p>
            <Link to="/habits" className="btn-primary" style={{ textDecoration: 'none' }}>
              Create First Habit
            </Link>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 16,
          }}>
            {topHabits.map(habit => (
              <HabitCard key={habit.id} habit={habit} />
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: 16,
      }}>
        <Link to="/bets" className="glass-card" style={{
          padding: 24, textDecoration: 'none', display: 'block',
        }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🎯</div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>
            Place a Bet
          </h3>
          <p style={{ color: '#94a3b8', fontSize: 14 }}>
            Stake money on your habits for extra motivation
          </p>
        </Link>

        <Link to="/leaderboard" className="glass-card" style={{
          padding: 24, textDecoration: 'none', display: 'block',
        }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🏆</div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>
            Leaderboard
          </h3>
          <p style={{ color: '#94a3b8', fontSize: 14 }}>
            See how you rank against other drifters
          </p>
        </Link>

        <Link to="/onboarding" className="glass-card" style={{
          padding: 24, textDecoration: 'none', display: 'block',
        }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>📖</div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: '#e2e8f0', marginBottom: 4 }}>
            How Drift Works
          </h3>
          <p style={{ color: '#94a3b8', fontSize: 14 }}>
            Learn about drift mechanics and scoring
          </p>
        </Link>
      </div>
    </div>
  )
}
