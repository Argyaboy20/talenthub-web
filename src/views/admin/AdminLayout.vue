<script setup>
import { RouterView, useRouter } from 'vue-router'
import { LogOut } from '@lucide/vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

async function signOut() {
  await auth.logout()
  router.push({ name: 'admin-login' })
}
</script>

<template>
  <div class="shell">
    <header class="bar">
      <span class="logo">TalentHub <span class="tag">Admin</span></span>
      <div class="who">
        <span v-if="auth.isReadOnly" class="chip">Read-only demo</span>
        <span class="name">{{ auth.user.name }}</span>
        <button type="button" class="out" @click="signOut">
          <LogOut :size="16" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </header>
    <RouterView />
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--gutter);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}
.logo {
  font-family: var(--font-display);
  font-size: var(--fs-lg);
}
.tag {
  font-family: var(--font-body);
  font-size: var(--fs-sm);
  color: var(--color-accent);
}
.who {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: var(--fs-sm);
}
.name {
  display: none;
  color: var(--color-muted);
}
.chip {
  padding: 2px var(--space-2);
  color: var(--color-accent);
  border: 1px solid var(--color-accent);
  border-radius: var(--radius-sm);
}
.out {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  font: inherit;
  color: var(--color-text);
  background: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
}
.out:hover {
  border-color: var(--color-accent);
}

@media (min-width: 641px) {
  .name {
    display: inline;
  }
}
</style>