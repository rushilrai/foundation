import authEmail from '@convex-dev/auth/components/email/convex.config'
import authPassword from '@convex-dev/auth/components/password/convex.config'
import auth from '@convex-dev/auth/convex.config'
import rateLimiter from '@convex-dev/rate-limiter/convex.config'
import resend from '@convex-dev/resend/convex.config'
import { defineApp } from 'convex/server'
import { v } from 'convex/values'

const app = defineApp({
  env: {
    RESEND_API_KEY: v.string(),
    SENDER_EMAIL: v.string(),
    SENDER_NAME: v.string(),
    SITE_URL: v.string(),
    // Only the PDF needs it: without it the DOCX still works.
    CLOUDCONVERT_API_KEY: v.optional(v.string()),
  },
})
app.use(auth)
app.use(authEmail)
app.use(authPassword)
app.use(rateLimiter)
app.use(resend)

export default app
