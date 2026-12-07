import { defineStore } from 'pinia'
import { api } from '@/api/http'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    ready: false, // true once the first /me check has finished
    expired: false,
  }),
  getters: {
    isLoggedIn: (s) => s.user !== null,
    isReadOnly: (s) => s.user?.role === 'DEMO_VIEWER',
  },
  actions: {
    async init() {
      try {
        const data = await api('/api/v1/auth/me', { silent: true })
        this.user = data.user
      } catch {
        this.user = null
      } finally {
        this.ready = true
      }
    },
    async login(email, password, turnstileToken) {
      const data = await api('/api/v1/auth/login', {
        method: 'POST',
        body: { email, password, turnstileToken },
      })
      this.user = data.user
      this.ready = true
      this.expired = false
    },
    async logout() {
      try {
        await api('/api/v1/auth/logout', { method: 'POST', silent: true })
      } catch {
        // The local state is cleared either way
      }
      this.user = null
    },
    // Hiding menus is cosmetic; the server enforces permissions on every request
    can(permission) {
      return this.user?.permissions?.includes(permission) ?? false
    },
    handleSessionExpired() {
      this.user = null
      this.expired = true
    },
  },
})