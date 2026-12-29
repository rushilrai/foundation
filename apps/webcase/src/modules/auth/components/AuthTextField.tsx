import type { AnyFieldApi } from '@tanstack/react-form'

import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

type AuthTextFieldProps = {
  field: AnyFieldApi
  label: string
  type: 'email' | 'password'
  autoComplete: 'username' | 'current-password' | 'new-password'
}

export const AuthTextField = ({
  field,
  label,
  type,
  autoComplete,
}: AuthTextFieldProps) => {
  const { value, meta } = field.state
  // Not while the first try is still being typed.
  const isInvalid =
    !meta.isValid && (meta.isBlurred || field.form.state.submissionAttempts > 0)
  const errorId = `${field.name}-error`

  return (
    <Field data-invalid={isInvalid} className="gap-1">
      <FieldLabel htmlFor={field.name} className="text-muted-foreground">
        {label}
      </FieldLabel>

      <Input
        id={field.name}
        name={field.name}
        type={type}
        autoComplete={autoComplete}
        autoCapitalize="none"
        spellCheck={false}
        value={value}
        onChange={(event) => field.handleChange(event.target.value)}
        onBlur={field.handleBlur}
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? errorId : undefined}
      />

      {isInvalid && <FieldError id={errorId} errors={meta.errors} />}
    </Field>
  )
}
