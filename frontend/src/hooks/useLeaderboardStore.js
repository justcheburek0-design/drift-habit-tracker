/* eslint-disable */
// Leaderboard Zustand store
import { create } from 'zustand'
import api from './api'

export const useLeaderboardStore = create((set, get) => ({
  rankings: [],
  userRank: null,
  loading: false,
  error: null,
  sortBy: 'drift',
  period: 'all_time',

  fetchLeaderboard: async (sortBy = 'drift', period = 'all_time') => {
    set({ loading: true, error: null, sortBy, period })
    try {
      const response = await api.get(`/leaderboard?sort=${sortBy}&period=${period}`)
      const data = response.data.data || response.data || []
      set({ rankings: data, loading: false })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  },

  fetchUserRank: async () => {
    try {
      const response = await api.get('/leaderboard/me')
      set({ userRank: response.data.data || response.data })
    } catch (err) {
      // User might not have a rank yet
    }
  },

  setSortBy: (sortBy) => {
    set({ sortBy })
    get().fetchLeaderboard(sortBy, get().period)
  },

  setPeriod: (period) => {
    set({ period })
    get().fetchLeaderboard(get().sortBy, period)
  },

  clearError: () => set({ error: null }),
}))
