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
  handler: async (ctx) => await ctx.db.insert('users', {}),
})

// Run once by hand, with the email the owner signed up with again: gives the
// links saved before Convex Auth to that account. Once it has run, delete it
// and make `userId` in modules/link/schema.ts `v.id('users')`.
export const moveOldLinks = internalMutation({
  args: { email: v.string() },
  handler: async (
    ctx,
    args,
  ): Promise<{ moved: number } | { error: string }> => {
    const links = await ctx.db.query('links').collect()
    const counts = await ctx.db.query('linkCounts').collect()

    // Looked up as rows: an old id can pass for a users id (normalizeId).
    const users = new Set<string>(
      (await ctx.db.query('users').collect()).map((user) => user._id),
    )
    const oldUserIds = new Set(
      links.map((link) => link.userId).filter((userId) => !users.has(userId)),
    )
    if (oldUserIds.size !== 1) {
      return {
        error: `Nothing was moved. Expected links of 1 old user, found ${oldUserIds.size}.`,
      }
    }
    const [oldUserId] = oldUserIds

    // Anyone can sign up, so the account is found by its confirmed email.
    const account = await ctx.runMutation(
      components.authEmail.verifiedEmails.lookupEmail,
      { email: args.email },
    )
    if (!account.success) {
      return {
        error: `Nothing was moved. No account has confirmed this email (${account.userError.error}).`,
      }
    }
    const { userId } = account

    if (links.some((link) => link.userId === userId)) {
      return {
        error:
          'Nothing was moved. The new account already has links; delete them first.',
      }
    }

    const oldLinks = links.filter((link) => link.userId === oldUserId)
    for (const link of oldLinks) {
      await ctx.db.patch(link._id, { userId })
    }

    // Every count row from before, and the new account's own if it ever saved
    // a link.
    for (const row of counts) {
      if (!users.has(row.userId) || row.userId === userId) {
        await ctx.db.delete(row._id)
      }
    }
    await ctx.db.insert('linkCounts', { userId, count: oldLinks.length })

    return { moved: oldLinks.length }
  },
})
