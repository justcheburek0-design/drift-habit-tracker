import { create } from 'zustand'
import api from '../services/api'

export const useAuthStore = create((set, get) => ({
  token: localStorage.getItem('drift_token') || null,
  user: JSON.parse(localStorage.getItem('drift_user') || 'null'),
  loading: false,
  error: null,

  login: async (username, password) => {
    set({ loading: true, error: null })
    try {
      const res = await api.post('/api/auth/login', { username, password })
      const { access_token, user } = res.data
      localStorage.setItem('drift_token', access_token)
      localStorage.setItem('drift_user', JSON.stringify(user))
      set({ token: access_token, user, loading: false })
      return true
    } catch (err) {
      const msg = err.response?.data?.detail || 'Login failed'
      set({ error: msg, loading: false })
      return false
    }
  },

  register: async (username, email, password, displayName) => {
    set({ loading: true, error: null })
    try {
      const res = await api.post('/api/auth/register', {
        username, email, password, display_name: displayName
      })
      const { access_token, user } = res.data
      localStorage.setItem('drift_token', access_token)
      localStorage.setItem('drift_user', JSON.stringify(user))
      set({ token: access_token, user, loading: false })
      return true
    } catch (err) {
      const msg = err.response?.data?.detail || 'Registration failed'
      set({ error: msg, loading: false })
      return false
    }
  },

  logout: () => {
    localStorage.removeItem('drift_token')
    localStorage.removeItem('drift_user')
    set({ token: null, user: null, error: null })
  },

  updateUser: (updates) => {
    const current = get().user
    const updated = { ...current, ...updates }
    localStorage.setItem('drift_user', JSON.stringify(updated))
    set({ user: updated })
  },

  clearError: () => set({ error: null }),
}))
