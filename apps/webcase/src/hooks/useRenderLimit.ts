import { useEffect, useState } from 'react'

// Rendering a long list a page at a time.

const STEP = 60

/**
 * How many items to render: `STEP` at first, `STEP` more each time the
 * returned sentinel comes within a screen or so of the viewport. Starts
 * over when `resetKey` changes (a new search or filter).
 */
export function useRenderLimit(resetKey: string, total: number) {
  const [state, setState] = useState({ key: resetKey, limit: STEP })
  const limit = state.key === resetKey ? state.limit : STEP
  if (state.key !== resetKey) setState({ key: resetKey, limit: STEP })

  const [sentinel, setSentinel] = useState<HTMLElement | null>(null)
  const more = limit < total

  // A new observer after every step reports straight away if the sentinel
  // is still in range (a tall screen), so rendering continues until full.
  useEffect(() => {
    if (!sentinel || !more) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState({ key: resetKey, limit: limit + STEP })
        }
      },
      { rootMargin: '1200px 0px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [sentinel, more, limit, resetKey])

  return { limit, more, sentinelRef: setSentinel }
}
