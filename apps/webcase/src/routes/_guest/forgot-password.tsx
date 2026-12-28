import { createFileRoute } from '@tanstack/react-router'

import { ForgotPasswordScreen } from '@/screens/forgot-password'

export const Route = createFileRoute('/_guest/forgot-password')({
  head: () => ({ meta: [{ title: 'Forgot password · Webcase' }] }),
  component: ForgotPasswordRoute,
})

function ForgotPasswordRoute() {
  const { redirect } = Route.useSearch()

  return <ForgotPasswordScreen redirect={redirect} />
}
