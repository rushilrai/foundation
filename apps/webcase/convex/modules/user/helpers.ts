import { internal } from '../../_generated/api'
import type { Id } from '../../_generated/dataModel'
import type { ActionCtx } from '../../_generated/server'

// getAuthUserId for actions, whose `ctx` its types don't accept.
export const getActionUserId = async (
  ctx: ActionCtx,
): Promise<Id<'users'> | null> =>
  await ctx.runQuery(internal.modules.user.queries.currentUserIdInternal)
