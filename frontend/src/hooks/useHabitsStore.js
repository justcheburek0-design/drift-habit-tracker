import { create } from 'zustand'
import api from '../services/api'

export const useHabitsStore = create((set, get) => ({
  habits: [],
  stats: null,
  loading: false,
  checkingIn: null,

  fetchHabits: async () => {
    set({ loading: true })
    try {
      const res = await api.get('/api/habits')
      set({ habits: res.data, loading: false })
    } catch (err) {
      set({ loading: false })
    }
  },

  fetchStats: async () => {
    try {
      const res = await api.get('/api/habits/stats/summary')
      set({ stats: res.data })
    } catch (err) {
      // silent
    }
  },

  addHabit: async (data) => {
    try {
      const res = await api.post('/api/habits', data)
      set(s => ({ habits: [res.data, ...s.habits] }))
      return res.data
    } catch (err) {
      throw err
    }
  },

  checkIn: async (habitId, note) => {
    set({ checkingIn: habitId })
    try {
      const res = await api.post(`/api/habits/${habitId}/check-in`, { note })
      // Update the habit in the list
      set(s => ({
        habits: s.habits.map(h =>
          h.id === habitId
            ? {
                ...h,
                drift_score: h.drift_score + res.data.drift_delta,
                current_streak: res.data.new_streak,
                total_check_ins: h.total_check_ins + 1,
                drift_level: res.data.drift_level,
                drift_emoji: res.data.drift_emoji,
              }
            : h
        ),
        checkingIn: null,
      }))
      return res.data
    } catch (err) {
      set({ checkingIn: null })
      throw err
    }
  },

  pauseHabit: async (habitId) => {
    const res = await api.post(`/api/habits/${habitId}/pause`)
    set(s => ({
      habits: s.habits.map(h => h.id === habitId ? res.data : h)
    }))
  },

  resumeHabit: async (habitId) => {
    const res = await api.post(`/api/habits/${habitId}/resume`)
    set(s => ({
      habits: s.habits.map(h => h.id === habitId ? res.data : h)
    }))
  },

  abandonHabit: async (habitId) => {
    await api.delete(`/api/habits/${habitId}`)
    set(s => ({
      habits: s.habits.filter(h => h.id !== habitId)
    }))
  },
}))
