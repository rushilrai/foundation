import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { ResetPasswordScreen } from '@/screens/reset-password'

export const Route = createFileRoute('/reset-password')({
  validateSearch: z.object({ code: z.string().catch('') }),
  component: ResetPasswordRoute,
})

function ResetPasswordRoute() {
  const { code } = Route.useSearch()

  return <ResetPasswordScreen emailCode={code} />
}
