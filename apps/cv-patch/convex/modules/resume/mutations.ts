import { getAuthUserId } from '@convex-dev/auth/server'
import { v } from 'convex/values'

import { internal } from '../../_generated/api'
import type { Id } from '../../_generated/dataModel'
import { internalMutation, mutation } from '../../_generated/server'
import { isDocxFileName, MAX_HEADER_LINKS } from '../../../shared/resumeSchema'
import { hasMissingSkillLinks } from '../../../shared/skillLinks'
import {
  nullableResumeDataValidator,
  resumeDataValidator,
} from '../common/resumeData'
import { getByIdWithAuth } from './helpers'

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx): Promise<{ uploadUrl: string } | { error: string }> => {
    const userId = await getAuthUserId(ctx)
    if (!userId) {
      return { error: 'UNAUTHORIZED' }
    }

    try {
      const uploadUrl = await ctx.storage.generateUploadUrl()
      return { uploadUrl }
    } catch (error) {
      console.error('Error generating upload URL', error)
      return { error: 'UPLOAD_URL_GENERATION_FAILED' }
    }
  },
})

export const create = mutation({
  args: {
    title: v.string(),
    fileId: v.id('_storage'),
    fileName: v.string(),
    fileSize: v.number(),
  },
  handler: async (
    ctx,
    args,
  ): Promise<{ resumeId: Id<'resumes'> } | { error: string }> => {
    const userId = await getAuthUserId(ctx)
    if (!userId) {
      return { error: 'UNAUTHORIZED' }
    }

    if (!isDocxFileName(args.fileName)) {
      await ctx.storage.delete(args.fileId)
      return { error: 'UNSUPPORTED_FILE_TYPE' }
    }

    try {
      const resumeId = await ctx.db.insert('resumes', {
        userId,
        title: args.title,
        fileId: args.fileId,
        pdfFileId: null,
        fileName: args.fileName,
        fileSize: args.fileSize,
        templateId: 'resume-v1',
        data: null,
        rawText: '',
        status: 'processing',
        deleted: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      })

      await ctx.scheduler.runAfter(
        0,
        internal.modules.resume.nodeActions.extractResumeData,
        {
          resumeId,
        },
      )

      return { resumeId }
    } catch (error) {
      console.error('Error creating resume', error)
      return { error: 'RESUME_CREATE_FAILED' }
    }
  },
})

export const update = mutation({
  args: {
    resumeId: v.id('resumes'),
    title: v.optional(v.string()),
  },
  handler: async (
    ctx,
    args,
  ): Promise<{ success: true } | { error: string }> => {
    const result = await getByIdWithAuth(ctx, args.resumeId)

    if ('error' in result) {
      return result
    }

    try {
      await ctx.db.patch(args.resumeId, {
        ...(args.title !== undefined && { title: args.title }),
        updatedAt: Date.now(),
      })

      return { success: true }
    } catch (error) {
      console.error('Error updating resume', error)
      return { error: 'RESUME_UPDATE_FAILED' }
    }
  },
})

export const remove = mutation({
  args: { resumeId: v.id('resumes') },
  handler: async (
    ctx,
    args,
  ): Promise<{ success: true } | { error: string }> => {
    const result = await getByIdWithAuth(ctx, args.resumeId)

    if ('error' in result) {
      return result
    }

    try {
      await ctx.db.patch(args.resumeId, {
        deleted: true,
        updatedAt: Date.now(),
      })

      return { success: true }
    } catch (error) {
      console.error('Error deleting resume', error)
      return { error: 'RESUME_DELETE_FAILED' }
    }
  },
})

export const updateExtractedContent = internalMutation({
  args: {
    resumeId: v.id('resumes'),
    data: nullableResumeDataValidator,
    rawText: v.string(),
    status: v.union(v.literal('ready'), v.literal('error')),
    errorMessage: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<void> => {
    await ctx.db.patch(args.resumeId, {
      data: args.data,
      rawText: args.rawText,
      status: args.status,
      errorMessage: args.errorMessage,
      updatedAt: Date.now(),
    })
  },
})

export const updatePdfFileId = internalMutation({
  args: {
    resumeId: v.id('resumes'),
    pdfFileId: v.nullable(v.id('_storage')),
  },
  handler: async (ctx, args): Promise<void> => {
    await ctx.db.patch(args.resumeId, {
      pdfFileId: args.pdfFileId,
      updatedAt: Date.now(),
    })
  },
})

export const updateData = mutation({
  args: {
    resumeId: v.id('resumes'),
    data: resumeDataValidator,
  },
  handler: async (
    ctx,
    args,
  ): Promise<{ success: true } | { error: string }> => {
    const result = await getByIdWithAuth(ctx, args.resumeId)

    if ('error' in result) {
      return result
    }

    if (args.data.header.links.length > MAX_HEADER_LINKS) {
      return { error: 'TOO_MANY_HEADER_LINKS' }
    }

    // Every skill link must point at text in its line, or each later patch
    // would fail validation on it.
    if (hasMissingSkillLinks(args.data)) {
      return { error: 'SKILL_LINK_TEXT_MISSING' }
    }

    try {
      await ctx.db.patch(args.resumeId, {
        data: args.data,
        updatedAt: Date.now(),
      })

      return { success: true }
    } catch (error) {
      console.error('Error updating resume data', error)
      return { error: 'RESUME_DATA_UPDATE_FAILED' }
    }
  },
})
