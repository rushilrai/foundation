import { useAuthToken } from '@convex-dev/auth/react'
import { createFileRoute, Outlet, useRouter } from '@tanstack/react-router'
import { useConvexAuth } from 'convex/react'
import { useEffect } from 'react'

import { authSearch } from '@/modules/auth/utils'

// The signed-in pages. A signed-out visitor goes to sign-in and comes back
// to the same place afterwards.
export const Route = createFileRoute('/_app')({
  // The session lives in the browser, so the server cannot render these.
  ssr: false,
  component: AppLayout,
})

function AppLayout() {
  const router = useRouter()
  const { isLoading, isAuthenticated } = useConvexAuth()
  const isSignedOut = !isLoading && !isAuthenticated
  // Known before Convex has confirmed it, so the page draws at once.
  const hasSession = useAuthToken() !== null

  // An effect, because the place to come back to is read once: it must not be
  // the sign-in page this very navigation is heading for.
  useEffect(() => {
    const { pathname, href } = router.state.location
    if (!isSignedOut || pathname === '/sign-in') return
    void router.navigate({
      to: '/sign-in',
      search: authSearch(href),
      replace: true,
    })
  }, [isSignedOut, router])

  return hasSession && !isSignedOut ? <Outlet /> : null
}
