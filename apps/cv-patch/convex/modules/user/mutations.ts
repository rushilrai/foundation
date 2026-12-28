import { v } from 'convex/values'

import { internalMutation } from '../../_generated/server'

// Convex Auth calls this at sign-up.
export const create = internalMutation({
  args: {
    method: v.object({
      name: v.literal('emailPassword'),
      profile: v.object({}),
    }),
  },
  returns: v.id('users'),
  handler: async (ctx) => {
    return await ctx.db.insert('users', {})
  },
})
