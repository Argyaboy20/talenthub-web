import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '@/views/public/HomePage.vue'
import { useAuthStore } from '@/stores/auth'

const routes = [
  { path: '/', name: 'home', component: HomePage },
  {
    path: '/admin/login',
    name: 'admin-login',
    component: () => import('@/views/admin/LoginPage.vue'),
    meta: { guest: true, title: 'Sign in' },
  },
  {
    path: '/admin',
    component: () => import('@/views/admin/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: { name: 'admin-dashboard' } },
      {
        path: 'dashboard',
        name: 'admin-dashboard',
        component: () => import('@/views/admin/DashboardPage.vue'),
        meta: { title: 'Dashboard' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/public/NotFoundPage.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach(async (to) => {
  const requiresAuth = to.matched.some((r) => r.meta.requiresAuth)
  const guestOnly = to.matched.some((r) => r.meta.guest)
  if (!requiresAuth && !guestOnly) return true

  const auth = useAuthStore()
  if (!auth.ready) await auth.init()

  if (requiresAuth && !auth.isLoggedIn) {
    return { name: 'admin-login', query: { redirect: to.fullPath } }
  }
  if (guestOnly && auth.isLoggedIn) return { name: 'admin-dashboard' }

  // Cosmetic guard: the server still checks the permission on every request
  const needed = to.meta.permission
  if (needed && !auth.can(needed)) return { name: 'admin-dashboard' }
  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · TalentHub` : 'TalentHub'
})

export default router