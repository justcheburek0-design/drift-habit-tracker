/* eslint-disable */
// Frontend utility functions and constants

export const DRIFT_LEVELS = {
  UNBREAKABLE: { min: 90, label: 'Unbreakable', color: '#34d399', glow: '0 0 30px rgba(52, 211, 153, 0.5)' },
  DEEPLY_ROOTED: { min: 75, label: 'Deeply Rooted', color: '#10b981', glow: '0 0 24px rgba(16, 185, 129, 0.4)' },
  GROWING: { min: 60, label: 'Growing', color: '#2dd4bf', glow: '0 0 20px rgba(45, 212, 191, 0.3)' },
  DEVELOPING: { min: 40, label: 'Developing', color: '#6366f1', glow: '0 0 16px rgba(99, 102, 241, 0.3)' },
  FRAGILE: { min: 20, label: 'Fragile', color: '#f59e0b', glow: '0 0 12px rgba(245, 158, 11, 0.3)' },
  CRITICAL: { min: 0, label: 'Critical', color: '#ef4444', glow: '0 0 10px rgba(239, 68, 68, 0.3)' },
}

export const HABIT_CATEGORIES = [
  { value: 'health', label: 'Health', icon: 'heart' },
  { value: 'fitness', label: 'Fitness', icon: 'dumbbell' },
  { value: 'learning', label: 'Learning', icon: 'book' },
  { value: 'productivity', label: 'Productivity', icon: 'target' },
  { value: 'social', label: 'Social', icon: 'users' },
  { value: 'creative', label: 'Creative', icon: 'palette' },
  { value: 'finance', label: 'Finance', icon: 'dollar' },
  { value: 'mindfulness', label: 'Mindfulness', icon: 'brain' },
  { value: 'custom', label: 'Custom', icon: 'star' },
]

export const BET_DURATIONS = [
  { value: 7, label: '1 Week' },
  { value: 14, label: '2 Weeks' },
  { value: 21, label: '3 Weeks' },
  { value: 30, label: '1 Month' },
  { value: 60, label: '2 Months' },
  { value: 90, label: '3 Months' },
]

export const CHALLENGE_TYPES = [
  { value: 'streak', label: 'Longest Streak' },
  { value: 'checkins', label: 'Most Check-ins' },
  { value: 'drift', label: 'Highest Drift' },
  { value: 'points', label: 'Most Points' },
]

export function getDriftLevel(score) {
  if (score >= 90) return DRIFT_LEVELS.UNBREAKABLE
  if (score >= 75) return DRIFT_LEVELS.DEEPLY_ROOTED
  if (score >= 60) return DRIFT_LEVELS.GROWING
  if (score >= 40) return DRIFT_LEVELS.DEVELOPING
  if (score >= 20) return DRIFT_LEVELS.FRAGILE
  return DRIFT_LEVELS.CRITICAL
}

export function formatStreak(days) {
  if (days === 0) return 'No streak'
  if (days === 1) return '1 day'
  if (days < 30) return `${days} days`
  if (days < 365) {
    const months = Math.floor(days / 30)
    const remaining = days % 30
    if (remaining === 0) return `${months}mo`
    return `${months}mo ${remaining}d`
  }
  const years = Math.floor(days / 365)
  const remaining = days % 365
  if (remaining === 0) return `${years}y`
  return `${years}y ${Math.floor(remaining / 30)}mo`
}

export function formatPoints(points) {
  if (points >= 1000000) return `${(points / 1000000).toFixed(1)}M`
  if (points >= 1000) return `${(points / 1000).toFixed(1)}K`
  return Math.floor(points).toString()
}

export function timeAgo(dateString) {
  const date = new Date(dateString)
  const now = new Date()
  const seconds = Math.floor((now - date) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months}mo ago`
  return `${Math.floor(months / 12)}y ago`
}

export function calculateDecayRate(driftScore, streak) {
  const baseDecay = 2.0
  const streakProtection = Math.min(streak * 0.1, 1.5)
  const scoreProtection = driftScore * 0.01
  return Math.max(baseDecay - streakProtection - scoreProtection, 0.2)
}

export function calculateGrowthRate(streak, consistency) {
  const baseGrowth = 3.0
  const streakBonus = Math.min(streak * 0.15, 3.0)
  const consistencyBonus = consistency * 2.0
  return baseGrowth + streakBonus + consistencyBonus
}

export function getConsistencyColor(consistency) {
  if (consistency >= 0.9) return '#34d399'
  if (consistency >= 0.7) return '#10b981'
  if (consistency >= 0.5) return '#2dd4bf'
  if (consistency >= 0.3) return '#f59e0b'
  return '#ef4444'
}

export function generateHabitColor(name) {
  const colors = [
    '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
    '#ec4899', '#f43f5e', '#ef4444', '#f97316',
    '#f59e0b', '#eab308', '#84cc16', '#22c55e',
    '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
    '#3b82f6', '#2563eb',
  ]
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return colors[Math.abs(hash) % colors.length]
}

export function getDayOfWeek(date) {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()]
}

export function getWeekDates(date = new Date()) {
  const week = []
  const start = new Date(date)
  start.setDate(start.getDate() - start.getDay())
  for (let i = 0; i < 7; i++) {
    const day = new Date(start)
    day.setDate(start.getDate() + i)
    week.push(day)
  }
  return week
}

export function isSameDay(d1, d2) {
  return d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

export function lerp(a, b, t) {
  return a + (b - a) * t
}

export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

export function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}
