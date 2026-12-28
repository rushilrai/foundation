import { Button } from '@/components/ui/button'

type DownloadButtonProps = {
  url: string | null
  variant: 'default' | 'outline'
  children: React.ReactNode
}

export const DownloadButton = ({
  url,
  variant,
  children,
}: DownloadButtonProps) => {
  // A link cannot be disabled, so without a URL this is a real button.
  if (!url) {
    return (
      <Button variant={variant} size="sm" disabled>
        {children}
      </Button>
    )
  }

  return (
    <Button
      variant={variant}
      size="sm"
      nativeButton={false}
      render={<a href={url} target="_blank" />}
    >
      {children}
    </Button>
  )
}
