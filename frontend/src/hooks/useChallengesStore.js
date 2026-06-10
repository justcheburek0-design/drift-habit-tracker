/* eslint-disable */
// Challenges Zustand store
import { create } from 'zustand'
import api from './api'

export const useChallengesStore = create((set, get) => ({
  challenges: [],
  activeChallenges: [],
  completedChallenges: [],
  loading: false,
  error: null,

  fetchChallenges: async () => {
    set({ loading: true, error: null })
    try {
      const response = await api.get('/challenges')
      const challenges = response.data.data || response.data || []
      const active = challenges.filter(c => c.status === 'active')
      const completed = challenges.filter(c => c.status === 'completed')
      set({ challenges, activeChallenges: active, completedChallenges: completed, loading: false })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  },

  createChallenge: async (data) => {
    set({ loading: true, error: null })
    try {
      const response = await api.post('/challenges', data)
      const newChallenge = response.data.data || response.data
      set(state => ({
        challenges: [newChallenge, ...state.challenges],
        loading: false,
      }))
      return newChallenge
    } catch (err) {
      set({ error: err.message, loading: false })
      throw err
    }
  },

  acceptChallenge: async (challengeId) => {
    set({ loading: true, error: null })
    try {
      const response = await api.post(`/challenges/${challengeId}/accept`)
      const updated = response.data.data || response.data
      set(state => {
        const challenges = state.challenges.map(c => c.id === challengeId ? updated : c)
        const activeChallenges = challenges.filter(c => c.status === 'active')
        return { challenges, activeChallenges, loading: false }
      })
      return updated
    } catch (err) {
      set({ error: err.message, loading: false })
      throw err
    }
  },

  resolveChallenge: async (challengeId) => {
    set({ loading: true, error: null })
    try {
      const response = await api.post(`/challenges/${challengeId}/resolve`)
      const updated = response.data.data || response.data
      set(state => {
        const challenges = state.challenges.map(c => c.id === challengeId ? updated : c)
        const activeChallenges = challenges.filter(c => c.status === 'active')
        const completedChallenges = challenges.filter(c => c.status === 'completed')
        return { challenges, activeChallenges, completedChallenges, loading: false }
      })
      return updated
    } catch (err) {
      set({ error: err.message, loading: false })
      throw err
    }
  },

  clearError: () => set({ error: null }),
}))
