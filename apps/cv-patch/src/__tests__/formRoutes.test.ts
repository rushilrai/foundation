import { expect, it } from 'vitest'

import { Route as ForgotPasswordRoute } from '../routes/_guest.forgot-password'
import { Route as SignInRoute } from '../routes/_guest.sign-in'
import { Route as SignUpRoute } from '../routes/_guest.sign-up'

// A form sent by the server can be submitted before its script loads. The
// browser then puts what was typed, the password included, in the URL.
it.each([
  ['sign-in', SignInRoute],
  ['sign-up', SignUpRoute],
  ['forgot-password', ForgotPasswordRoute],
])('the server does not render the %s form', (_name, route) => {
  expect(route.options.ssr).toBe(false)
})
