/* eslint-disable */
// Notification API service
import api from './api'

export const notificationService = {
  async getAll() {
    const response = await api.get('/notifications')
    return response.data.data || response.data
  },

  async markAsRead(id) {
    const response = await api.post(`/notifications/${id}/read`)
    return response.data.data || response.data
  },

  async markAllAsRead() {
    const response = await api.post('/notifications/read-all')
    return response.data
  },

  async getUnreadCount() {
    const response = await api.get('/notifications/unread-count')
    return response.data.data || response.data
  },
}
