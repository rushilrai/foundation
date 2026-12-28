import { Navigate, Outlet } from '@tanstack/react-router'
import { Authenticated, AuthLoading, Unauthenticated } from 'convex/react'

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from './components/app-sidebar'

export function DashboardScreen() {
  return (
    <>
      <AuthLoading>
        <p role="status" className="p-6 text-sm text-muted-foreground">
          Loading...
        </p>
      </AuthLoading>

      <Authenticated>
        <SidebarProvider>
          <AppSidebar />

          <SidebarInset>
            <Outlet />
          </SidebarInset>
        </SidebarProvider>
      </Authenticated>

      <Unauthenticated>
        <Navigate to="/sign-in" replace />
      </Unauthenticated>
    </>
  )
}
