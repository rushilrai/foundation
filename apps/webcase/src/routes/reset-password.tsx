import { createFileRoute } from '@tanstack/react-router'

import { emailLinkSearchSchema } from '@/modules/auth/schema'
import { ResetPasswordScreen } from '@/screens/reset-password'

export const Route = createFileRoute('/reset-password')({
  validateSearch: emailLinkSearchSchema,
  head: () => ({ meta: [{ title: 'New password · Webcase' }] }),
  component: ResetPasswordRoute,
})

function ResetPasswordRoute() {
  const { code } = Route.useSearch()

  return <ResetPasswordScreen emailCode={code} />
}
