import { createFileRoute } from '@tanstack/react-router'

import { DashboardScreen } from '@/screens/dashboard'

export const Route = createFileRoute('/dashboard')({
  // The session lives in the browser, so the server cannot render this.
  ssr: false,
  component: DashboardScreen,
})
