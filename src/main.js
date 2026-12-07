import './assets/tokens.css'
import '@fontsource-variable/fraunces'
import '@fontsource-variable/inter'
import './assets/base.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

createApp(App).use(createPinia()).use(router).mount('#app')