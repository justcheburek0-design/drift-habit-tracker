/* eslint-disable */
// Theme Zustand store
import { create } from 'zustand'
import { STORAGE_KEYS } from '../utils/constants'

export const useThemeStore = create((set, get) => ({
  theme: localStorage.getItem(STORAGE_KEYS.THEME) || 'dark',
  compactMode: false,

  setTheme: (theme) => {
    localStorage.setItem(STORAGE_KEYS.THEME, theme)
    set({ theme })
    document.documentElement.setAttribute('data-theme', theme)
  },

  toggleTheme: () => {
    const newTheme = get().theme === 'dark' ? 'light' : 'dark'
    get().setTheme(newTheme)
  },

  setCompactMode: (compact) => {
    set({ compactMode: compact })
  },

  initTheme: () => {
    const theme = get().theme
    document.documentElement.setAttribute('data-theme', theme)
  },
}))
