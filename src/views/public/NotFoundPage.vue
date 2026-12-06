<script setup></script>

<template>
  <main class="not-found">
    <h1>Page not found</h1>
    <RouterLink to="/">Back to home</RouterLink>
  </main>
</template>

<style scoped>
.not-found {
  display: grid;
  gap: var(--space-3);
  justify-items: start;
  max-width: 640px;
  margin: 0 auto;
  padding: var(--space-8) var(--space-4);
}

a {
  color: var(--color-accent);
}
</style>