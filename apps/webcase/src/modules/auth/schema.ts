import { DEFAULT_MIN_PASSWORD_LENGTH } from '@convex-dev/auth/methods/email-password'
import { z } from 'zod'

import { searchText } from '@/lib/searchParams'

const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .pipe(z.email('Enter a valid email'))

const newPasswordSchema = z
  .string()
  .min(
    DEFAULT_MIN_PASSWORD_LENGTH,
    `Use at least ${DEFAULT_MIN_PASSWORD_LENGTH} characters`,
  )

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
})

export const signUpSchema = z.object({
  email: emailSchema,
  password: newPasswordSchema,
})

export const forgotPasswordSchema = z.object({ email: emailSchema })

export const resetPasswordSchema = z.object({ newPassword: newPasswordSchema })

// `redirect` is checked by resolveRedirect wherever it is used, so any
// value is accepted here rather than failing the page.
export const authSearchSchema = z.object({
  redirect: searchText,
})

export type AuthSearch = z.infer<typeof authSearchSchema>

// The code Convex Auth puts in the links it emails.
export const emailLinkSearchSchema = z.object({ code: z.string().catch('') })
