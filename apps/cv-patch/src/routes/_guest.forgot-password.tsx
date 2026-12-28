import { createFileRoute } from '@tanstack/react-router'

import { ForgotPasswordScreen } from '@/screens/forgot-password'

export const Route = createFileRoute('/_guest/forgot-password')({
  // Sent by the server, the form could be submitted before its script loads,
  // which would put what was typed in the URL.
  ssr: false,
  component: ForgotPasswordScreen,
})
