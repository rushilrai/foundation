import { api } from '@convex/_generated/api.js'
import { useQuery } from 'convex/react'

export function useCurrentUser() {
  return useQuery(api.modules.user.queries.currentUser)
}
