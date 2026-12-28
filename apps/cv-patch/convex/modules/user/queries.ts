import { getAuthUserId } from '@convex-dev/auth/server'

import { components } from '../../_generated/api'
import { query } from '../../_generated/server'

export const currentUser = query({
  args: {},
  handler: async (
    ctx,
  ): Promise<{ email: string | null } | { error: string }> => {
    const userId = await getAuthUserId(ctx)
    if (!userId) {
      return { error: 'UNAUTHORIZED' }
    }

    const email = await ctx.runQuery(
      components.authEmail.verifiedEmails.getPrimaryEmail,
      { userId },
    )

    return { email }
  },
})
