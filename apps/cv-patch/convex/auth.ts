import { setupEmailPassword } from '@convex-dev/auth/methods/email-password/server'
import { setupConvexAuth } from '@convex-dev/auth/server'

import { components, internal } from './_generated/api'
import { env } from './_generated/server'

const auth = setupConvexAuth({ component: components.auth })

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
