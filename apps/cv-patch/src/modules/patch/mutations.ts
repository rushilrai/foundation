import { api } from '@convex/_generated/api.js'
import { useMutation } from 'convex/react'

export function useCreatePatch() {
  return useMutation(api.modules.patch.mutations.create)
}
