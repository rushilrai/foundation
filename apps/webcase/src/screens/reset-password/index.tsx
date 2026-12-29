import { DEFAULT_MIN_PASSWORD_LENGTH } from '@convex-dev/auth/methods/email-password'
import { useCompletePasswordRecovery } from '@convex-dev/auth/methods/email-password/react'
import { api } from '@convex/_generated/api'
import { useForm } from '@tanstack/react-form'
import { Link } from '@tanstack/react-router'
import { Authenticated } from 'convex/react'
import { useState } from 'react'

import { InlineError } from '@/components/EmptyState'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { AuthLayout } from '@/modules/auth/components/AuthLayout'
import { AuthTextField } from '@/modules/auth/components/AuthTextField'
import { ContinueTo } from '@/modules/auth/components/ContinueTo'
import { authErrorMessage } from '@/modules/auth/errors'
import { resetPasswordSchema } from '@/modules/auth/schema'
import { rememberedRedirect } from '@/modules/auth/utils'

type ResetPasswordScreenProps = {
  emailCode: string
}

export const ResetPasswordScreen = ({
  emailCode,
}: ResetPasswordScreenProps) => {
  const state = useCompletePasswordRecovery(api.auth, { emailCode })
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { newPassword: '' },
    validators: { onChange: resetPasswordSchema },
    onSubmit: async ({ value }) => {
      if (state.status !== 'ready') return
      setError(null)
      const result = await state.completePasswordRecovery(value)
      if (result.status === 'error')
        setError(authErrorMessage(result.userError))
    },
  })

  switch (state.status) {
    case 'loading':
      return <AuthLayout title="Checking your link…" />
    case 'complete':
      // The new session is not confirmed yet at this point, and the app
      // would send a signed-out visitor to sign in.
      return (
        <Authenticated>
          <ContinueTo redirect={rememberedRedirect()} />
        </Authenticated>
      )
    case 'error':
      return (
        <AuthLayout
          title="This link didn’t work"
          description={authErrorMessage(state.userError)}
        >
          <Button
            size="lg"
            className="mt-8 h-11 self-start px-5"
            nativeButton={false}
            render={<Link to="/forgot-password" />}
          >
            Get a new link
          </Button>
        </AuthLayout>
      )
    case 'ready':
      return (
        <AuthLayout title="Choose a new password">
          <form
            className="mt-8"
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              void form.handleSubmit()
            }}
          >
            <FieldGroup>
              <form.Field
                name="newPassword"
                children={(field) => (
                  <AuthTextField
                    field={field}
                    label={`New password (at least ${DEFAULT_MIN_PASSWORD_LENGTH} characters)`}
                    type="password"
                    autoComplete="new-password"
                  />
                )}
              />

              <InlineError>{error}</InlineError>

              <Button
                type="submit"
                size="lg"
                className="h-11"
                disabled={state.pending}
              >
                {state.pending ? 'Saving…' : 'Save and sign in'}
              </Button>
            </FieldGroup>
          </form>
        </AuthLayout>
      )
  }
}
