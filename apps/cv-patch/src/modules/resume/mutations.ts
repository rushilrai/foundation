import { api } from '@convex/_generated/api.js'
import { useMutation } from 'convex/react'

export function useCreateResume() {
  return useMutation(api.modules.resume.mutations.create)
}

export function useUpdateResumeData() {
  return useMutation(api.modules.resume.mutations.updateData)
}

export function useGenerateResumeUploadUrl() {
  return useMutation(api.modules.resume.mutations.generateUploadUrl)
}
