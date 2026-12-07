const LOGIN_PATH = '/api/v1/auth/login'
const REFRESH_PATH = '/api/v1/auth/refresh'
// Long enough for a sleeping free-tier backend to wake up
const TIMEOUT_MS = 75000

export class ApiError extends Error {
  constructor(status, message, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

// Registered in main.js (keeps this module free of store imports)
let onSessionExpired = () => {}
export function setSessionExpiredHandler(fn) {
  onSessionExpired = fn
}

async function request(path, { method, body }) {
  const headers = { 'X-Requested-With': 'talenthub' }
  const isForm = body instanceof FormData
  if (body && !isForm) headers['Content-Type'] = 'application/json'

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  const init = {
    method,
    headers,
    credentials: 'same-origin',
    signal: controller.signal,
  }
  if (body) init.body = isForm ? body : JSON.stringify(body)

  try {
    return await fetch(path, init)
  } catch (e) {
    throw new ApiError(
      0,
      e.name === 'AbortError'
        ? 'The server took too long to respond. Please try again.'
        : 'Could not reach the server.',
    )
  } finally {
    clearTimeout(timer)
  }
}

// One refresh request is shared by every call that fails with 401 at the same time
let refreshing = null
function refreshSession() {
  if (!refreshing) {
    refreshing = request(REFRESH_PATH, { method: 'POST' })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshing = null
      })
  }
  return refreshing
}

// silent: a 401 here is expected (e.g. checking whether a session exists) and must not end the session
export async function api(path, { method = 'GET', body, silent = false } = {}) {
  let res = await request(path, { method, body })

  if (res.status === 401 && path !== LOGIN_PATH && path !== REFRESH_PATH) {
    if (await refreshSession()) res = await request(path, { method, body })
  }

  let data
  try {
    data = await res.json()
  } catch {
    data = null
  }

  if (!res.ok) {
    if (res.status === 401 && !silent && path !== LOGIN_PATH) onSessionExpired()
    throw new ApiError(res.status, data?.message ?? 'Something went wrong', data)
  }
  return data
}