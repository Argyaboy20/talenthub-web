<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Eye, EyeOff } from '@lucide/vue'
import { useAuthStore } from '@/stores/auth'
import { createTurnstile } from '@/utils/turnstile'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const capsOn = ref(false)
const error = ref('')
const submitting = ref(false)
const turnstileBox = ref(null)
let turnstile = null

const expiredNotice = computed(() => route.query.expired === '1')

// Only allow redirects back into the admin area (prevents open redirects)
function safeRedirect(value) {
  return typeof value === 'string' &&
    value.startsWith('/admin') &&
    !value.startsWith('//') &&
    !value.startsWith('/admin/login')
    ? value
    : '/admin/dashboard'
}

function checkCaps(e) {
  capsOn.value = !!e.getModifierState?.('CapsLock')
}

onMounted(() => {
  turnstile = createTurnstile(turnstileBox.value)
})
onBeforeUnmount(() => turnstile?.destroy())

async function submit() {
  if (submitting.value) return
  error.value = ''
  if (!email.value.trim() || !password.value) {
    error.value = 'Enter your email and password.'
    return
  }
  submitting.value = true
  try {
    const token = await turnstile.getToken()
    await auth.login(email.value.trim(), password.value, token)
    router.push(safeRedirect(route.query.redirect))
  } catch (e) {
    error.value = e.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="login">
    <div class="card">
      <section class="brand">
        <p class="logo">TalentHub</p>
        <p class="lead">Admin console for talent, content, and business inquiries.</p>
      </section>

      <form class="form" novalidate @submit.prevent="submit">
        <h1>Sign in</h1>

        <p v-if="expiredNotice" class="notice" role="status">
          Your session expired. Sign in again to continue.
        </p>

        <div class="field">
          <label for="email">Email</label>
          <input id="email" v-model="email" type="email" autocomplete="username" required />
        </div>

        <div class="field">
          <label for="password">Password</label>
          <div class="pw">
            <input
              id="password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              maxlength="72"
              required
              @keydown="checkCaps"
              @keyup="checkCaps"
            />
            <button
              type="button"
              class="eye"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showPassword"
              @mousedown.prevent
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" :size="20" aria-hidden="true" />
              <Eye v-else :size="20" aria-hidden="true" />
            </button>
          </div>
          <p v-if="capsOn" class="warn">Caps Lock is on.</p>
        </div>

        <div ref="turnstileBox" class="turnstile"></div>

        <p v-if="error" class="error" role="alert">{{ error }}</p>

        <button type="submit" class="submit" :disabled="submitting">
          {{ submitting ? 'Signing in...' : 'Sign in' }}
        </button>

        <RouterLink to="/" class="back">Back to site</RouterLink>
      </form>
    </div>
  </main>
</template>

<style scoped>
.login {
  display: grid;
  min-height: 100vh;
  padding: var(--space-4);
  place-items: center;
}
.card {
  width: 100%;
  max-width: 26rem;
  overflow: hidden;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}
.brand {
  padding: var(--space-6);
  border-bottom: 1px solid var(--color-border);
}
.logo {
  font-family: var(--font-display);
  font-size: var(--fs-xl);
  color: var(--color-accent);
}
.lead {
  margin-top: var(--space-2);
  font-size: var(--fs-sm);
  color: var(--color-muted);
}
.form {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-6);
}
.form h1 {
  font-size: var(--fs-lg);
}
.field {
  display: grid;
  gap: var(--space-2);
}
label {
  font-size: var(--fs-sm);
  color: var(--color-muted);
}
input {
  width: 100%;
  padding: 0.7rem 0.8rem;
  font: inherit;
  color: var(--color-text);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  transition: border-color var(--dur-fast) var(--ease);
}
input:focus-visible {
  border-color: var(--color-accent);
}
.pw {
  position: relative;
}
.pw input {
  padding-right: 3rem;
}
.eye {
  position: absolute;
  top: 50%;
  right: 0.35rem;
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  color: var(--color-muted);
  background: none;
  border: 0;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transform: translateY(-50%);
}
.eye:hover {
  color: var(--color-text);
}
.warn {
  font-size: var(--fs-sm);
  color: var(--color-accent);
}
.notice,
.error {
  padding: var(--space-3);
  font-size: var(--fs-sm);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}
.notice {
  color: var(--color-accent);
  border-color: var(--color-accent);
}
.error {
  color: var(--color-error);
  border-color: var(--color-error);
}
.turnstile {
  display: flex;
  justify-content: center;
}
.submit {
  padding: 0.8rem;
  font: inherit;
  font-weight: 500;
  color: var(--color-on-accent);
  background: var(--color-accent);
  border: 0;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: opacity var(--dur-fast) var(--ease);
}
.submit:hover:not(:disabled) {
  opacity: 0.9;
}
.submit:disabled {
  opacity: 0.6;
  cursor: default;
}
.back {
  font-size: var(--fs-sm);
  color: var(--color-muted);
  text-align: center;
  text-decoration: none;
}
.back:hover {
  color: var(--color-text);
}

@media (min-width: 768px) {
  .card {
    display: grid;
    grid-template-columns: 1fr 1fr;
    max-width: 52rem;
  }
  .brand {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: var(--space-12);
    border-right: 1px solid var(--color-border);
    border-bottom: 0;
  }
  .logo {
    font-size: var(--fs-2xl);
  }
  .form {
    padding: var(--space-12);
  }
}
</style>