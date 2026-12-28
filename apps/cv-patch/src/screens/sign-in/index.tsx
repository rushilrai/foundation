import { useSignInWithEmailPassword } from '@convex-dev/auth/methods/email-password/react'
import { useAuthToken } from '@convex-dev/auth/react'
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

export function SignInScreen() {
  const { signIn, pending } = useSignInWithEmailPassword(api.auth)
  // Stays busy after success until the app opens.
  const isBusy = useAuthToken() !== null || pending
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { email: '', password: '' },
    validators: {
      onSubmit: z.object({ email: emailSchema, password: passwordSchema }),
    },
    onSubmit: async ({ value }) => {
      setError(null)
      const result = await signIn(value)
      if (result.status === 'error') {
        setError(getAuthErrorMessage(result.userError))
      }
    },
  })

  return (
    <AuthLayout title="Sign in">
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
                label="Password"
                type="password"
                autoComplete="current-password"
              />
            )}
          />

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" disabled={isBusy} className="w-full">
            {isBusy ? 'Signing in...' : 'Sign in'}
          </Button>
        </FieldGroup>
      </form>

      <div className="flex justify-between text-sm">
        <Link to="/sign-up" className="text-primary hover:underline">
          Create an account
        </Link>

        <Link to="/forgot-password" className="text-primary hover:underline">
          Forgot password?
        </Link>
      </div>
    </AuthLayout>
  )
}
