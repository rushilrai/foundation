import { convexBetterAuthReactStart } from '@convex-dev/better-auth/react-start'
import { CLIENT_IP_HEADER, PROXY_SECRET_HEADER } from '@shared/auth'

import { env } from '@/env'

// Server only: the /api/auth proxy handler and the token for SSR requests.
const auth = convexBetterAuthReactStart({
  convexUrl: env.VITE_CONVEX_URL,
  convexSiteUrl: env.VITE_CONVEX_SITE_URL,
})

// The Convex token for this request's session cookie, or null when signed out.
// Not the component's getToken: asking for a token can renew the session, and
// Better Auth then answers with a fresh session cookie, which that getToken
// drops. The browser's cookie would keep the expiry it got at sign-in while
// the database session moved on, and expire under a user who visits daily.
// So every cookie in the answer goes on to this request's response: the HTML
// of a page load, or the server function's answer on a client navigation.
export const getToken = async (): Promise<string | null> => {
  // Imported here, as the component does, so this module stays loadable
  // outside a server request.
  const { getRequestHeaders, setResponseHeader } =
    await import('@tanstack/react-start/server')

  const headers = new Headers(getRequestHeaders())
  headers.delete('content-length')
  headers.delete('transfer-encoding')
  headers.set('accept-encoding', 'identity')
  headers.set('host', new URL(env.VITE_CONVEX_SITE_URL).host)

  const response = await fetch(
    `${env.VITE_CONVEX_SITE_URL}/api/auth/convex/token`,
    { headers },
  )

  const cookies = response.headers.getSetCookie()
  if (cookies.length) setResponseHeader('set-cookie', cookies)

  if (!response.ok) return null
  const data: unknown = await response.json().catch(() => null)
  return data &&
    typeof data === 'object' &&
    'token' in data &&
    typeof data.token === 'string'
    ? data.token
    : null
}

// The browser's address as the host saw it. Vercel sets x-real-ip and
// x-forwarded-for itself, replacing any the browser sent.
const clientIp = (request: Request): string | undefined =>
  request.headers.get('x-real-ip')?.trim() ||
  request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
  undefined

// Proxies to the Convex site, passing on the browser's address so Better
// Auth rate-limits each visitor rather than this server (shared/auth.ts).
export const handler = (request: Request): Promise<Response> => {
  const headers = new Headers(request.headers)
  headers.delete(CLIENT_IP_HEADER)
  headers.delete(PROXY_SECRET_HEADER)

  const secret = process.env.AUTH_PROXY_SECRET
  const ip = clientIp(request)
  if (secret && ip) {
    headers.set(CLIENT_IP_HEADER, ip)
    headers.set(PROXY_SECRET_HEADER, secret)
  }

  return auth.handler(
    new Request(request.url, {
      method: request.method,
      headers,
      body: request.body,
      // @ts-expect-error - Node's fetch needs `duplex` to stream a request body
      duplex: 'half',
    }),
  )
}
