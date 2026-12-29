import type {
  CompletePasswordRecoveryResult,
  CompletePasswordRecoveryState,
  CompleteSignUpState,
  SignInResult,
  SignUpResult,
  StartPasswordRecoveryResult,
} from '@convex-dev/auth/methods/email-password/react'

import { MESSAGES } from '@/modules/link/errors'

type AuthError = Extract<
  | SignUpResult
  | CompleteSignUpState
  | SignInResult
  | StartPasswordRecoveryResult
  | CompletePasswordRecoveryState
  | CompletePasswordRecoveryResult,
  { userError: unknown }
>['userError']

/**
 * The message for every error Convex Auth returns. A code the library adds
 * is a type error here until it has copy.
 */
export function authErrorMessage(userError: AuthError): string {
  switch (userError.error) {
    case 'INVALID_EMAIL':
      return 'Enter a valid email.'
    case 'EMAIL_TAKEN':
      return 'An account with this email already exists.'
    case 'USER_NOT_FOUND':
      return 'No account with this email. If you just signed up, open the link we emailed you first.'
    case 'EMAIL_NOT_FOUND':
      return 'No account with this email.'
    case 'INVALID_CREDENTIALS':
      return 'Wrong email or password.'
    case 'PASSWORD_TOO_SHORT':
      return `Use at least ${userError.minimumLength} characters.`
    case 'PASSWORD_TOO_LONG':
      return `Use at most ${userError.maximumLength} characters.`
    case 'PASSWORD_HAS_SURROUNDING_WHITESPACE':
      return 'A password can’t start or end with a space.'
    case 'PASSWORD_TOO_COMMON':
      return 'This password is too common. Choose another one.'
    case 'RATE_LIMITED':
      return `Too many tries. Try again in ${Math.ceil(userError.retryAfterMs / 60_000)} min.`
    case 'MISSING_SECRET':
      return 'It works once, and only in the browser you asked for it in. The installed app on an iPhone counts as its own browser.'
    case 'INVALID_CHALLENGE':
      return 'It has expired or was already used.'
    case 'INCORRECT_CODE':
      return 'A newer link replaced it. Open the latest email we sent you.'
    case 'OTHER_ERROR':
      console.error('Auth request failed', userError.cause)
      return MESSAGES.GENERIC
  }
}
