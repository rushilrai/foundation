import { createFileRoute } from '@tanstack/react-router'

import { emailLinkSearchSchema } from '@/modules/auth/schema'
import { ValidateEmailScreen } from '@/screens/validate-email'

export const Route = createFileRoute('/validate-email')({
  validateSearch: emailLinkSearchSchema,
  head: () => ({ meta: [{ title: 'Confirm email · Webcase' }] }),
  component: ValidateEmailRoute,
})

function ValidateEmailRoute() {
  const { code } = Route.useSearch()

  return <ValidateEmailScreen emailCode={code} />
}
