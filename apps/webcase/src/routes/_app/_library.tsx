import {
  createFileRoute,
  Outlet,
  useMatch,
  useNavigate,
} from '@tanstack/react-router'
import { useCallback } from 'react'

import { homeSearchSchema } from '@/modules/link/schema'
import { HomeScreen } from '@/screens/home'
import { SaveSheet } from '@/screens/save'

// The library, under `/` and under `/save`, so the save sheet opens over it
// without the library remounting. `tag` is read here, so the filter holds
// while the sheet is open.
export const Route = createFileRoute('/_app/_library')({
  validateSearch: homeSearchSchema,
  component: LibraryRoute,
})

function LibraryRoute() {
  const { tag } = Route.useSearch()
  const navigate = useNavigate()

  // Each filter change is a history entry, so Back returns to the last one.
  // resetScroll would also put the tag bar back where it was, away from the
  // tag just picked.
  const setTag = useCallback(
    (next: string | null) =>
      void navigate({
        to: '/',
        search: { tag: next ?? undefined },
        resetScroll: false,
      }),
    [navigate],
  )

  const saveSearch = useMatch({
    from: '/_app/_library/save',
    shouldThrow: false,
    select: (match) => match.search,
  })

  return (
    <>
      <HomeScreen tag={tag} onTagChange={setTag} />
      <SaveSheet search={saveSearch ?? null} />
      <Outlet />
    </>
  )
}
