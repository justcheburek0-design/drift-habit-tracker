/* eslint-disable */
// Notifications Zustand store
import { create } from 'zustand'
import api from './api'

export const useNotificationsStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,

  fetchNotifications: async () => {
    set({ loading: true, error: null })
    try {
      const response = await api.get('/notifications')
      const notifications = response.data.data || response.data || []
      const unread = notifications.filter(n => !n.is_read).length
      set({ notifications, unreadCount: unread, loading: false })
    } catch (err) {
      set({ error: err.message, loading: false })
    }
  },

  markAsRead: async (notificationId) => {
    try {
      await api.post(`/notifications/${notificationId}/read`)
      set(state => ({
        notifications: state.notifications.map(n =>
          n.id === notificationId ? { ...n, is_read: true } : n
        ),
        unreadCount: Math.max(state.unreadCount - 1, 0),
      }))
    } catch (err) {
      // Silently fail
    }
  },

  markAllAsRead: async () => {
    try {
      await api.post('/notifications/read-all')
      set(state => ({
        notifications: state.notifications.map(n => ({ ...n, is_read: true })),
        unreadCount: 0,
      }))
    } catch (err) {
      // Silently fail
    }
  },

  clearError: () => set({ error: null }),
}))
