import { createFileRoute } from '@tanstack/react-router'

import { SignInScreen } from '@/screens/sign-in'

export const Route = createFileRoute('/_guest/sign-in')({
  head: () => ({ meta: [{ title: 'Sign in · Webcase' }] }),
  component: SignInScreen,
})
