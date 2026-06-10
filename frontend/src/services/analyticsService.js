/* eslint-disable */
// Analytics API service
import api from './api'

export const analyticsService = {
  async getStats() {
    const response = await api.get('/analytics/stats')
    return response.data.data || response.data
  },

  async getHabitAnalytics(habitId) {
    const response = await api.get(`/analytics/habits/${habitId}`)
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

  async getTrends(period = '30d') {
    const response = await api.get(`/analytics/trends?period=${period}`)
    return response.data.data || response.data
  },
}
