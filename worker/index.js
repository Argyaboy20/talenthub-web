// Only keys created by the backend: <uuid>-<480|960|1600>.webp or <uuid>.pdf
const MEDIA_PATTERN =
  /^\/media\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?:-(?:480|960|1600))?\.(?:webp|pdf)$/

const notFound = () =>
  new Response('Not Found', {
    status: 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  })

const jsonError = (status, message) =>
  new Response(JSON.stringify({ message }), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })

function mediaHeaders(object) {
  const h = new Headers()
  object.writeHttpMetadata(h)
  h.set('etag', object.httpEtag)
  // Object names are random and never overwritten, so they can be cached forever
  h.set('Cache-Control', 'public, max-age=31536000, immutable')
  h.set('X-Content-Type-Options', 'nosniff')
  h.set('Cross-Origin-Resource-Policy', 'cross-origin')
  return h
}

async function serveMedia(request, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } })
  }
  const { pathname } = new URL(request.url)
  if (!MEDIA_PATTERN.test(pathname)) return notFound()
  const key = pathname.slice(1) // "media/<file>"

  if (request.method === 'HEAD') {
    const meta = await env.MEDIA.head(key)
    return meta ? new Response(null, { status: 200, headers: mediaHeaders(meta) }) : notFound()
  }

  // onlyIf: the browser's If-None-Match is answered with 304 without resending the body
  const object = await env.MEDIA.get(key, { onlyIf: request.headers })
  if (object === null) return notFound()
  return new Response(object.body ?? null, {
    status: object.body ? 200 : 304,
    headers: mediaHeaders(object),
  })
}

async function proxyApi(request, env) {
  if (!env.API_ORIGIN) return jsonError(503, 'API is not configured')

  const incoming = new URL(request.url)
  const target = new URL(incoming.pathname + incoming.search, env.API_ORIGIN)

  const headers = new Headers(request.headers)
  // Never trust a client-supplied value; set it from Cloudflare's own header
  headers.delete('x-client-ip')
  const ip = request.headers.get('cf-connecting-ip')
  if (ip) headers.set('x-client-ip', ip)

  try {
    return await fetch(target, {
      method: request.method,
      headers,
      body: request.body,
      redirect: 'manual',
      // Long enough for a sleeping free-tier backend to wake up
      signal: AbortSignal.timeout(60000),
    })
  } catch {
    return jsonError(504, 'API did not respond')
  }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname.startsWith('/api/')) return proxyApi(request, env)
    if (pathname.startsWith('/media/')) return serveMedia(request, env)
    return env.ASSETS.fetch(request)
  },
}