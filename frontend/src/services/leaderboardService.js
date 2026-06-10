/* eslint-disable */
// Leaderboard API service
import api from './api'

export const leaderboardService = {
  async getRankings(sort = 'drift', period = 'all_time') {
    const response = await api.get(`/leaderboard?sort=${sort}&period=${period}`)
    return response.data.data || response.data
  },

  async getUserRank() {
    const response = await api.get('/leaderboard/me')
    return response.data.data || response.data
  },
}
