import '@fontsource-variable/fraunces'
import '@fontsource-variable/inter'
import './assets/tokens.css'
import './assets/base.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { setSessionExpiredHandler } from './api/http'
import { useAuthStore } from './stores/auth'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)

// An admin API call that stays unauthorized even after a refresh attempt ends the session
setSessionExpiredHandler(() => {
  useAuthStore(pinia).handleSessionExpired()
  const current = router.currentRoute.value
  if (current.matched.some((r) => r.meta.requiresAuth)) {
    router.push({ name: 'admin-login', query: { expired: '1', redirect: current.fullPath } })
  }
})

app.use(router)
app.mount('#app')