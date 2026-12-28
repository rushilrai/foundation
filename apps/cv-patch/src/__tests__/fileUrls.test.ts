import { describe, expect, it, vi } from 'vitest'

import { get as getPatch } from '../../convex/modules/patch/queries'
import { get as getResume } from '../../convex/modules/resume/queries'

const users = [
  { _id: 'owner', externalId: 'clerk_owner' },
  { _id: 'other', externalId: 'clerk_other' },
]

const base = { userId: 'owner', deleted: false }
const docs: Record<string, object> = {
  resume: { ...base, fileId: 'docx', pdfFileId: 'pdf' },
  resumeWithoutPdf: { ...base, fileId: 'docx', pdfFileId: null },
  resumeWithLostFile: { ...base, fileId: 'lost', pdfFileId: null },
  resumeDeleted: { ...base, deleted: true, fileId: 'docx', pdfFileId: 'pdf' },
  patch: { ...base, patchedFileId: 'docx', pdfFileId: 'pdf' },
  patchWithoutFiles: { ...base, patchedFileId: null, pdfFileId: null },
}

// Runs the registered query's own handler as the given Clerk user.
async function run(query: unknown, args: object, subject: string | null) {
  const getUrl = vi.fn(async (id: string) =>
    id === 'lost' ? null : `https://files.example/${id}`,
  )
  const ctx = {
    auth: { getUserIdentity: async () => subject && { subject } },
    db: {
      get: async (id: string) => docs[id] ?? null,
      query: () => ({
        withIndex: (_name: string, range: (q: object) => unknown) => {
          let externalId = ''
          range({ eq: (_field: string, value: string) => (externalId = value) })
          const user = users.find((u) => u.externalId === externalId) ?? null
          return { unique: async () => user }
        },
      }),
    },
    storage: { getUrl },
  }
  const { _handler } = query as {
    _handler: (ctx: object, args: object) => Promise<object>
  }
  return { result: await _handler(ctx, args), getUrl }
}

describe.each([
  ['resume.get', getResume, 'resumeId', 'resume'],
  ['patch.get', getPatch, 'patchId', 'patch'],
])('%s file URLs', (_name, query, idArg, id) => {
  it('gives the owner both URLs', async () => {
    const { result } = await run(query, { [idArg]: id }, 'clerk_owner')
    expect(result).toEqual({
      [id]: docs[id],
      docxUrl: 'https://files.example/docx',
      pdfUrl: 'https://files.example/pdf',
    })
  })

  it.each([
    ['another user', 'clerk_other', 'FORBIDDEN'],
    ['a signed-out caller', null, 'UNAUTHORIZED'],
  ])('gives %s no URL', async (_caller, subject, error) => {
    const { result, getUrl } = await run(query, { [idArg]: id }, subject)
    expect(result).toEqual({ error })
    expect(getUrl).not.toHaveBeenCalled()
  })
})

describe('missing files', () => {
  it('gives null for a file that was never made or no longer exists', async () => {
    const get = async (query: unknown, args: object) =>
      (await run(query, args, 'clerk_owner')).result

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
      'clerk_owner',
    )
    expect(result).toEqual({ error: 'RESUME_NOT_FOUND' })
    expect(getUrl).not.toHaveBeenCalled()
  })
})
