<script setup>
import { onMounted, ref } from 'vue'

const status = ref('loading')
const detail = ref('')

onMounted(async () => {
  try {
    const res = await fetch('/api/v1/health')
    const body = await res.json()
    status.value = res.ok && body.db ? 'ok' : 'error'
    detail.value = `HTTP ${res.status}`
  } catch {
    status.value = 'error'
    detail.value = 'API unreachable'
  }
})
</script>

<template>
  <main class="home">
    <h1>TalentHub</h1>
    <p class="muted">Demo platform: web foundation (temporary page)</p>
    <p class="status" :data-status="status">
      <template v-if="status === 'loading'">Checking API...</template>
      <template v-else-if="status === 'ok'">API and database are connected ({{ detail }})</template>
      <template v-else>API check failed ({{ detail }})</template>
    </p>
  </main>
</template>

<style scoped>
.home {
  display: grid;
  gap: var(--space-3);
  max-width: 640px;
  margin: 0 auto;
  padding: var(--space-8) var(--space-4);
}

h1 {
  font-size: 2rem;
}

.muted {
  color: var(--color-muted);
}

.status {
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.status[data-status='ok'] {
  border-color: var(--color-ok);
}

.status[data-status='error'] {
  border-color: var(--color-error);
}

@media (min-width: 768px) {
  .home {
    padding-top: 96px;
  }

  h1 {
    font-size: 3rem;
  }
}
</style>