import { convexQuery } from '@convex-dev/react-query'
import { api } from '@convex/_generated/api'
import { useQuery } from '@tanstack/react-query'

const currentUserQuery = convexQuery(api.modules.user.queries.currentUser, {})

/** The signed-in user's email, or null while it loads. */
export function useCurrentUserEmail() {
  const { data } = useQuery(currentUserQuery)

  return data && 'email' in data ? data.email : null
}
