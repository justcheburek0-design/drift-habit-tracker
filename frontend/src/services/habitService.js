/* eslint-disable */
// Habit API service
import api from './api'

export const habitService = {
  async getAll() {
    const response = await api.get('/habits')
    return response.data.data || response.data
  },

  async getById(id) {
    const response = await api.get(`/habits/${id}`)
    return response.data.data || response.data
  },

  async create(data) {
    const response = await api.post('/habits', data)
    return response.data.data || response.data
  },

  async update(id, data) {
    const response = await api.put(`/habits/${id}`, data)
    return response.data.data || response.data
  },

  async delete(id) {
    const response = await api.delete(`/habits/${id}`)
    return response.data
  },

  async checkIn(id) {
    const response = await api.post(`/habits/${id}/check-in`)
    return response.data.data || response.data
  },

  async undoCheckIn(id) {
    const response = await api.post(`/habits/${id}/undo-check-in`)
    return response.data.data || response.data
  },

  async getAnalytics(id) {
    const response = await api.get(`/analytics/habits/${id}`)
    return response.data.data || response.data
  },

  async getStats() {
    const response = await api.get('/analytics/stats')
    return response.data.data || response.data
  },

  async getWeeklyReport() {
    const response = await api.get('/analytics/weekly-report')
    return response.data.data || response.data
  },

  async getCategoryBreakdown() {
    const response = await api.get('/analytics/categories')
    return response.data.data || response.data
  },
}
