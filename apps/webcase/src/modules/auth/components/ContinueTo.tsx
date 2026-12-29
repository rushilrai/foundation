import { Navigate } from '@tanstack/react-router'

import { resolveRedirect } from '../utils'

type ContinueToProps = {
  /** Where the visitor was headed, unchecked. */
  redirect: string | undefined
}

/** Leaves an auth page, in place, for where the visitor was headed. */
export const ContinueTo = ({ redirect }: ContinueToProps) => {
  // `href` wins; `to` is there because the types ask for it.
  return <Navigate to="/" href={resolveRedirect(redirect)} replace />
}
