import { PdfRenderer } from '@/modules/common/components/PdfRenderer'
import type { Resume } from '@/modules/resume/schema'

type OriginalTabProps = {
  resume: Resume
  pdfUrl: string | null
}

export const OriginalTab = ({ resume, pdfUrl }: OriginalTabProps) => {
  if (resume.status === 'error') {
    return (
      <div className="flex h-140 w-full items-center justify-center rounded-lg bg-muted">
        <p className="text-sm text-destructive">
          {resume.errorMessage || 'Failed to process this resume.'}
        </p>
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-160px)]">
      <PdfRenderer
        pdfUrl={pdfUrl}
        isConverting={!resume.pdfFileId && !resume.pdfFailed}
      />
    </div>
  )
}
