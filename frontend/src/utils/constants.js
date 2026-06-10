/* eslint-disable */
// Frontend constants and configuration

export const APP_NAME = 'Drift'
export const APP_VERSION = '1.0.0'
export const APP_DESCRIPTION = 'Habits that grow and decay'

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
export const API_TIMEOUT = 15000

export const STORAGE_KEYS = {
  TOKEN: 'drift_token',
  USER: 'drift_user',
  THEME: 'drift_theme',
  ONBOARDING: 'drift_onboarding_complete',
}

export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  HABITS: '/habits',
  HABIT_DETAIL: '/habits/:id',
  BETS: '/bets',
  CHALLENGES: '/challenges',
  LEADERBOARD: '/leaderboard',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  LOGIN: '/login',
  REGISTER: '/register',
  ONBOARDING: '/onboarding',
}

export const DRIFT_THRESHOLDS = {
  UNBREAKABLE: 90,
  DEEPLY_ROOTED: 75,
  GROWING: 60,
  DEVELOPING: 40,
  FRAGILE: 20,
  CRITICAL: 0,
}

export const STREAK_MILESTONES = [3, 7, 14, 21, 30, 60, 90, 180, 365]

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
}

export const ANIMATION_DURATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
  VERY_SLOW: 1000,
}

export const TOAST_DURATION = {
  SHORT: 2000,
  NORMAL: 3000,
  LONG: 5000,
}

export const DEBOUNCE_DELAY = 300
export const SEARCH_DEBOUNCE_DELAY = 500

export const MAX_HABIT_NAME_LENGTH = 100
export const MAX_HABIT_DESCRIPTION_LENGTH = 500
export const MAX_BET_AMOUNT = 10000
export const MIN_BET_AMOUNT = 1
export const MAX_TARGET_DAYS = 365
export const MIN_TARGET_DAYS = 1

export const COLORS = {
  PRIMARY: '#6366f1',
  PRIMARY_LIGHT: '#818cf8',
  PRIMARY_DARK: '#4f46e5',
  SUCCESS: '#34d399',
  WARNING: '#f59e0b',
  ERROR: '#ef4444',
  INFO: '#0ea5e9',
  BACKGROUND: '#0a0a1a',
  SURFACE: 'rgba(15, 15, 26, 0.8)',
  TEXT_PRIMARY: '#f1f5f9',
  TEXT_SECONDARY: '#94a3b8',
  TEXT_MUTED: '#64748b',
  BORDER: 'rgba(148, 163, 184, 0.1)',
}

export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
}
