/* eslint-disable */
// Challenge API service
import api from './api'

export const challengeService = {
  async getAll() {
    const response = await api.get('/challenges')
    return response.data.data || response.data
  },

  async getById(id) {
    const response = await api.get(`/challenges/${id}`)
    return response.data.data || response.data
  },

  async create(data) {
    const response = await api.post('/challenges', data)
    return response.data.data || response.data
  },

  async accept(id) {
    const response = await api.post(`/challenges/${id}/accept`)
    return response.data.data || response.data
  },

  async resolve(id) {
    const response = await api.post(`/challenges/${id}/resolve`)
    return response.data.data || response.data
  },

  async cancel(id) {
    const response = await api.post(`/challenges/${id}/cancel`)
    return response.data.data || response.data
  },
}
