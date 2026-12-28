import type {
  CompletePasswordRecoveryResult,
  CompletePasswordRecoveryState,
  CompleteSignUpState,
  SignInResult,
  SignUpResult,
  StartPasswordRecoveryResult,
} from '@convex-dev/auth/methods/email-password/react'

type AuthError = Extract<
  | SignUpResult
  | CompleteSignUpState
  | SignInResult
  | StartPasswordRecoveryResult
  | CompletePasswordRecoveryState
  | CompletePasswordRecoveryResult,
  { userError: unknown }
>['userError']

// User-facing text for every error Convex Auth can return. A new error code
// in the library fails the type check here.
export function getAuthErrorMessage(userError: AuthError): string {
  switch (userError.error) {
    case 'INVALID_EMAIL':
      return 'Enter a valid email.'
    case 'EMAIL_TAKEN':
      return 'An account with this email already exists. Sign in instead.'
    case 'USER_NOT_FOUND':
      return 'No account found for this email. If you just signed up, open the link we emailed you first.'
    case 'EMAIL_NOT_FOUND':
      return 'No account found for this email.'
    case 'INVALID_CREDENTIALS':
      return 'Wrong email or password.'
    case 'PASSWORD_TOO_SHORT':
      return `Password must be at least ${userError.minimumLength} characters.`
    case 'PASSWORD_TOO_LONG':
      return `Password must be at most ${userError.maximumLength} characters.`
    case 'PASSWORD_HAS_SURROUNDING_WHITESPACE':
      return 'Password cannot start or end with a space.'
    case 'PASSWORD_TOO_COMMON':
      return 'This password is too common. Choose a different one.'
    case 'RATE_LIMITED':
      return `Too many attempts. Try again in ${Math.ceil(userError.retryAfterMs / 60_000)} min.`
    case 'MISSING_SECRET':
      return 'This link works once, and only in the browser where you asked for it.'
    case 'INVALID_CHALLENGE':
      return 'This link has expired or was already used.'
    case 'INCORRECT_CODE':
      return 'This is not the latest link. Open the newest email we sent you.'
    case 'OTHER_ERROR':
      console.error('Auth request failed', userError.cause)
      return 'Something went wrong. Please try again.'
  }
}
