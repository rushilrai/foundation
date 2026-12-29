import { createFileRoute } from '@tanstack/react-router'

import { SignUpScreen } from '@/screens/sign-up'

export const Route = createFileRoute('/_guest/sign-up')({
  head: () => ({ meta: [{ title: 'Create account · Webcase' }] }),
  component: SignUpRoute,
})

function SignUpRoute() {
  const { redirect } = Route.useSearch()

  return <SignUpScreen redirect={redirect} />
}
