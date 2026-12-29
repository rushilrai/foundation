import { setupEmailPassword } from '@convex-dev/auth/methods/email-password/server'
import { setupConvexAuth } from '@convex-dev/auth/server'

import { components, internal } from './_generated/api'
import { env } from './_generated/server'

const DAY_SECONDS = 24 * 60 * 60

const auth = setupConvexAuth({
  component: components.auth,
  // 30 days from the last visit. The library's own default counts them from
  // sign-in, which would sign out someone who comes back every day.
  refreshInactivityTimeoutSeconds: 30 * DAY_SECONDS,
  sessionMaxLifetimeSeconds: 365 * DAY_SECONDS,
  // The most allowed. Every renewal is a chance for a bad connection to end
  // the session, and signing out works at once whatever this is.
  accessTokenTtlSeconds: 60 * 60,
})

export const { signOut, refreshSession, isAuthenticated } = auth

export const {
  signUpWithEmailPassword,
  completeSignUpWithEmailPassword,
  signInWithEmailPassword,
  startPasswordRecovery,
  checkPasswordRecovery,
  completePasswordRecovery,
} = setupEmailPassword(auth, {
  component: components.authEmail,
  passwordComponent: components.authPassword,
  emailSender: {
    kind: 'resend',
    sendEmail: components.resend.lib.sendEmail,
    apiKey: env.RESEND_API_KEY,
    from: `${env.SENDER_NAME} <${env.SENDER_EMAIL}>`,
  },
  urls: {
    signUp: `${env.SITE_URL}/validate-email`,
    recovery: `${env.SITE_URL}/reset-password`,
    // Required by the library, but the app has no way to change an email yet.
    changeEmail: env.SITE_URL,
  },
}).attachUserCallbacks({
  createUser: internal.modules.user.mutations.create,
})
