import { v } from 'convex/values'

import { internal } from '../../_generated/api'
import type { Id } from '../../_generated/dataModel'
import { internalMutation, mutation } from '../../_generated/server'
import { rateLimiter } from '../../configs/rateLimiter'
import { nullableResumeDataValidator } from '../common/resumeData'
import { getByIdWithAuth as getResumeByIdWithAuth } from '../resume/helpers'

export const create = mutation({
  args: {
    resumeId: v.id('resumes'),
    title: v.string(),
    jobDescription: v.string(),
    companyName: v.string(),
    roleName: v.string(),
  },
  handler: async (
    ctx,
    args,
  ): Promise<{ patchId: Id<'patches'> } | { error: string }> => {
    const result = await getResumeByIdWithAuth(ctx, args.resumeId)

    if ('error' in result) {
      return result
    }

    const { resume } = result

    if (resume.status !== 'ready') {
      return { error: 'RESUME_NOT_READY' }
    }

    const { ok } = await rateLimiter.limit(ctx, 'createPatch', {
      key: resume.userId,
    })
    if (!ok) {
      return { error: 'RATE_LIMITED' }
    }

    try {
      const patchId = await ctx.db.insert('patches', {
        resumeId: args.resumeId,
        userId: resume.userId,
        title: args.title,
        jobDescription: args.jobDescription,
        companyName: args.companyName,
        roleName: args.roleName,
        streamingText: null,
        templateId: 'resume-v1',
        data: null,
        patchedFileId: null,
        pdfFileId: null,
        changes: null,
        status: 'generating',
        deleted: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      })

      await ctx.scheduler.runAfter(
        0,
        internal.modules.patch.nodeActions.generatePatch,
        {
          patchId,
        },
      )

      return { patchId }
    } catch (error) {
      console.error('Error creating patch', error)
      return { error: 'PATCH_CREATE_FAILED' }
    }
  },
})

// A null pdfFileId means the conversion failed.
export const updatePdfFileId = internalMutation({
  args: {
    patchId: v.id('patches'),
    pdfFileId: v.nullable(v.id('_storage')),
  },
  handler: async (ctx, args): Promise<void> => {
    await ctx.db.patch('patches', args.patchId, {
      // Null when the conversion failed, which must not lose an earlier PDF.
      ...(args.pdfFileId && { pdfFileId: args.pdfFileId }),
      pdfFailed: args.pdfFileId === null,
      updatedAt: Date.now(),
    })
  },
})

export const updateStreamingText = internalMutation({
  args: {
    patchId: v.id('patches'),
    streamingText: v.string(),
  },
  handler: async (ctx, args): Promise<void> => {
    await ctx.db.patch('patches', args.patchId, {
      streamingText: args.streamingText,
    })
  },
})

export const updateGeneratedContent = internalMutation({
  args: {
    patchId: v.id('patches'),
    patchedFileId: v.nullable(v.id('_storage')),
    data: nullableResumeDataValidator,
    changes: v.nullable(v.array(v.string())),
    status: v.union(v.literal('ready'), v.literal('error')),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<void> => {
    await ctx.db.patch('patches', args.patchId, {
      streamingText: null,
      patchedFileId: args.patchedFileId,
      data: args.data,
      changes: args.changes,
      status: args.status,
      errorMessage: args.errorMessage,
      updatedAt: Date.now(),
    })
  },
})
