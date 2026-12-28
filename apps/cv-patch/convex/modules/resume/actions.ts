import { action } from '../../_generated/server'

export const generateUploadUrl = action({
  args: {},
  handler: async (ctx): Promise<{ uploadUrl: string } | { error: string }> => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      return { error: 'UNAUTHORIZED' }
    }

    try {
      const uploadUrl = await ctx.storage.generateUploadUrl()
      return { uploadUrl }
    } catch (error) {
      console.error('Error generating upload URL', error)
      return { error: 'UPLOAD_URL_GENERATION_FAILED' }
    }
  },
})
