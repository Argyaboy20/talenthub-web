import { defineStore } from 'pinia'

const THEME_KEY = 'th-admin-theme'

function readTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // Storage can be unavailable; fall back to the system preference
  }
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export const useUiStore = defineStore('ui', {
  state: () => ({
    theme: readTheme(),
    drawerOpen: false,
  }),
  actions: {
    toggleTheme() {
      this.theme = this.theme === 'light' ? 'dark' : 'light'
      try {
        localStorage.setItem(THEME_KEY, this.theme)
      } catch {
        // Per-visitor convenience only; ignoring a failed save is fine
      }
    },
    openDrawer() {
      this.drawerOpen = true
    },
    closeDrawer() {
      this.drawerOpen = false
    },
  },
})