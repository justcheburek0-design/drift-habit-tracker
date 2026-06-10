/* eslint-disable */
// Bets Zustand store
import { create } from 'zustand'
import api from './api'

export const useBetsStore = create((set, get) => ({
  bets: [],
  activeBets: [],
  wonBets: [],
  lostBets: [],
  loading: false,
  error: null,
  totalStaked: 0,
  totalWon: 0,
  totalLost: 0,

  fetchBets: async () => {
    set({ loading: true, error: null })
    try {
      const response = await api.get('/bets')
      const bets = response.data.data || response.data || []
      const active = bets.filter(b => b.status === 'pending')
      const won = bets.filter(b => b.status === 'won')
      const lost = bets.filter(b => b.status === 'lost')
      const totalStaked = bets.reduce((s, b) => s + (b.amount || 0), 0)
      const totalWon = won.reduce((s, b) => s + (b.amount || 0), 0)
      const totalLost = lost.reduce((s, b) => s + (b.amount || 0), 0)
      set({ bets, activeBets: active, wonBets: won, lostBets: lost, totalStaked, totalWon, totalLost, loading: false })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  },

  createBet: async (data) => {
    set({ loading: true, error: null })
    try {
      const response = await api.post('/bets', data)
      const newBet = response.data.data || response.data
      set(state => ({
        bets: [newBet, ...state.bets],
        activeBets: [newBet, ...state.activeBets],
        loading: false,
      }))
      return newBet
    } catch (err) {
      set({ error: err.message, loading: false })
      throw err
    }
  },

  resolveBet: async (betId, result) => {
    set({ loading: true, error: null })
    try {
      const response = await api.post(`/bets/${betId}/resolve`, { result })
      const updatedBet = response.data.data || response.data
      set(state => {
        const bets = state.bets.map(b => b.id === betId ? updatedBet : b)
        const activeBets = bets.filter(b => b.status === 'pending')
        const wonBets = bets.filter(b => b.status === 'won')
        const lostBets = bets.filter(b => b.status === 'lost')
        return { bets, activeBets, wonBets, lostBets, loading: false }
      })
      return updatedBet
    } catch (err) {
      set({ error: err.message, loading: false })
      throw err
    }
  },

  clearError: () => set({ error: null }),
}))
