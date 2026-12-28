import { createFileRoute } from '@tanstack/react-router'

import { SignInScreen } from '@/screens/sign-in'

export const Route = createFileRoute('/_guest/sign-in')({
  // Sent by the server, the form could be submitted before its script loads,
  // which would put what was typed in the URL.
  ssr: false,
  component: SignInScreen,
})
