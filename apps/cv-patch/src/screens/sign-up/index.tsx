import { DEFAULT_MIN_PASSWORD_LENGTH } from '@convex-dev/auth/methods/email-password'
import { useSignUpWithEmailPassword } from '@convex-dev/auth/methods/email-password/react'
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
import { emailSchema, passwordSchema } from '@/modules/auth/schema'

export function SignUpScreen() {
  const { signUp, pending } = useSignUpWithEmailPassword(api.auth)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { email: '', password: '' },
    validators: {
      onSubmit: z.object({ email: emailSchema, password: passwordSchema }),
    },
    onSubmit: async ({ value }) => {
      setError(null)
      const result = await signUp(value)
      if (result.success) {
        setSentTo(value.email)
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
            browser within 1 hour to finish signing up.
          </>
        }
      />
    )
  }

  return (
    <AuthLayout title="Create an account">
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

          <form.Field
            name="password"
            children={(field) => (
              <AuthTextField
                field={field}
                label={`Password (at least ${DEFAULT_MIN_PASSWORD_LENGTH} characters)`}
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

          <Button type="submit" disabled={pending} className="w-full">
            {pending ? 'Creating account...' : 'Create account'}
          </Button>
        </FieldGroup>
      </form>

      <p className="text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link to="/sign-in" className="text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
