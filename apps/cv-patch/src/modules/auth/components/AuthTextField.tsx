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
  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={field.name}>{label}</FieldLabel>

      <Input
        id={field.name}
        name={field.name}
        type={type}
        autoComplete={autoComplete}
        value={field.state.value}
        onBlur={field.handleBlur}
        onChange={(e) => field.handleChange(e.target.value)}
        aria-invalid={isInvalid}
      />

      {isInvalid && <FieldError errors={field.state.meta.errors} />}
    </Field>
  )
}
