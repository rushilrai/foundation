type PdfRendererProps = {
  pdfUrl: string | null
  pdfReady: boolean
  errorMessage?: string
}

export const PdfRenderer = ({
  pdfUrl,
  pdfReady,
  errorMessage = 'Unable to load preview',
}: PdfRendererProps) => {
  if (!pdfReady) {
    return (
      <div className="flex h-140 w-full items-center justify-center rounded-lg border-2 border-accent bg-muted">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-primary" />
          <p className="text-sm text-muted-foreground">
            Generating PDF preview...
          </p>
        </div>
      </div>
    )
  }

  if (!pdfUrl) {
    return (
      <div className="flex h-140 w-full items-center justify-center rounded-lg bg-muted">
        <p className="text-sm text-muted-foreground">{errorMessage}</p>
      </div>
    )
  }

  return (
    <iframe
      src={pdfUrl}
      title="PDF Preview"
      className="h-140 w-full rounded-lg border-2 border-accent"
    />
  )
}
