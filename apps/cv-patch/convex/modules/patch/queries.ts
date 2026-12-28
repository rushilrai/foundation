import { getAuthUserId } from '@convex-dev/auth/server'
import { v } from 'convex/values'

import type { Doc } from '../../_generated/dataModel'
import { internalQuery, query } from '../../_generated/server'
import { getByIdWithAuth as getResumeByIdWithAuth } from '../resume/helpers'
import {
  getById,
  getByIdWithAuth,
  getPatchesForResume,
  getUserPatches,
} from './helpers'

export const listForResume = query({
  args: { resumeId: v.id('resumes') },
  handler: async (
    ctx,
    args,
  ): Promise<{ patches: Array<Doc<'patches'>> } | { error: string }> => {
    const result = await getResumeByIdWithAuth(ctx, args.resumeId)

    if ('error' in result) {
      return result
    }

    const patches = await getPatchesForResume(ctx, args.resumeId)

    return { patches }
  },
})

export const list = query({
  args: {},
  handler: async (
    ctx,
  ): Promise<{ patches: Array<Doc<'patches'>> } | { error: string }> => {
    const userId = await getAuthUserId(ctx)
    if (!userId) {
      return { error: 'UNAUTHORIZED' }
    }

    const patches = await getUserPatches(ctx, userId)

    return { patches }
  },
})

export const get = query({
  args: { patchId: v.id('patches') },
  handler: async (
    ctx,
    args,
  ): Promise<
    | { patch: Doc<'patches'>; docxUrl: string | null; pdfUrl: string | null }
    | { error: string }
  > => {
    const result = await getByIdWithAuth(ctx, args.patchId)

    if ('error' in result) {
      return result
    }

    const { patch } = result

    return {
      patch,
      docxUrl:
        patch.patchedFileId && (await ctx.storage.getUrl(patch.patchedFileId)),
      pdfUrl: patch.pdfFileId && (await ctx.storage.getUrl(patch.pdfFileId)),
    }
  },
})

// Internal query for use in actions
export const getByIdInternal = internalQuery({
  args: { patchId: v.id('patches') },
  handler: async (ctx, args): Promise<Doc<'patches'> | null> => {
    return await getById(ctx, args.patchId)
  },
})
