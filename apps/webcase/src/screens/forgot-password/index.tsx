import { useStartPasswordRecovery } from '@convex-dev/auth/methods/email-password/react'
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
import { forgotPasswordSchema } from '@/modules/auth/schema'
import { rememberRedirect } from '@/modules/auth/utils'

type ForgotPasswordScreenProps = {
  redirect: string | undefined
}

export const ForgotPasswordScreen = ({
  redirect,
}: ForgotPasswordScreenProps) => {
  const { startPasswordRecovery, pending } = useStartPasswordRecovery(api.auth)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const form = useForm({
    defaultValues: { email: '' },
    validators: { onChange: forgotPasswordSchema },
    onSubmit: async ({ value }) => {
      setError(null)
      const result = await startPasswordRecovery(value)
      if (result.success) {
        rememberRedirect(redirect)
        setSentTo(result.sentTo)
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
            Open it in this browser within 10 minutes to choose a new password.
          </>
        }
      />
    )
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      description="We’ll email you a link to choose a new one."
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

          <InlineError>{error}</InlineError>

          <Button type="submit" size="lg" className="h-11" disabled={pending}>
            {pending ? 'Sending…' : 'Send link'}
          </Button>
        </FieldGroup>
      </form>

      <p className="mt-8 text-sm text-muted-foreground">
        Remembered it?{' '}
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
