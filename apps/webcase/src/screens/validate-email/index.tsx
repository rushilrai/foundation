import { useCompleteSignUpWithEmailPassword } from '@convex-dev/auth/methods/email-password/react'
import { api } from '@convex/_generated/api'
import { Link } from '@tanstack/react-router'

import { Button } from '@/components/ui/button'
import { AuthLayout } from '@/modules/auth/components/AuthLayout'
import { ContinueTo } from '@/modules/auth/components/ContinueTo'
import { authErrorMessage } from '@/modules/auth/errors'
import { rememberedRedirect } from '@/modules/auth/utils'

type ValidateEmailScreenProps = {
  emailCode: string
}

export const ValidateEmailScreen = ({
  emailCode,
}: ValidateEmailScreenProps) => {
  const state = useCompleteSignUpWithEmailPassword(api.auth, { emailCode })

  switch (state.status) {
    case 'loading':
      return <AuthLayout title="Checking your link…" />
    case 'complete':
      return <ContinueTo redirect={rememberedRedirect()} />
    case 'error':
      return (
        <AuthLayout
          title="This link didn’t work"
          description={authErrorMessage(state.userError)}
        >
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              className="h-11 px-5"
              nativeButton={false}
              render={<Link to="/sign-up" />}
            >
              Sign up again
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="h-11 px-5 text-muted-foreground"
              nativeButton={false}
              render={<Link to="/sign-in" />}
            >
              Sign in
            </Button>
          </div>
        </AuthLayout>
      )
  }
}
