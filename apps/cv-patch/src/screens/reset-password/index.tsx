import { DEFAULT_MIN_PASSWORD_LENGTH } from '@convex-dev/auth/methods/email-password'
import { useCompletePasswordRecovery } from '@convex-dev/auth/methods/email-password/react'
import { api } from '@convex/_generated/api.js'
import { useForm } from '@tanstack/react-form'
import { Link, Navigate } from '@tanstack/react-router'
import { Authenticated } from 'convex/react'
import { useState } from 'react'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { AuthLayout } from '@/modules/auth/components/AuthLayout'
import { AuthTextField } from '@/modules/auth/components/AuthTextField'
import { getAuthErrorMessage } from '@/modules/auth/errorMessages'
import { passwordSchema } from '@/modules/auth/schema'

type ResetPasswordScreenProps = {
  emailCode: string
}

export function ResetPasswordScreen({ emailCode }: ResetPasswordScreenProps) {
  const state = useCompletePasswordRecovery(api.auth, { emailCode })
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { newPassword: '' },
    validators: {
      onSubmit: z.object({ newPassword: passwordSchema }),
    },
    onSubmit: async ({ value }) => {
      if (state.status !== 'ready') return
      setError(null)
      const result = await state.completePasswordRecovery(value)
      if (result.status === 'error') {
        setError(getAuthErrorMessage(result.userError))
      }
    },
  })

  switch (state.status) {
    case 'loading':
      return <AuthLayout title="Checking your link..." />
    case 'complete':
      // The new session is not confirmed yet at this point, and the dashboard
      // would send a signed-out visitor to sign in.
      return (
        <Authenticated>
          <Navigate to="/dashboard/home" replace />
        </Authenticated>
      )
    case 'error':
      return (
        <AuthLayout
          title="This link did not work"
          description={getAuthErrorMessage(state.userError)}
        >
          <Link
            to="/forgot-password"
            className="text-sm text-primary hover:underline"
          >
            Get a new link
          </Link>
        </AuthLayout>
      )
    case 'ready':
      return (
        <AuthLayout title="Choose a new password">
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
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

              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}

              <Button type="submit" disabled={state.pending} className="w-full">
                {state.pending ? 'Saving...' : 'Save and sign in'}
              </Button>
            </FieldGroup>
          </form>
        </AuthLayout>
      )
  }
}
