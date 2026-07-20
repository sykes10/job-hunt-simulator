import { describe, expect, it } from 'vitest'
import { validateRequiredConcepts } from './concept-validator'

describe('validateRequiredConcepts', () => {
  it('passes regardless of requiredConcepts (deferred structural validation)', () => {
    expect(
      validateRequiredConcepts('SELECT 1', ['join', 'aggregate']).passed,
    ).toBe(true)
  })

  it('passes when no requiredConcepts are given', () => {
    expect(validateRequiredConcepts('SELECT 1', undefined).passed).toBe(true)
  })
})
