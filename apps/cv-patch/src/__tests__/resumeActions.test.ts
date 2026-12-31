import { generateText } from 'ai'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { decodeBase64Template } from '../../convex/assets/resumeTemplateData'
import { convertDocxToPdf } from '../../convex/modules/common/cloudconvert'
import { renderResumeTemplate } from '../../convex/modules/patch/docxTemplate'
import { updatePdfFileId as updatePatchPdf } from '../../convex/modules/patch/mutations'
import { convertPatchToPdf } from '../../convex/modules/patch/nodeActions'
import { updatePdfFileId as updateResumePdf } from '../../convex/modules/resume/mutations'
import {
  convertResumeToPdf,
  extractResumeData,
} from '../../convex/modules/resume/nodeActions'
import { emptyResume } from './fixtures'

vi.mock('ai', async (importOriginal) => ({
  ...(await importOriginal<typeof import('ai')>()),
  generateText: vi.fn(),
}))
vi.mock('../../convex/modules/common/cloudconvert', () => ({
  convertDocxToPdf: vi.fn(),
}))

type Handler = (ctx: object, args: object) => Promise<unknown>
const handlerOf = (fn: unknown) => (fn as { _handler: Handler })._handler

beforeEach(() => {
  vi.resetAllMocks()
})

describe('extractResumeData', () => {
  it('accepts a resume without a name, phone or email', async () => {
    const data = { ...emptyResume, extras: ['Volunteer firefighter'] }
    const docx = renderResumeTemplate(decodeBase64Template(), data)
    vi.mocked(generateText).mockResolvedValue({ output: data } as never)
    const runMutation = vi.fn()

    await handlerOf(extractResumeData)(
      {
        runQuery: async () => ({ fileId: 'docx' }),
        runMutation,
        storage: { get: async () => new Blob([docx]) },
        scheduler: { runAfter: vi.fn() },
      },
      { resumeId: 'resume' },
    )

    expect(generateText).toHaveBeenCalledOnce()
    expect(runMutation).toHaveBeenCalledExactlyOnceWith(
      expect.anything(),
      expect.objectContaining({ status: 'ready', data }),
    )
  })
})

describe.each([
  ['resumes', convertResumeToPdf, updateResumePdf, 'resumeId'],
  ['patches', convertPatchToPdf, updatePatchPdf, 'patchId'],
])('%s PDF conversion', (table, convert, update, idArg) => {
  // Runs the conversion and the write it asks for, and returns that write.
  const run = async () => {
    const patch = vi.fn()
    await handlerOf(convert)(
      {
        runQuery: async () => ({ fileId: 'docx', patchedFileId: 'docx' }),
        runMutation: (_update: unknown, args: object) =>
          handlerOf(update)({ db: { patch } }, args),
      },
      { [idArg]: 'id' },
    )
    return patch.mock.calls
  }

  it('stores a failure without dropping an earlier PDF', async () => {
    vi.mocked(convertDocxToPdf).mockRejectedValue(new Error('quota'))
    expect(await run()).toEqual([
      [table, 'id', { pdfFailed: true, updatedAt: expect.any(Number) }],
    ])
  })

  it('clears the failure once it works', async () => {
    vi.mocked(convertDocxToPdf).mockResolvedValue('pdf' as never)
    expect(await run()).toEqual([
      [
        table,
        'id',
        expect.objectContaining({ pdfFileId: 'pdf', pdfFailed: false }),
      ],
    ])
  })
})
