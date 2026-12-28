import { getAuthUserId } from '@convex-dev/auth/server'

import { components } from '../../_generated/api'
import type { Id } from '../../_generated/dataModel'
import { internalQuery, query } from '../../_generated/server'

export const currentUser = query({
  args: {},
  handler: async (
    ctx,
  ): Promise<{ email: string | null } | { error: 'UNAUTHORIZED' }> => {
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

// getAuthUserId for actions, whose `ctx` its types don't accept.
export const currentUserIdInternal = internalQuery({
  args: {},
  handler: async (ctx): Promise<Id<'users'> | null> => await getAuthUserId(ctx),
})
