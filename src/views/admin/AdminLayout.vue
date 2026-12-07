<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { ExternalLink, LogOut, Menu, Moon, Sun, X } from '@lucide/vue'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { NAV_GROUPS } from '@/admin/navigation'

const auth = useAuthStore()
const ui = useUiStore()
const route = useRoute()
const router = useRouter()

const ROLE_LABELS = {
  SUPER_ADMIN: 'Super Admin',
  OWNER: 'Owner',
  MANAGER: 'Manager',
  EDITOR: 'Editor',
  DEMO_VIEWER: 'Demo viewer',
}
const roleLabel = computed(() => ROLE_LABELS[auth.user.role] ?? auth.user.role)

// An item shows only if the user may read it AND its page exists, so the menu grows with the app
const groups = computed(() =>
  NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => auth.can(i.permission) && router.hasRoute(i.route)),
  })).filter((g) => g.items.length > 0),
)

const pageTitle = computed(() => route.meta.title ?? '')

// Theme: applied on <html> so the whole admin (and overscroll area) follows it
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
}
watch(() => ui.theme, applyTheme, { immediate: true })

// Drawer (below 1024px the sidebar is an off-canvas drawer)
const mq = window.matchMedia('(max-width: 1023px)')
const isDrawerMode = ref(mq.matches)
const menuButton = ref(null)
const closeButton = ref(null)
const mainEl = ref(null)

function onMediaChange(e) {
  isDrawerMode.value = e.matches
  if (!e.matches) ui.closeDrawer()
}
function openDrawer() {
  ui.openDrawer()
  nextTick(() => closeButton.value?.focus())
}
function closeDrawer() {
  ui.closeDrawer()
  nextTick(() => menuButton.value?.focus())
}
function onKeydown(e) {
  if (e.key === 'Escape' && ui.drawerOpen) closeDrawer()
}

// After navigating: close the drawer and move focus to the page content
watch(
  () => route.fullPath,
  () => {
    ui.closeDrawer()
    nextTick(() => mainEl.value?.focus())
  },
)

onMounted(() => {
  mq.addEventListener('change', onMediaChange)
  window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => {
  mq.removeEventListener('change', onMediaChange)
  window.removeEventListener('keydown', onKeydown)
  ui.closeDrawer()
  delete document.documentElement.dataset.theme
})

async function signOut() {
  await auth.logout()
  router.push({ name: 'admin-login' })
}
</script>

<template>
  <div class="shell">
    <a class="skip" href="#main">Skip to content</a>

    <aside
      id="admin-nav"
      class="side"
      :class="{ open: ui.drawerOpen }"
      :inert="isDrawerMode && !ui.drawerOpen"
      aria-label="Admin navigation"
    >
      <div class="side-head">
        <span class="logo">TalentHub <span class="tag">Admin</span></span>
        <button
          ref="closeButton"
          type="button"
          class="icon-btn close"
          aria-label="Close menu"
          @click="closeDrawer"
        >
          <X :size="20" aria-hidden="true" />
        </button>
      </div>

      <nav class="nav">
        <div v-for="(group, gi) in groups" :key="group.label ?? gi" class="group">
          <p v-if="group.label" class="group-label">{{ group.label }}</p>
          <ul>
            <li v-for="item in group.items" :key="item.route">
              <RouterLink :to="{ name: item.route }" class="nav-link">
                <component :is="item.icon" :size="18" aria-hidden="true" />
                <span>{{ item.label }}</span>
              </RouterLink>
            </li>
          </ul>
        </div>
      </nav>

      <div class="account">
        <p class="acc-name">{{ auth.user.name }}</p>
        <p class="acc-email">{{ auth.user.email }}</p>
        <p class="acc-role">{{ roleLabel }}</p>
        <button type="button" class="signout" @click="signOut">
          <LogOut :size="16" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </aside>

    <div v-if="ui.drawerOpen" class="scrim" @click="closeDrawer"></div>

    <div class="main-col" :inert="isDrawerMode && ui.drawerOpen">
      <header class="top">
        <button
          ref="menuButton"
          type="button"
          class="icon-btn menu-btn"
          aria-label="Open menu"
          aria-controls="admin-nav"
          :aria-expanded="ui.drawerOpen"
          @click="openDrawer"
        >
          <Menu :size="20" aria-hidden="true" />
        </button>

        <p class="crumb">{{ pageTitle }}</p>

        <div class="top-actions">
          <span v-if="auth.isReadOnly" class="chip">Read-only demo</span>
          <a class="site-link" href="/" target="_blank" rel="noopener">
            <ExternalLink :size="16" aria-hidden="true" />
            <span>View site</span>
          </a>
          <button
            type="button"
            class="icon-btn"
            :aria-label="ui.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'"
            @click="ui.toggleTheme()"
          >
            <Moon v-if="ui.theme === 'light'" :size="18" aria-hidden="true" />
            <Sun v-else :size="18" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div id="main" ref="mainEl" class="content" tabindex="-1">
        <RouterView />
      </div>
    </div>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  color: var(--color-text);
  background: var(--color-bg);
}
.skip {
  position: absolute;
  left: -9999px;
}
.skip:focus {
  top: var(--space-4);
  left: var(--space-4);
  z-index: 60;
  padding: var(--space-2) var(--space-3);
  color: var(--color-on-accent);
  background: var(--color-accent);
  border-radius: var(--radius-sm);
}

/* Sidebar: off-canvas drawer by default (mobile first) */
.side {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 40;
  display: flex;
  flex-direction: column;
  width: min(18rem, 86vw);
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  transform: translateX(-100%);
  transition: transform var(--dur-base) var(--ease);
}
.side.open {
  transform: none;
}
.scrim {
  position: fixed;
  inset: 0;
  z-index: 30;
  background: rgba(0, 0, 0, 0.55);
}
.side-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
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
.nav {
  flex: 1;
  padding: var(--space-3);
  overflow-y: auto;
}
.group + .group {
  margin-top: var(--space-4);
}
.group-label {
  padding: 0 var(--space-3) var(--space-2);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  color: var(--color-muted);
}
ul {
  display: grid;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.nav-link {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  font-size: var(--fs-sm);
  color: var(--color-muted);
  text-decoration: none;
  border-radius: var(--radius-md);
  transition:
    background var(--dur-fast) var(--ease),
    color var(--dur-fast) var(--ease);
}
.nav-link:hover {
  color: var(--color-text);
  background: var(--color-surface-raised);
}
.nav-link.router-link-active {
  color: var(--color-text);
  background: var(--color-surface-raised);
}
.nav-link.router-link-active svg {
  color: var(--color-accent);
}
.account {
  display: grid;
  gap: 2px;
  padding: var(--space-4);
  border-top: 1px solid var(--color-border);
}
.acc-name {
  font-weight: 500;
}
.acc-email,
.acc-role {
  overflow: hidden;
  font-size: var(--fs-sm);
  color: var(--color-muted);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.signout {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  margin-top: var(--space-3);
  padding: var(--space-2) var(--space-3);
  font: inherit;
  font-size: var(--fs-sm);
  color: var(--color-text);
  background: none;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  cursor: pointer;
}
.signout:hover {
  border-color: var(--color-accent);
}

/* Main column */
.main-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 100vh;
}
.top {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--gutter);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}
.crumb {
  flex: 1;
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.top-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.chip {
  padding: 2px var(--space-2);
  font-size: var(--fs-sm);
  color: var(--color-accent);
  border: 1px solid var(--color-accent);
  border-radius: var(--radius-sm);
}
.site-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  font-size: var(--fs-sm);
  color: var(--color-muted);
  text-decoration: none;
  border-radius: var(--radius-md);
}
.site-link span {
  display: none;
}
.site-link:hover {
  color: var(--color-text);
  background: var(--color-surface-raised);
}
.icon-btn {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  color: var(--color-muted);
  background: none;
  border: 0;
  border-radius: var(--radius-md);
  cursor: pointer;
}
.icon-btn:hover {
  color: var(--color-text);
  background: var(--color-surface-raised);
}
.content {
  flex: 1;
}
.content:focus {
  outline: none;
}

@media (min-width: 641px) {
  .site-link span {
    display: inline;
  }
}

@media (min-width: 1024px) {
  .side {
    width: 15rem;
    transform: none;
  }
  .main-col {
    margin-left: 15rem;
  }
  .menu-btn,
  .close,
  .scrim {
    display: none;
  }
}
</style>