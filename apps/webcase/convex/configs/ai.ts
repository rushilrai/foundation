import { createOpenRouter } from '@openrouter/ai-sdk-provider'

// Needs OPENROUTER_API_KEY; without it every call throws. Callers catch
// that like any failed call: saving a link must never depend on AI.
const openrouter = createOpenRouter({
  // The provider still defaults to the alpha path.
  decisionsBaseURL: 'https://openrouter.ai/api/v1',
})

// Named in full: the bare 'gpt-5.6' alias routes to Sol, not Luna.
export const textModel = openrouter('openai/gpt-5.6-luna', {
  reasoning: { effort: 'low' },
})

// GPT-6 Luna through the Decisions API, which answers with probabilities.
export const decisionModel = openrouter.evaluationModel(
  'openai/gpt-6-luna-decisions',
)
