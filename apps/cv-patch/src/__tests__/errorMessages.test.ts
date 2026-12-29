import { describe, expect, it } from 'vitest'

import { getErrorMessage } from '@/modules/common/errorMessages'

describe('getErrorMessage', () => {
  it('falls back for unknown codes', () => {
    expect(getErrorMessage('SOMETHING_NEW')).toBe(
      'Something went wrong. Please try again.',
    )
    expect(getErrorMessage('SOMETHING_NEW', 'Failed to save.')).toBe(
      'Failed to save.',
    )
  })
})
