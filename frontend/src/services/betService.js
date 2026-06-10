/* eslint-disable */
// Bet API service
import api from './api'

export const betService = {
  async getAll() {
    const response = await api.get('/bets')
    return response.data.data || response.data
  },

  async getById(id) {
    const response = await api.get(`/bets/${id}`)
    return response.data.data || response.data
  },

  async create(data) {
    const response = await api.post('/bets', data)
    return response.data.data || response.data
  },

  async resolve(id, result) {
    const response = await api.post(`/bets/${id}/resolve`, { result })
    return response.data.data || response.data
  },

  async cancel(id) {
    const response = await api.post(`/bets/${id}/cancel`)
    return response.data.data || response.data
  },
}
