import { createFileRoute, Navigate, Outlet } from '@tanstack/react-router'
import { useConvexAuth } from 'convex/react'

// Pages for signed-out visitors only.
export const Route = createFileRoute('/_guest')({
  component: GuestLayout,
})

function GuestLayout() {
  const { isAuthenticated } = useConvexAuth()

  return isAuthenticated ? (
    <Navigate to="/dashboard/home" replace />
  ) : (
    <Outlet />
  )
}
