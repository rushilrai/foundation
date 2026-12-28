import { useCompleteSignUpWithEmailPassword } from '@convex-dev/auth/methods/email-password/react'
import { api } from '@convex/_generated/api.js'
import { Link, Navigate } from '@tanstack/react-router'

import { AuthLayout } from '@/modules/auth/components/AuthLayout'
import { getAuthErrorMessage } from '@/modules/auth/errorMessages'

type ValidateEmailScreenProps = {
  emailCode: string
}

export function ValidateEmailScreen({ emailCode }: ValidateEmailScreenProps) {
  const state = useCompleteSignUpWithEmailPassword(api.auth, { emailCode })

  switch (state.status) {
    case 'loading':
      return <AuthLayout title="Checking your link..." />
    case 'complete':
      return <Navigate to="/dashboard/home" replace />
    case 'error':
      return (
        <AuthLayout
          title="This link did not work"
          description={getAuthErrorMessage(state.userError)}
        >
          <p className="text-sm text-muted-foreground">
            <Link to="/sign-in" className="text-primary hover:underline">
              Sign in
            </Link>{' '}
            if your email is already confirmed, or{' '}
            <Link to="/sign-up" className="text-primary hover:underline">
              sign up again
            </Link>{' '}
            to get a new link.
          </p>
        </AuthLayout>
      )
  }
}
