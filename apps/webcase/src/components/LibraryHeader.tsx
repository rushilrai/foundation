import { Wordmark } from '@/components/Wordmark'

type LibraryHeaderProps = {
  /** Total links; hidden while unknown. */
  count?: number
  /** After the count, e.g. an account menu. */
  actions?: React.ReactNode
}

/** The top of Home: the wordmark, and a small mono count on the right. */
export const LibraryHeader = ({ count, actions }: LibraryHeaderProps) => {
  return (
    <header className="flex items-center justify-between gap-4 pt-5 pb-2">
      <h1>
        <Wordmark />
      </h1>
      <div className="flex items-center gap-2">
        {count !== undefined && (
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {count.toLocaleString('en')} {count === 1 ? 'link' : 'links'}
          </span>
        )}
        {actions}
      </div>
    </header>
  )
}
