import { createFileRoute, Outlet } from '@tanstack/react-router'
import { useConvexAuth } from 'convex/react'

import { ContinueTo } from '@/modules/auth/components/ContinueTo'
import { authSearchSchema } from '@/modules/auth/schema'

// Pages for signed-out visitors only: signed-in ones go on to where they
// were headed.
export const Route = createFileRoute('/_guest')({
  // Sent by the server, a form could be submitted before its script loads,
  // which would put the password in the URL.
  ssr: false,
  validateSearch: authSearchSchema,
  component: GuestLayout,
})

function GuestLayout() {
  const { isLoading, isAuthenticated } = useConvexAuth()
  const { redirect } = Route.useSearch()

  if (isAuthenticated) return <ContinueTo redirect={redirect} />

  return isLoading ? null : <Outlet />
}
