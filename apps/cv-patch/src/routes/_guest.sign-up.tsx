import { createFileRoute } from '@tanstack/react-router'

import { SignUpScreen } from '@/screens/sign-up'

export const Route = createFileRoute('/_guest/sign-up')({
  // Sent by the server, the form could be submitted before its script loads,
  // which would put what was typed in the URL.
  ssr: false,
  component: SignUpScreen,
})
