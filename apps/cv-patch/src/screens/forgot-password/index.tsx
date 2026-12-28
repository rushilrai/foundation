import { useStartPasswordRecovery } from '@convex-dev/auth/methods/email-password/react'
import { api } from '@convex/_generated/api.js'
import { useForm } from '@tanstack/react-form'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { AuthLayout } from '@/modules/auth/components/AuthLayout'
import { AuthTextField } from '@/modules/auth/components/AuthTextField'
import { getAuthErrorMessage } from '@/modules/auth/errorMessages'
import { emailSchema } from '@/modules/auth/schema'

export function ForgotPasswordScreen() {
  const { startPasswordRecovery, pending } = useStartPasswordRecovery(api.auth)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { email: '' },
    validators: {
      onSubmit: z.object({ email: emailSchema }),
    },
    onSubmit: async ({ value }) => {
      setError(null)
      const result = await startPasswordRecovery(value)
      if (result.success) {
        setSentTo(result.sentTo)
      } else {
        setError(getAuthErrorMessage(result.userError))
      }
    },
  })

  if (sentTo) {
    return (
      <AuthLayout
        title="Check your email"
        description={
          <>
            We sent a link to <strong>{sentTo}</strong>. Open it in this same
            browser within 10 minutes to choose a new password.
          </>
        }
      />
    )
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      description="We will email you a link to choose a new one."
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field
            name="email"
            children={(field) => (
              <AuthTextField
                field={field}
                label="Email"
                type="email"
                autoComplete="username"
              />
            )}
          />

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? 'Sending...' : 'Send link'}
          </Button>
        </FieldGroup>
      </form>

      <Link to="/sign-in" className="text-sm text-primary hover:underline">
        Back to sign in
      </Link>
    </AuthLayout>
  )
}
