import { describe, expect, it } from 'vitest'
import { assignments } from './assignments'

describe('assignments dataset', () => {
  it('parses without throwing and includes assign-1', () => {
    expect(
      assignments.find((challenge) => challenge.id === 'assign-1'),
    ).toBeDefined()
  })
})
