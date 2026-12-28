import { v } from 'convex/values'

import type { Doc } from '../../_generated/dataModel'
import { internalQuery, query } from '../../_generated/server'
import { getByExternalId } from '../user/helpers'
import { getById, getByIdWithAuth, getUserResumes } from './helpers'

export const list = query({
  args: {},
  handler: async (
    ctx,
  ): Promise<{ resumes: Array<Doc<'resumes'>> } | { error: string }> => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      return { error: 'UNAUTHORIZED' }
    }

    const user = await getByExternalId(ctx, identity.subject)
    if (!user) {
      return { error: 'USER_NOT_FOUND' }
    }

    const resumes = await getUserResumes(ctx, user._id)

    return { resumes }
  },
})

export const get = query({
  args: { resumeId: v.id('resumes') },
  handler: async (
    ctx,
    args,
  ): Promise<
    | { resume: Doc<'resumes'>; docxUrl: string | null; pdfUrl: string | null }
    | { error: string }
  > => {
    const result = await getByIdWithAuth(ctx, args.resumeId)

    if ('error' in result) {
      return result
    }

    const { resume } = result

    return {
      resume,
      docxUrl: await ctx.storage.getUrl(resume.fileId),
      pdfUrl: resume.pdfFileId && (await ctx.storage.getUrl(resume.pdfFileId)),
    }
  },
})

export const getByIdInternal = internalQuery({
  args: { resumeId: v.id('resumes') },
  handler: async (ctx, args): Promise<Doc<'resumes'> | null> => {
    return await getById(ctx, args.resumeId)
  },
})
