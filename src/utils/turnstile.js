const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? ''
const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
const WAIT_LIMIT_MS = 30000

export class TurnstileError extends Error {}

let scriptPromise = null
function loadScript() {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = SCRIPT_URL
      s.async = true
      s.defer = true
      s.onload = () => resolve(window.turnstile)
      s.onerror = () => {
        scriptPromise = null
        reject(new TurnstileError('The security check could not load. Reload the page and try again.'))
      }
      document.head.appendChild(s)
    })
  }
  return scriptPromise
}

// Without VITE_TURNSTILE_SITE_KEY everything is off and the token is '' (the server skips the check when its secret is empty)
export function createTurnstile(element) {
  if (!SITE_KEY) {
    return { getToken: async () => '', destroy() {} }
  }

  let widgetId = null
  let token = ''
  let waiting = null

  const ready = loadScript().then((ts) => {
    widgetId = ts.render(element, {
      sitekey: SITE_KEY,
      appearance: 'interaction-only', // shown only when the visitor needs to be checked
      callback: (t) => {
        token = t
        waiting?.resolve(t)
        waiting = null
      },
      'error-callback': () => {
        waiting?.reject(new TurnstileError('The security check failed. Reload the page and try again.'))
        waiting = null
        return true
      },
      'expired-callback': () => {
        token = ''
      },
    })
  })

  async function getToken() {
    await ready
    if (!token) {
      token = await new Promise((resolve, reject) => {
        waiting = { resolve, reject }
        setTimeout(() => {
          if (waiting) {
            waiting = null
            reject(new TurnstileError('The security check took too long. Please try again.'))
          }
        }, WAIT_LIMIT_MS)
      })
    }
    const used = token
    token = ''
    window.turnstile.reset(widgetId) // tokens are single-use; request a fresh one
    return used
  }

  function destroy() {
    if (widgetId !== null && window.turnstile) window.turnstile.remove(widgetId)
  }

  return { getToken, destroy }
}