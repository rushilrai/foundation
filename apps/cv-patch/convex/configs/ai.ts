import { openrouter } from '@openrouter/ai-sdk-provider'

// Needs OPENROUTER_API_KEY. The model must be named in full: the bare
// 'gpt-5.6' alias routes to Sol, not Luna.
export const textModel = openrouter('openai/gpt-5.6-luna', {
  reasoning: { effort: 'medium' },
})
