import { v } from 'convex/values'

import { components } from '../../_generated/api'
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

// Run by hand with the email the owner signed up with again. Anyone can sign
// up, so the new account is found by its confirmed email.
export const moveOldUserData = internalMutation({
  args: { email: v.string() },
  handler: async (
    ctx,
    args,
  ): Promise<{ resumes: number; patches: number } | { error: string }> => {
    const users = await ctx.db.query('users').collect()
    const oldUsers = users.filter((user) => user.externalId !== undefined)
    if (oldUsers.length !== 1) {
      return {
        error: `Nothing was moved. Expected 1 old user, found ${oldUsers.length}.`,
      }
    }

    const account = await ctx.runMutation(
      components.authEmail.verifiedEmails.lookupEmail,
      { email: args.email },
    )
    const newUserId =
      account.success && ctx.db.normalizeId('users', account.userId)
    if (!newUserId) {
      return {
        error: 'Nothing was moved. No account has confirmed this email.',
      }
    }

    const [oldUser] = oldUsers
    const resumes = await ctx.db
      .query('resumes')
      .withIndex('by_userId', (q) => q.eq('userId', oldUser._id))
      .collect()
    const patches = await ctx.db
      .query('patches')
      .withIndex('by_userId', (q) => q.eq('userId', oldUser._id))
      .collect()

    for (const row of [...resumes, ...patches]) {
      await ctx.db.patch(row._id, { userId: newUserId })
    }
    await ctx.db.delete(oldUser._id)

    return { resumes: resumes.length, patches: patches.length }
  },
})
