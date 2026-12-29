import { useAuthActions } from '@convex-dev/auth/react'
import { useQueryClient } from '@tanstack/react-query'

// The next account in this tab starts without the last one's cached data.
export function useSignOut() {
  const { signOut } = useAuthActions()
  const queryClient = useQueryClient()

  return async () => {
    await signOut()
    queryClient.clear()
  }
}
