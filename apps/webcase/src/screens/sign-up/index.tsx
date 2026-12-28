import { DEFAULT_MIN_PASSWORD_LENGTH } from '@convex-dev/auth/methods/email-password'
import { useSignUpWithEmailPassword } from '@convex-dev/auth/methods/email-password/react'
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
import { signUpSchema } from '@/modules/auth/schema'
import { rememberRedirect } from '@/modules/auth/utils'

type SignUpScreenProps = {
  redirect: string | undefined
}

export const SignUpScreen = ({ redirect }: SignUpScreenProps) => {
  const { signUp, pending } = useSignUpWithEmailPassword(api.auth)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { email: '', password: '' },
    validators: { onChange: signUpSchema },
    onSubmit: async ({ value }) => {
      setError(null)
      const result = await signUp(value)
      if (result.success) {
        rememberRedirect(redirect)
        setSentTo(value.email)
      } else {
        setError(authErrorMessage(result.userError))
      }
    },
  })

  if (sentTo) {
    return (
      <AuthLayout
        title="Check your email"
        description={
          <>
            We sent a link to <span className="text-foreground">{sentTo}</span>.
            Open it in this browser within an hour to finish signing up.
          </>
        }
      />
    )
  }

  return (
    <AuthLayout
      title="Create an account"
      description="One place for every link worth keeping."
    >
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
                label={`Password (at least ${DEFAULT_MIN_PASSWORD_LENGTH} characters)`}
                type="password"
                autoComplete="new-password"
              />
            )}
          />

          <InlineError>{error}</InlineError>

          <Button type="submit" size="lg" className="h-11" disabled={pending}>
            {pending ? 'Creating account…' : 'Create account'}
          </Button>
        </FieldGroup>
      </form>

      <p className="mt-8 text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          to="/sign-in"
          search
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
