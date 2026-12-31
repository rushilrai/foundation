import { getAuthUserId } from '@convex-dev/auth/server'

import type { Doc, Id } from '../../_generated/dataModel'
import type { MutationCtx, QueryCtx } from '../../_generated/server'

export const getById = async (
  ctx: QueryCtx | MutationCtx,
  resumeId: Id<'resumes'>,
) => {
  const resume = await ctx.db.get('resumes', resumeId)

  if (!resume || resume.deleted) {
    return null
  }

  return resume
}

export const getByIdWithAuth = async (
  ctx: QueryCtx | MutationCtx,
  resumeId: Id<'resumes'>,
): Promise<{ resume: Doc<'resumes'> } | { error: string }> => {
  const userId = await getAuthUserId(ctx)
  if (!userId) {
    return { error: 'UNAUTHORIZED' }
  }

  const resume = await getById(ctx, resumeId)
  if (!resume) {
    return { error: 'RESUME_NOT_FOUND' }
  }

  if (resume.userId !== userId) {
    return { error: 'FORBIDDEN' }
  }

  return { resume }
}

export const getUserResumes = async (
  ctx: QueryCtx | MutationCtx,
  userId: Id<'users'>,
) => {
  // The resumes one person uploaded by hand: far too few to reach the read
  // limits.
  // oxlint-disable-next-line @convex-dev/no-collect-in-query
  const resumes = await ctx.db
    .query('resumes')
    .withIndex('by_userId_deleted', (q) =>
      q.eq('userId', userId).eq('deleted', false),
    )
    .order('desc')
    .collect()

  return resumes
}
