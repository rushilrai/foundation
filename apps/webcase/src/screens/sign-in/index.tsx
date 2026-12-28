import { useSignInWithEmailPassword } from '@convex-dev/auth/methods/email-password/react'
import { useAuthToken } from '@convex-dev/auth/react'
import { api } from '@convex/_generated/api'
import { useForm } from '@tanstack/react-form'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'

import { InlineError } from '@/components/EmptyState'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { AuthLayout } from '@/modules/auth/components/AuthLayout'
import { AuthTextField } from '@/modules/auth/components/AuthTextField'
import { authErrorMessage } from '@/modules/auth/errors'
import { signInSchema } from '@/modules/auth/schema'

export const SignInScreen = () => {
  const { signIn, pending } = useSignInWithEmailPassword(api.auth)
  // Stays busy after success until the app opens.
  const isBusy = useAuthToken() !== null || pending
  const [error, setError] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { email: '', password: '' },
    validators: { onChange: signInSchema },
    onSubmit: async ({ value }) => {
      setError(null)
      const result = await signIn(value)
      if (result.status === 'error')
        setError(authErrorMessage(result.userError))
    },
  })

  return (
    <AuthLayout title="Sign in" description="Your saved links are waiting.">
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

          <InlineError>{error}</InlineError>

          <Button type="submit" size="lg" className="h-11" disabled={isBusy}>
            {isBusy ? 'Signing in…' : 'Sign in'}
          </Button>
        </FieldGroup>
      </form>

      <p className="mt-8 text-sm text-muted-foreground">
        New to Webcase?{' '}
        <Link
          to="/sign-up"
          search
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>

      <p className="mt-3 text-sm text-muted-foreground">
        Forgot your password?{' '}
        <Link
          to="/forgot-password"
          search
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Choose a new one
        </Link>
      </p>
    </AuthLayout>
  )
}
