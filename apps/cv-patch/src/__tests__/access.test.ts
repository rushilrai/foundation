import { describe, expect, it, vi } from 'vitest'

import {
  create as createPatch,
  remove as removePatch,
} from '../../convex/modules/patch/mutations'
import {
  get as getPatch,
  listForResume,
  list as listPatches,
} from '../../convex/modules/patch/queries'
import {
  create as createResume,
  generateUploadUrl,
  remove as removeResume,
  update as updateResume,
  updateData as updateResumeData,
} from '../../convex/modules/resume/mutations'
import {
  get as getResume,
  list as listResumes,
} from '../../convex/modules/resume/queries'

const sessions: Record<string, object> = {
  ownerSession: { userId: 'owner' },
  otherSession: { userId: 'other' },
}

const base = { userId: 'owner', deleted: false }
const docs: Record<string, object> = {
  resume: { ...base, fileId: 'docx', pdfFileId: 'pdf' },
  resumeWithoutPdf: { ...base, fileId: 'docx', pdfFileId: null },
  resumeWithLostFile: { ...base, fileId: 'lost', pdfFileId: null },
  resumeDeleted: { ...base, deleted: true, fileId: 'docx', pdfFileId: 'pdf' },
  patch: { ...base, patchedFileId: 'docx', pdfFileId: 'pdf' },
  patchWithoutFiles: { ...base, patchedFileId: null, pdfFileId: null },
}

// Runs the registered function's own handler with the given Convex Auth
// session. Convex Auth reads the session through its component (runQuery).
async function run(fn: unknown, args: object, subject: string | null) {
  const getUrl = vi.fn(async (id: string) =>
    id === 'lost' ? null : `https://files.example/${id}`,
  )
  const ctx = {
    auth: { getUserIdentity: async () => subject && { subject } },
    runQuery: async (_getSession: unknown, args: { sessionId: string }) =>
      sessions[args.sessionId] ?? null,
    db: { get: async (id: string) => docs[id] ?? null },
    storage: { getUrl },
  }
  const { _handler } = fn as {
    _handler: (ctx: object, args: object) => Promise<object>
  }
  return { result: await _handler(ctx, args), getUrl }
}

describe.each([
  ['resume.get', getResume, 'resumeId', 'resume'],
  ['patch.get', getPatch, 'patchId', 'patch'],
])('%s file URLs', (_name, query, idArg, id) => {
  it('gives the owner both URLs', async () => {
    const { result } = await run(query, { [idArg]: id }, 'ownerSession')
    expect(result).toEqual({
      [id]: docs[id],
      docxUrl: 'https://files.example/docx',
      pdfUrl: 'https://files.example/pdf',
    })
  })

  it.each([
    ['another user', 'otherSession', 'FORBIDDEN'],
    ['a signed-out caller', null, 'UNAUTHORIZED'],
    ['a caller whose session ended', 'endedSession', 'UNAUTHORIZED'],
  ])('gives %s no URL', async (_caller, subject, error) => {
    const { result, getUrl } = await run(query, { [idArg]: id }, subject)
    expect(result).toEqual({ error })
    expect(getUrl).not.toHaveBeenCalled()
  })
})

// The context has no way to write, so a call that passed the check would throw.
describe.each([
  ['resume.update', updateResume, { resumeId: 'resume', title: 'New' }],
  ['resume.updateData', updateResumeData, { resumeId: 'resume' }],
  ['resume.remove', removeResume, { resumeId: 'resume' }],
  ['patch.listForResume', listForResume, { resumeId: 'resume' }],
  ['patch.create', createPatch, { resumeId: 'resume' }],
  ['patch.remove', removePatch, { patchId: 'patch' }],
])('%s', (_name, fn, args) => {
  it.each([
    ['another user', 'otherSession', 'FORBIDDEN'],
    ['a signed-out caller', null, 'UNAUTHORIZED'],
  ])('refuses %s', async (_caller, subject, error) => {
    expect((await run(fn, args, subject)).result).toEqual({ error })
  })
})

describe.each([
  ['resume.list', listResumes],
  ['resume.create', createResume],
  ['resume.generateUploadUrl', generateUploadUrl],
  ['patch.list', listPatches],
])('%s', (_name, fn) => {
  it('refuses a signed-out caller', async () => {
    expect((await run(fn, {}, null)).result).toEqual({ error: 'UNAUTHORIZED' })
  })
})

describe('missing files', () => {
  it('gives null for a file that was never made or no longer exists', async () => {
    const get = async (query: unknown, args: object) =>
      (await run(query, args, 'ownerSession')).result

    expect(
      await get(getResume, { resumeId: 'resumeWithoutPdf' }),
    ).toMatchObject({ docxUrl: 'https://files.example/docx', pdfUrl: null })
    expect(
      await get(getResume, { resumeId: 'resumeWithLostFile' }),
    ).toMatchObject({ docxUrl: null, pdfUrl: null })
    expect(await get(getPatch, { patchId: 'patchWithoutFiles' })).toMatchObject(
      { docxUrl: null, pdfUrl: null },
    )
  })

  it('gives no URL for a deleted resume', async () => {
    const { result, getUrl } = await run(
      getResume,
      { resumeId: 'resumeDeleted' },
      'ownerSession',
    )
    expect(result).toEqual({ error: 'RESUME_NOT_FOUND' })
    expect(getUrl).not.toHaveBeenCalled()
  })
})
