import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'

import { ValidateEmailScreen } from '@/screens/validate-email'

export const Route = createFileRoute('/validate-email')({
  validateSearch: z.object({ code: z.string().catch('') }),
  component: ValidateEmailRoute,
})

function ValidateEmailRoute() {
  const { code } = Route.useSearch()

  return <ValidateEmailScreen emailCode={code} />
}
