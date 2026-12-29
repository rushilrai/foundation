import { defineTable } from 'convex/server'
import { v } from 'convex/values'

import { nullableResumeDataValidator } from '../common/resumeData'

export const patchTable = defineTable({
  resumeId: v.id('resumes'),
  userId: v.id('users'),
  title: v.string(),
  jobDescription: v.string(),
  companyName: v.string(),
  roleName: v.string(),
  streamingText: v.nullable(v.string()),
  templateId: v.string(),
  data: nullableResumeDataValidator,
  patchedFileId: v.nullable(v.id('_storage')),
  pdfFileId: v.nullable(v.id('_storage')),
  pdfFailed: v.optional(v.boolean()),
  changes: v.nullable(v.array(v.string())),
  status: v.union(
    v.literal('generating'),
    v.literal('ready'),
    v.literal('error'),
  ),
  errorMessage: v.optional(v.string()),
  deleted: v.boolean(),
  createdAt: v.number(),
  updatedAt: v.number(),
}).index('by_resumeId_deleted', ['resumeId', 'deleted'])
