<script setup>
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <main class="page">
    <h1>Welcome, {{ auth.user.name }}</h1>
    <p class="muted">
      Signed in as {{ auth.user.role }} with {{ auth.user.permissions.length }} permissions.
    </p>
    <p class="muted">Temporary page: the real dashboard is built in Phase 7.</p>
  </main>
</template>

<style scoped>
.page {
  display: grid;
  gap: var(--space-3);
  max-width: var(--container);
  margin: 0 auto;
  padding: var(--space-8) var(--gutter);
}
.muted {
  color: var(--color-muted);
}
</style>